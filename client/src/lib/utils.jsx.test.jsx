import { expect, it } from 'vitest';
import { cn } from '@/lib/utils';

// Issue #2257 acceptance: `@/lib/utils` must resolve from a .jsx file too.
it('resolves @/lib/utils from a .jsx file', () => {
  expect(cn('px-2', 'px-6')).toBe('px-6');
});
