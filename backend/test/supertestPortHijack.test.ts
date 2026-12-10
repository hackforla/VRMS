import express from 'express';
import supertest from 'supertest';
import { describe, expect, test } from 'vitest';

// On macOS, ephemeral ports come from one counter shared by all processes,
// and a listen(0) on the IPv6 wildcard is not checked against IPv4 listeners.
// supertest before 7.3.1 bound that wildcard but requested 127.0.0.1, so a
// request could reach another local service instead of the app under test.
// Binding 127.0.0.1 directly avoids the collision on every platform; the
// dual-stack wildcard shows up as '::ffff:127.0.0.1' on the accepted socket.
describe('supertest server binding', () => {
  test('serves the app on 127.0.0.1, not the dual-stack wildcard', async () => {
    let localAddress: string | undefined;
    const app = express();
    app.get('/ping', (req, res) => {
      localAddress = req.socket.localAddress;
      res.json({ ok: true });
    });

    const res = await supertest(app).get('/ping');

    expect(res.status).toBe(200);
    expect(localAddress).toBe('127.0.0.1');
  });
});
