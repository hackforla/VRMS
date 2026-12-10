import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it, test, vi } from 'vitest';
import { CONFIG_AUTH } from '../config/index.ts';
import { RefreshToken, User } from '../models/index.ts';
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

  // sendLoginLink takes (email, auth_origin, userName, authToken, cookie, origin).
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

describe('verifySignIn', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // expiresAt is the access token's exp claim in milliseconds, a number the JSON body can carry.
  it('responds with the new access token expiry in milliseconds', async () => {
    const user = { _id: 'user-1', email: 'ada@example.com', accessLevel: 'user' };
    vi.mocked(User.findById).mockResolvedValue(user as never);
    const signed = jwt.sign({ id: 'user-1', auth_origin: 'web' }, CONFIG_AUTH.JWT_SECRET);
    const req = {
      headers: { authorization: `Bearer ${signed}`, 'user-agent': 'vitest' },
      socket: {},
      connection: {},
    } as unknown as Request;
    const res = mockResponse();
    const before = Date.now();

    await UserController.verifySignIn(req, res as unknown as Response);

    expect(RefreshToken.create).toHaveBeenCalled();
    const cookieToken = res.cookie.mock.calls.find(([name]) => name === 'token')?.[1];
    const exp = (jwt.decode(cookieToken) as { exp: number }).exp;
    const sent = res.send.mock.calls[0][0] as { expiresAt: number };
    expect(sent.expiresAt).toBe(exp * 1000);
    expect(sent.expiresAt).toBeGreaterThan(before);
  });

  it('answers 403 when no token header is sent', async () => {
    const req = { headers: {}, cookies: { token: 'cookie-token' } } as unknown as Request;
    const res = mockResponse();

    await UserController.verifySignIn(req, res as unknown as Response);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
    expect(User.findById).not.toHaveBeenCalled();
  });
});
