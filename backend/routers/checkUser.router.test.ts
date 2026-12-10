import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../models/user.model.ts');

import express from 'express';
import supertest from 'supertest';
import { User } from '../models/index.ts';
import checkUserRouter from './checkUser.router.ts';

const testapp = express();
testapp.use(express.json());
testapp.use('/api/checkuser', checkUserRouter);
const request = supertest(testapp);

describe('Unit tests for checkUser router', () => {
  const id = '123';
  const mockUser = {
    id,
    name: {
      firstName: 'mock',
      lastName: 'user',
    },
    accessLevel: 'user',
    skillsToMatch: [],
    projects: [],
    textingOk: false,
    managedProjects: [],
    isActive: true,
    email: 'mockuser@gmail.com',
    currentRole: 'Product Owner',
    desiredRole: 'Product Owner',
    newMember: false,
    firstAttended: 'NOV 2015',
    createdDate: '2020-01-14T02:14:22.407Z',
    attendanceReason: 'Civic Engagement',
    currentProject: 'Undebate',
  };

  const auth_origin = 'test-origin';

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('CREATE', () => {
    it('should authenticate user with POST /api/checkuser', async () => {
      vi.mocked(User.findOne).mockResolvedValue(mockUser);

      const response = await request
        .post('/api/checkuser')
        .send({ email: 'mockuser@gmail.com', auth_origin });

      expect(User.findOne).toHaveBeenCalledWith({ email: 'mockuser@gmail.com' });
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ user: mockUser, auth_origin: auth_origin });
    });

    it('should return 404 USER_NOT_FOUND when no account matches the email', async () => {
      vi.mocked(User.findOne).mockResolvedValue(null);

      const response = await request
        .post('/api/checkuser')
        .send({ email: 'nobody@gmail.com', auth_origin });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('USER_NOT_FOUND');
    });

    it('should return 500 INTERNAL_SERVER_ERROR when the lookup itself fails', async () => {
      vi.mocked(User.findOne).mockRejectedValue(new Error('connection lost'));

      const response = await request
        .post('/api/checkuser')
        .send({ email: 'mockuser@gmail.com', auth_origin });

      expect(response.status).toBe(500);
      expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('should return 400 INVALID_EMAIL when no email is supplied', async () => {
      const response = await request.post('/api/checkuser').send({ auth_origin });

      expect(User.findOne).not.toHaveBeenCalled();
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_EMAIL');
    });

    it('should return 400 INVALID_EMAIL for the string "undefined"', async () => {
      const response = await request
        .post('/api/checkuser')
        .send({ email: 'undefined', auth_origin });

      expect(User.findOne).not.toHaveBeenCalled();
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_EMAIL');
    });
  });

  describe('READ', () => {
    it('should return a user by id with GET /api/checkuser/:id', async () => {
      vi.mocked(User.findById).mockResolvedValue(mockUser);

      const response = await request.get(`/api/checkuser/${id}`);

      expect(User.findById).toHaveBeenCalledWith(id);
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUser);
    });
  });
});
