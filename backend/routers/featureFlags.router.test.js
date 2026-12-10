import { afterEach, describe, expect, it, vi } from 'vitest';

// Mock Auth.addCookieIfAvailable middleware
const mockAddCookieIfAvailable = vi.hoisted(() => vi.fn((req, res, next) => next()));
vi.mock('../middleware/auth.middleware.ts', () => ({
  default: {
    addCookieIfAvailable: mockAddCookieIfAvailable,
  },
}));

// Mock FeatureFlagsController
const mockIndex = vi.hoisted(() => vi.fn());
vi.mock('../controllers/index.ts', () => ({
  FeatureFlagsController: {
    index: mockIndex,
  },
}));

import express from 'express';
import supertest from 'supertest';
import featureFlagsRouter from './featureFlags.router.js';

const testapp = express();
testapp.use(express.json());
testapp.use('/api/featureflags', featureFlagsRouter);
const request = supertest(testapp);

describe('FeatureFlags router', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('GET / calls addCookieIfAvailable middleware then controller', async () => {
    mockIndex.mockImplementation((req, res) => {
      res.status(200).json({ flag: true });
    });

    await request.get('/api/featureflags');

    expect(mockAddCookieIfAvailable).toHaveBeenCalled();
    expect(mockIndex).toHaveBeenCalled();
  });
});
