import type { Request, Response } from 'express';
import { getAllFlags } from '../services/featureFlags.service.ts';

const expectedHeader = process.env.CUSTOM_REQUEST_HEADER;

const FeatureFlagsController = {} as {
  index: (req: Request, res: Response) => Promise<unknown>;
};

FeatureFlagsController.index = async (req: Request, res: Response) => {
  const { headers } = req;

  if (headers['x-customrequired-header'] !== expectedHeader) {
    return res.sendStatus(403);
  }

  try {
    const distinctId = req.userId || 'anonymous';
    const flags = await getAllFlags(distinctId);
    return res.status(200).json(flags);
  } catch (err) {
    console.error(err);
    return res.sendStatus(400);
  }
};

export default FeatureFlagsController;
