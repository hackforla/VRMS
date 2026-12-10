import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it, test, vi } from 'vitest';
import { CONFIG_AUTH } from '../config/index.ts';
import EmailController from './email.controller.ts';
import UserController from './user.controller.ts';

vi.mock('../models/index.ts', () => {
  const User = vi.fn(function (this: Record<string, unknown>, fields: Record<string, unknown>) {
    Object.assign(this, fields, { _id: 'user-1', save: vi.fn().mockResolvedValue(undefined) });
  });
  return {
    User: Object.assign(User, { findById: vi.fn() }),
    Project: {},
    RefreshToken: { create: vi.fn().mockResolvedValue({}) },
  };
});
vi.mock('./email.controller.ts', () => ({
  default: { sendLoginLink: vi.fn().mockResolvedValue(undefined) },
}));

function mockResponse() {
  const res = {
    status: vi.fn().mockReturnThis(),
    sendStatus: vi.fn().mockReturnThis(),
    cookie: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
  };
  return res;
}

test('Can import the user controller', async () => {
  expect(UserController).not.toBeUndefined();
});

describe('createUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // sendLoginLink(email, auth_origin, userName, authToken, cookie, origin): the signup link
  // email was built from arguments shifted one place, so the user name landed in auth_origin.
  it('passes the email, auth_origin, first name, token and origin to sendLoginLink in order', async () => {
    const req = {
      body: {
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'Ada@Example.com',
        auth_origin: 'web',
      },
      headers: { origin: 'http://localhost:3000' },
    } as unknown as Request;
    const res = mockResponse();

    await UserController.createUser(req, res as unknown as Response);

    expect(res.sendStatus).toHaveBeenCalledWith(201);
    expect(EmailController.sendLoginLink).toHaveBeenCalledTimes(1);
    const [email, authOrigin, userName, authToken, , origin] = vi.mocked(
      EmailController.sendLoginLink,
    ).mock.calls[0];
    expect(email).toBe('Ada@Example.com');
    expect(authOrigin).toBe('web');
    expect(userName).toBe('Ada');
    expect(jwt.verify(authToken, CONFIG_AUTH.JWT_SECRET)).toMatchObject({ id: 'user-1' });
    expect(origin).toBe('http://localhost:3000');
  });
});
