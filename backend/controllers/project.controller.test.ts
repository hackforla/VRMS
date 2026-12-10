import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, test, vi } from 'vitest';
import ProjectController from './project.controller.ts';

test('Can import the project controller', async () => {
  expect(ProjectController).not.toBeUndefined();
});
