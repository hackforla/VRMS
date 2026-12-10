// assert-env 0.6 ships no types. It throws a ReferenceError listing any missing keys.
declare module 'assert-env' {
  export default function assertEnv(keys: string[]): void;
}
