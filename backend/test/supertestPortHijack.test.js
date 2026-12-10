import http from 'node:http';
import express from 'express';
import supertest from 'supertest';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

// VRMS-69: on macOS, ephemeral ports come from one counter shared by all
// processes, and an IPv6-wildcard listen(0) is not checked against IPv4
// listeners. supertest < 7.3.1 used listen(0), so its requests to 127.0.0.1
// could reach another local service instead of the app under test.
const HELD = 300;
const holders = [];
let handlerCalls = 0;

const listen = (server, ...args) =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(...args, () => resolve(server.address().port));
  });

beforeAll(async () => {
  const probe = http.createServer();
  const next = await listen(probe, 0);
  await new Promise((r) => probe.close(r));
  for (let port = next + 1; port <= next + HELD && port < 65536; port++) {
    const holder = http.createServer((req, res) => {
      res.statusCode = 404;
      res.end('not the app');
    });
    try {
      await listen(holder, port, '127.0.0.1');
      holders.push(holder);
    } catch {
      // port in use by something else; it is already occupied, which is fine
    }
  }
});

afterAll(async () => {
  await Promise.all(holders.map((h) => new Promise((r) => h.close(r))));
});

describe('supertest port selection', () => {
  test('a request reaches the app even when other local services hold the next ports', async () => {
    const app = express();
    app.get('/ping', (req, res) => {
      handlerCalls += 1;
      res.json({ ok: true });
    });

    const res = await supertest(app).get('/ping');

    expect(handlerCalls).toBe(1);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
