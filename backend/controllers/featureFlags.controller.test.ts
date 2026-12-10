import type { Request, Response } from 'express';
import { beforeEach, describe, expect, test, vi } from 'vitest';

// Ensure CUSTOM_REQUEST_HEADER is set before the controller loads,
// since it captures process.env.CUSTOM_REQUEST_HEADER at import time.
vi.hoisted(() => {
  process.env.CUSTOM_REQUEST_HEADER ??= 'test-header-value';
});

vi.mock('../services/featureFlags.service.ts');

import { getAllFlags } from '../services/featureFlags.service.ts';
import FeatureFlagsController from './featureFlags.controller.ts';

describe('FeatureFlagsController.index', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    req = {
      headers: { 'x-customrequired-header': process.env.CUSTOM_REQUEST_HEADER },
      userId: 'user-1',
    } as unknown as Request;
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
      sendStatus: vi.fn(),
    } as unknown as Response;
  });

  test('can get feature flags', async () => {
    const mockFlags = { flag1: true, flag2: false };
    vi.mocked(getAllFlags).mockResolvedValue(mockFlags);

    await FeatureFlagsController.index(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mockFlags);
  });

  test('should return 400 when getAllFlags throws an error', async () => {
    vi.mocked(getAllFlags).mockRejectedValue(new Error('error'));

    await FeatureFlagsController.index(req, res);

    expect(res.sendStatus).toHaveBeenCalledWith(400);
  });

  test('should return 403 when x-customrequired-header is missing', async () => {
    req.headers = {};

    await FeatureFlagsController.index(req, res);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
  });

  test('should return 403 when x-customrequired-header has wrong value', async () => {
    req.headers['x-customrequired-header'] = 'wrong-value';

    await FeatureFlagsController.index(req, res);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
  });

  test('should use req.userId as distinctId when available', async () => {
    vi.mocked(getAllFlags).mockResolvedValue({});
    req.userId = 'user-42';

    await FeatureFlagsController.index(req, res);

    expect(getAllFlags).toHaveBeenCalledWith('user-42');
  });

  test('should fall back to anonymous when req.userId is undefined', async () => {
    vi.mocked(getAllFlags).mockResolvedValue({});
    req.userId = undefined;

    await FeatureFlagsController.index(req, res);

    expect(getAllFlags).toHaveBeenCalledWith('anonymous');
  });
});
