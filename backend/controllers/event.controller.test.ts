import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test, vi } from 'vitest';
import EventController from './event.controller.ts';

test('Can import the email controller', async () => {
  expect(EventController).not.toBeUndefined();
});
