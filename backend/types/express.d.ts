import type { JwtPayload } from 'jsonwebtoken';
import type { RefreshTokenDocument } from '../models/refreshToken.model.ts';
import type { UserDocument } from '../models/user.model.ts';

declare global {
  namespace Express {
    interface Request {
      // Set by authenticateAccessToken (decoded JWT) or authenticateRefreshToken (User document).
      user?: JwtPayload | UserDocument;
      // Set by authenticateRefreshToken.
      refreshToken?: RefreshTokenDocument;
      // Set by the token-reading middleware from the decoded JWT.
      userId?: string;
      role?: string;
    }
  }
}
