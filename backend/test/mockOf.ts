import type { Mock } from 'vitest';

// Types an auto-mocked or vi.mock()-replaced function for its mock API. The
// real signatures (Mongoose overloads, Express handlers) do not carry the Mock
// members, and each test sets its own argument shapes, so the parameters stay open.
export const mockOf = (fn: unknown) => fn as Mock<(...args: any[]) => any>;
