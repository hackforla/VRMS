# Shared UI components

Primitives shared by every screen. Rules:

- One component per file. File names are lowercase-kebab: `button.tsx`, `radio-group.tsx`.
- Every file is `.tsx` with typed props.
- Variants use `cva` (class-variance-authority); `className` is merged with `cn()` from `@/lib/utils`.
- No `@mui/*` or `@emotion/*` imports, and no `.scss` imports.
- Each component gets a colocated `*.test.tsx`.

Import with the `@/` alias, which points to `client/src`, for example `import { cn } from '@/lib/utils'`.

## Writing and running a component test

Put `button.test.tsx` next to `button.tsx`. Vitest is set up in `src/test/setup.ts` with
`@testing-library/react`, `user-event`, `jest-dom` matchers and the browser stubs Radix needs.
Run all tests with `yarn test` in `client/`.

## shadcn

`components.json` lets the shadcn CLI add components here (New York style, neutral base).
Do not let `shadcn init` rewrite `src/tailwind.css`; that file is maintained by hand.
