import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test, vi } from 'vitest';
import userContoller from './user.controller.ts';

test('Can import the email controller', async () => {
  expect(userContoller).not.toBeUndefined();
});
