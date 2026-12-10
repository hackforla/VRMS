import type { RefreshTokenDocument } from '../models/refreshToken.model.ts';
import type { UserDocument } from '../models/user.model.ts';
import type { AccessTokenPayload } from './auth.ts';

declare global {
  namespace Express {
    interface Request {
      // Set by authenticateAccessToken (decoded JWT) or authenticateRefreshToken (User document).
      user?: AccessTokenPayload | UserDocument;
      // Set by authenticateRefreshToken.
      refreshToken?: RefreshTokenDocument;
      // Set by the token-reading middleware from the decoded JWT.
      userId?: string;
      role?: string;
    }
  }
}
