import express from 'express';
const router = express.Router();

import { FeatureFlagsController } from '../controllers/index.ts';
import { Auth } from '../middleware/index.ts';

router.get('/', Auth.addCookieIfAvailable, FeatureFlagsController.index);

export default router;
