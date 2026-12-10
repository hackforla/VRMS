import express from 'express';
import supertest from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockOf } from '../test/mockOf.ts';

vi.mock('../models/event.model.ts', () => ({ Event: { find: vi.fn() } }));
vi.mock('../models/project.model.ts', () => ({ Project: { find: vi.fn() } }));

import { Event } from '../models/event.model.ts';
import slackRouter from './slack.router.ts';

const testapp = express();
testapp.use('/api/slack', slackRouter);
const request = supertest(testapp);

describe('slack router', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // Regression: /findId called findEvent() without req and res, so it could never
  // answer and the request hung until the client gave up.
  it('GET /findId responds with the events', async () => {
    const events = [{ _id: 'event1', name: 'Hack night' }];
    mockOf(Event.find).mockResolvedValue(events);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request.get('/api/slack/findId').timeout(1500);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(events);
  });
});
