import crypto from 'crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { hasAnyRole, hasMinimumRole } from '../../shared/authorizationUtils.ts';
import type { Role } from '../../shared/roles.ts';
import { CONFIG_AUTH } from '../config/index.ts';
import { RefreshToken, User } from '../models/index.ts';
import type { UserDocument } from '../models/index.ts';
import type { AccessTokenPayload } from '../types/auth.ts';

const SECRET = CONFIG_AUTH.JWT_SECRET;

// Utility functions

function generateAccessToken(
  user: Pick<UserDocument, '_id' | 'email' | 'accessLevel'>,
  auth_origin?: string,
): string {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.accessLevel,
      accessLevel: user.accessLevel,
      auth_origin: auth_origin,
    },
    SECRET,
    { expiresIn: CONFIG_AUTH.ACCESS_TOKEN_EXPIRATION },
  );
}

function generateRefreshToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getClientIp(req: Request) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    // Node joins repeated x-forwarded-for headers into one string; only the type admits an array.
    return (forwarded as string).split(',')[0].trim();
  }

  return (
    req.headers['x-real-ip'] || req.connection.remoteAddress || req.socket.remoteAddress || req.ip
  );
}

async function authenticateAccessToken(req: Request, res: Response, next: NextFunction) {
  try {
    let accessToken =
      req.cookies.token || req.headers['x-access-token'] || req.headers['authorization'];

    if (!accessToken) {
      return res.status(401).json({ error: 'Access token required' });
    }

    if (accessToken.startsWith('Bearer ')) {
      accessToken = accessToken.slice(7, accessToken.length);
    }

    // Every token this server signs carries an object payload; jwt.verify also types a string.
    req.user = jwt.verify(accessToken, SECRET) as AccessTokenPayload;

    next();
  } catch (error) {
    const errorName = (error as { name?: string }).name;
    if (errorName === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }

    if (errorName === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }

    return res.status(401).json({ error: 'Authentication failed' });
  }
}

const authUser = authenticateAccessToken;

async function authenticateRefreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const tokenHash = hashToken(refreshToken);

    const tokenDoc = await RefreshToken.findOne({
      hash: tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = await User.findById(tokenDoc.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found for this token' });
    }

    req.user = user;
    req.refreshToken = tokenDoc;

    next();
  } catch (error) {
    console.error('Refresh token validation error:', error);
    return res.status(401).json({ error: 'Authentication failed' });
  }
}

function requireRole(...roles: Role[]): RequestHandler {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!hasAnyRole(req.user, ...roles)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required_role: roles,
        your_role: req.user.accessLevel,
      });
    }

    next();
  };
}

function requireMinimumRole(role: Role): RequestHandler {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = req.user;
    if (!hasMinimumRole(user, role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required_minimum_role: role,
        your_role: req.user.accessLevel,
      });
    }
    next();
  };
}

function verifyCookie(req: Request, res: Response, next: NextFunction) {
  jwt.verify(req.cookies.token as string, SECRET, (err, decoded) => {
    if (err) {
      return res.sendStatus(401);
    }
    const payload = decoded as AccessTokenPayload;
    req.userId = payload.id;
    req.role = payload.accessLevel;

    next();
  });
}

function addCookieIfAvailable(req: Request, _res: Response, next: NextFunction) {
  jwt.verify(req.cookies.token as string, SECRET, (err, decoded) => {
    if (!err) {
      req.userId = (decoded as AccessTokenPayload).id;
    }
    next();
  });
}

const Auth = {
  authenticateAccessToken,
  authUser,
  authenticateRefreshToken,
  requireRole,
  requireMinimumRole,
  generateAccessToken,
  generateRefreshToken,
  getClientIp,
  hashToken,
  verifyCookie,
  addCookieIfAvailable,
};

export default Auth;

export {
  authenticateAccessToken,
  authUser,
  authenticateRefreshToken,
  requireRole,
  requireMinimumRole,
  generateAccessToken,
  generateRefreshToken,
  getClientIp,
  hashToken,
  verifyCookie,
  addCookieIfAvailable,
};
