import type { JwtPayload } from 'jsonwebtoken';

// Claims signed by generateAccessToken. jwt.verify types its result as
// string | JwtPayload, but tokens this server issues are always this object.
export interface AccessTokenPayload extends JwtPayload {
  id: string;
  email?: string;
  role?: string;
  accessLevel?: string;
  auth_origin?: string;
}
