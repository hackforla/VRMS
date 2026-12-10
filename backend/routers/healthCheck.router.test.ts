import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockOf } from '../test/mockOf.ts';

vi.mock('../controllers/healthCheck.controller.ts');

import express from 'express';
import supertest from 'supertest';
import { HealthCheckController } from '../controllers/index.ts';
import healthCheck from './healthCheck.router.ts';

const testapp = express();
testapp.use('/api/healthcheck', healthCheck);
const request = supertest(testapp);

describe('Unit testing for Health Check Router', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('READ', () => {
    it('should return status code 200 and message "I\'m Alive" with GET /api/healthcheck', async () => {
      mockOf(HealthCheckController.isAlive).mockImplementationOnce((req, res) => {
        res.status(200).send("I'm Alive!");
      });

      const response = await request.get('/api/healthcheck');

      expect(HealthCheckController.isAlive).toHaveBeenCalled();
      expect(response.status).toBe(200);
      expect(response.text).toBe("I'm Alive!");
    });
  });
});
