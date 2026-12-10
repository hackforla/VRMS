import { describe, expect, test } from 'vitest';
import { setupIntegrationDB } from '../setup-test.js';
import { RefreshToken } from './refreshToken.model.ts';

setupIntegrationDB('refresh-token-model');

// Guards the TTL index that was once declared on a field the schema lacks
// (expires_at) with a misspelled option, so MongoDB never removed expired tokens.
describe('RefreshToken indexes', () => {
  test('builds a TTL index that expires each token at its expiresAt', async () => {
    await RefreshToken.init();
    const indexes = await RefreshToken.collection.listIndexes().toArray();
    const ttlIndex = indexes.find((index) => index.key.expiresAt === 1);
    expect(ttlIndex?.expireAfterSeconds).toBe(0);
  });
});
