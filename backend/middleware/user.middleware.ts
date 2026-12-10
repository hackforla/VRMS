import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/index.ts';

function checkDuplicateEmail(req: Request, res: Response, next: NextFunction) {
  User.findOne({ email: req.body.email }).then((user) => {
    if (user) {
      return res.sendStatus(400);
    }
    next();
  });
}

function isAdminByEmail(req: Request, res: Response, next: NextFunction) {
  User.findOne({ email: req.body.email }).then((user) => {
    if (!user) {
      return res.sendStatus(400);
    } else {
      const role = user.accessLevel;
      if (role === 'admin' || role === 'superadmin' || user.managedProjects.length > 0) {
        next();
      } else {
        next(res.sendStatus(401));
      }
    }
  });
}

const verifyUser = {
  checkDuplicateEmail,
  isAdminByEmail,
};

export default verifyUser;
