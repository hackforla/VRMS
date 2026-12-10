import express from 'express';
import { UserController } from '../controllers/index.ts';
import { authenticateRefreshToken } from '../middleware/auth.middleware.ts';
import { Auth, verifyUser } from '../middleware/index.ts';
import { authApiValidator } from '../validators/index.ts';

const router = express.Router();

router.use((req, res, next) => {
  res.header('Access-Control-Allow-Headers', 'x-access-token, Origin, Content-Type, Accept');
  next();
});

// The root is /api/auth
router.post(
  '/signup',
  [authApiValidator.validateCreateUserAPICall, verifyUser.checkDuplicateEmail],
  UserController.createUser,
);

router.post('/refresh-access-token', [authenticateRefreshToken], UserController.refreshAccessToken);

router.post('/signin', [authApiValidator.validateSigninUserAPICall], UserController.signin);

router.post('/verify-signin', [Auth.authUser], UserController.verifySignIn);

router.post('/me', [Auth.authUser], UserController.verifyMe);

router.post('/logout', [authenticateRefreshToken], UserController.logout);

export default router;
