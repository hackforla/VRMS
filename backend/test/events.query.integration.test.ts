import supertest from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import app from '../app.js';
import { Event } from '../models/index.ts';
import { setupIntegrationDB } from '../setup-test.js';

setupIntegrationDB('api-events-query');

const request = supertest(app);
const header = process.env.CUSTOM_REQUEST_HEADER as string;

// Bracket-style query strings such as date[$gt] must keep reaching Mongo as
// operators through GET /api/events, which hands req.query straight to Event.find.
describe('GET /api/events with bracket-style queries', () => {
  beforeAll(async () => {
    await Event.create([
      { name: 'old', date: new Date('2020-01-01T00:00:00Z') },
      { name: 'new', date: new Date('2025-06-01T00:00:00Z') },
    ]);
  });

  test('date[$gt] returns only events after the date', async () => {
    const res = await request
      .get('/api/events?date[$gt]=2023-01-01T00:00:00Z')
      .set('x-customrequired-header', header);
    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['new']);
  });

  test('date[$lt] returns only events before the date', async () => {
    const res = await request
      .get('/api/events?date[$lt]=2023-01-01T00:00:00Z')
      .set('x-customrequired-header', header);
    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['old']);
  });
});
