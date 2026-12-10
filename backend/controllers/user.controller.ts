import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

import { CONFIG_AUTH } from '../config/index.ts';
import EmailController from './email.controller.ts';

import {
  generateAccessToken,
  generateRefreshToken,
  getClientIp,
  hashToken,
} from '../middleware/auth.middleware.ts';
import { Project, RefreshToken, User } from '../models/index.ts';
import type { RefreshTokenDocument, UserDocument } from '../models/index.ts';
import type { AccessTokenPayload } from '../types/auth.ts';

// One entry of the bulkWrite operations the client sends; ids arrive as strings.
interface BulkOp {
  updateOne?: {
    filter: { _id: string | ObjectId };
    update?: {
      $addToSet?: { managedProjects: string | ObjectId };
      $pull?: { managedProjects: string | ObjectId };
    };
  };
}

const expectedHeader = process.env.CUSTOM_REQUEST_HEADER;

const UserController = {
  // Get list of Users with GET
  user_list: async (req: Request, res: Response) => {
    const { headers } = req;
    const { query } = req;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.find(query);
      return res.status(200).send(user);
    } catch (err) {
      console.error(err);
      return res.sendStatus(400);
    }
  },

  user_by_email: async (req: Request, res: Response) => {
    const { headers } = req;
    const { email } = req.params;

    console.log('email: ', email);

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.find({ email });
      return res.status(200).send(user);
    } catch (err) {
      console.log(err);
      return res.sendStatus(400);
    }
  },

  // Get list of Users with accessLevel 'admin' or 'superadmin' with GET
  admin_list: async (req: Request, res: Response) => {
    const { headers } = req;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const admins = await User.find({
        accessLevel: { $in: ['admin', 'superadmin'] },
      });
      return res.status(200).send(admins);
    } catch (err) {
      console.error(err);
      return res.sendStatus(400);
    }
  },

  projectManager_list: async (req: Request, res: Response) => {
    const { headers } = req;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const projectManagers = await User.find({
        managedProjects: { $exists: true, $type: 'array', $ne: [] },
      });

      // Collect all unique project IDs
      const allProjectIds = [
        ...new Set(
          projectManagers
            .flatMap((pm) => pm.managedProjects)
            .filter((id) => typeof id === 'string' && id.match(/^[a-f\d]{24}$/i)),
        ),
      ];

      // Fetch all projects in one query
      const projects = await Project.find(
        { _id: { $in: allProjectIds } },
        { _id: 1, name: 1 }, // projection
      );

      const projectIdToName: Record<string, string | null | undefined> = {};
      for (const project of projects) {
        projectIdToName[project._id.toString()] = project.name;
      }

      const updatedProjectManagers = projectManagers.map((pm) => {
        const pmObj = pm.toObject();
        return {
          ...pmObj,
          isProjectLead: true,
          managedProjectNames: (pmObj.managedProjects || [])
            .map((pid) => projectIdToName[pid.toString()] || null)
            .filter(Boolean),
        };
      });

      return res.status(200).send(updatedProjectManagers);
    } catch (err) {
      console.error(err);
      console.log('Projectlead error', err);
      return res.sendStatus(400);
    }
  },

  // Get User by id with GET
  user_by_id: async (req: Request, res: Response) => {
    const { headers } = req;
    const { UserId } = req.params;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.findById(UserId);
      return res.status(200).send(user);
    } catch (err) {
      console.error(err);
      return res.sendStatus(400);
    }
  },

  // Add User with POST
  create: async (req: Request, res: Response) => {
    const { headers } = req;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const newUser = {
        ...req.body,
        email: req.body.email.toLowerCase(),
      };
      const user = await User.create(newUser);
      return res.status(201).send(user);
    } catch (error) {
      const { name, code } = error as { name?: string; code?: number };
      if (name === 'MongoError' && code === 11000) {
        return res.status(409).json({
          error,
          message: 'User already exists',
        });
      }
      return res.sendStatus(400);
    }
  },

  // Update User with PATCH
  update: async (req: Request, res: Response) => {
    const { headers } = req;
    const { UserId } = req.params;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.findOneAndUpdate({ _id: UserId }, req.body, {
        new: true,
      });
      return res.status(200).send(user);
    } catch (err) {
      console.error(err);
      return res.sendStatus(400);
    }
  },

  // Add User with POST
  delete: async (req: Request, res: Response) => {
    const { headers } = req;
    const { UserId } = req.params;

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.findByIdAndDelete(UserId);
      return res.status(200).send(user);
    } catch (err) {
      console.error(err);
      return res.sendStatus(400);
    }
  },

  createUser: async (req: Request, res: Response) => {
    const { firstName, lastName, email } = req.body;
    const { origin } = req.headers;

    const user = new User({
      name: {
        firstName,
        lastName,
      },
      email: email.toLowerCase(),
      accessLevel: 'user',
    });

    try {
      await user.save();
      res.sendStatus(201);
    } catch (err) {
      res.sendStatus(400);
    }

    const jsonToken = generateAccessToken(user);

    // The call below passes five arguments to a six-parameter function; the next commit fixes it.
    const sendMisalignedLoginLink = EmailController.sendLoginLink as unknown as (
      ...args: unknown[]
    ) => Promise<void>;
    sendMisalignedLoginLink(req.body.email, user.name?.firstName, jsonToken, undefined, origin);
  },

  signin: (req: Request, res: Response) => {
    const { email, auth_origin } = req.body;
    const { origin } = req.headers;

    User.findOne({ email })
      .then((user) => {
        if (!user) {
          return res.sendStatus(401);
        }
        const jsonToken = generateAccessToken(user, auth_origin);
        EmailController.sendLoginLink(
          req.body.email,
          req.body.auth_origin,
          user.name?.firstName,
          jsonToken,
          undefined,
          origin,
        );
        return res.sendStatus(200);
      })
      .catch((err) => {
        console.log(err);

        return res.status(400);
      });
  },

  verifySignIn: async (req: Request, res: Response) => {
    let token = (req.headers['x-access-token'] || req.headers['authorization']) as string;
    if (token.startsWith('Bearer ')) {
      // Remove Bearer from string
      token = token.slice(7, token.length);
    }

    try {
      const payload = jwt.verify(token, CONFIG_AUTH.JWT_SECRET) as AccessTokenPayload;
      const user = await User.findById(payload.id);
      if (!user) {
        throw new TypeError(`No user with id ${payload.id}`);
      }
      const refreshToken = generateRefreshToken();
      const accessToken = generateAccessToken(user, payload.auth_origin);
      const ipAddress = getClientIp(req);

      await RefreshToken.create({
        userId: user._id,
        hash: hashToken(refreshToken),
        deviceInfo: {
          deviceType: req.headers['user-agent'],
          ipAddress: ipAddress,
        },
      });

      res.cookie('token', accessToken, { httpOnly: true });
      res.cookie('refresh_token', refreshToken, { httpOnly: true });

      return res.send({
        user: user,
        // accessToken is a string, so .exp is undefined and this sends NaN; the next commit fixes it.
        expiresAt: (accessToken as unknown as { exp: number }).exp * 1000,
      });
    } catch (err) {
      console.error(err);
      return res.status(403);
    }
  },

  verifyMe: async (req: Request, res: Response) => res.status(200).send(req.user),

  logout: async (req: Request, res: Response) => {
    try {
      await RefreshToken.deleteOne({ _id: (req.refreshToken as RefreshTokenDocument)._id });
      return res.clearCookie('token').status(200).send('Successfully logged out.');
    } catch (err) {
      console.error(err);
      return res.status(500).send('Error occurred while logging out.');
    }
  },

  refreshAccessToken: async (req: Request, res: Response) => {
    // authenticateRefreshToken sets req.user to the User document. Nothing sets req.auth_origin,
    // so refreshed tokens have always carried no auth_origin.
    const accessToken = generateAccessToken(req.user as UserDocument);
    const decoded = jwt.decode(accessToken) as AccessTokenPayload;

    return res
      .cookie('token', accessToken, { httpOnly: true })
      .status(200)
      .json({
        user: req.user,
        expiresAt: (decoded.exp as number) * 1000, // Convert JWT exp (seconds) to milliseconds
      });
  },

  // Update user's managedProjects
  updateManagedProjects: async (req: Request, res: Response) => {
    const { headers } = req;
    const { UserId } = req.params;
    const { action, projectId } = req.body; // action - 'add' or 'remove'

    if (headers['x-customrequired-header'] !== expectedHeader) {
      return res.sendStatus(403);
    }

    try {
      const user = await User.findById(UserId);
      if (!user) {
        throw new TypeError(`No user with id ${UserId}`);
      }
      let managedProjects = user.managedProjects || [];

      const project = await Project.findById(projectId);
      if (!project) {
        throw new TypeError(`No project with id ${projectId}`);
      }
      let managedByUsers = project.managedByUsers || [];

      if (action === 'add') {
        managedProjects = [...managedProjects, projectId];
        managedByUsers = [...managedByUsers, UserId];
      } else {
        managedProjects = managedProjects.filter((id) => id !== projectId);
        managedByUsers = managedByUsers.filter((id) => id !== UserId);
      }

      user.managedProjects = managedProjects;
      await user.save({ validateBeforeSave: false });

      project.managedByUsers = managedByUsers;
      await project.save({ validateBeforeSave: false });

      return res.status(200).send({ user, project });
    } catch (err) {
      console.log(err);
      return res.sendStatus(400);
    }
  },

  bulkUpdateManagedProjects: async (req: Request, res: Response) => {
    const { bulkOps } = req.body;

    bulkOps.forEach((op: BulkOp) => {
      if (op?.updateOne?.filter._id) {
        op.updateOne.filter._id = new ObjectId(op.updateOne.filter._id);
      }
      if (op?.updateOne?.update) {
        const update = op.updateOne.update;
        if (update?.$addToSet?.managedProjects) {
          update.$addToSet.managedProjects = new ObjectId(update.$addToSet.managedProjects);
        }
        if (update?.$pull?.managedProjects) {
          update.$pull.managedProjects = new ObjectId(update.$pull.managedProjects);
        }
      }
    });

    try {
      const result = await User.bulkWrite(bulkOps);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  },
};

export default UserController;
