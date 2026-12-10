// dotenv 8 ships types at types/index.d.ts, but its package.json "exports" hides
// them from NodeNext resolution, so they are declared here.
declare module 'dotenv' {
  export interface DotenvParseOutput {
    [name: string]: string;
  }

  export interface DotenvConfigOptions {
    path?: string;
    encoding?: string;
    debug?: boolean;
  }

  export interface DotenvConfigOutput {
    parsed?: DotenvParseOutput;
    error?: NodeJS.ErrnoException;
  }

  export function config(options?: DotenvConfigOptions): DotenvConfigOutput;
  export function parse(src: string | Buffer): DotenvParseOutput;

  const dotenv: { config: typeof config; parse: typeof parse };
  export default dotenv;
}
