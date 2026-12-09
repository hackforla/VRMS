// Canon keeps cn() in lib/utils (the path shadcn's components.json aliases);
// this re-export keeps the `@/lib/cn` path named in the upstream issue working.
export { cn } from './utils';
