import { describe, expect, it } from 'vitest';
import { cn } from '@/lib/cn';
import { cn as cnFromUtils } from '@/lib/utils';

describe('cn', () => {
  it('lets the later of two conflicting Tailwind classes win', () => {
    expect(cn('p-2 text-sm', 'p-4')).toBe('text-sm p-4');
  });

  it('drops falsy values and keeps conditional objects', () => {
    expect(cn('a', false, null, undefined, 0 && 'x', { b: true, c: false })).toBe('a b');
  });

  it('is the same function from @/lib/cn and @/lib/utils', () => {
    expect(cn).toBe(cnFromUtils);
  });
});
