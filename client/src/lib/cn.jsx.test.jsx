import { expect, it } from 'vitest';
import { cn } from '@/lib/cn';

// Issue #2257 acceptance: `@/lib/cn` must resolve from a .jsx file too.
it('resolves @/lib/cn from a .jsx file', () => {
  expect(cn('px-2', 'px-6')).toBe('px-6');
});
