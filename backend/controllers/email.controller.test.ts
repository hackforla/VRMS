import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test, vi } from 'vitest';
import EmailController from './email.controller.ts';

test('Can import the email controller', async () => {
  expect(EmailController).not.toBeUndefined();
});
