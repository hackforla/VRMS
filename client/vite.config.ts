/// <reference types="vitest/config" />
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react-swc';
import autoprefixer from 'autoprefixer';
import { defineConfig, loadEnv } from 'vite';
import svgr from 'vite-plugin-svgr';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// shared/ lives at the repo root, one level above client/, and is imported by
// both tiers. Aliased so client imports don't depend on how deeply a file is
// nested (previously ../../../shared vs ../../../../shared).
const repoRoot = resolvePath(__dirname, '..');
const sharedDir = resolvePath(repoRoot, 'shared');

export default defineConfig(({ mode }) => {
  // Load env file based on`mode in the current working directory.
  const env = loadEnv(mode, __dirname, '');
  return {
    plugins: [svgr(), react(), tailwindcss()],
    // Configured here, not in postcss.config.ts: Vite bundles this file on any Node
    // version, but only Node 22.6+ can import a .ts PostCSS config natively.
    css: {
      postcss: { plugins: [autoprefixer()] },
    },
    resolve: {
      alias: {
        '@shared': sharedDir,
      },
    },
    server: {
      // loadEnv yields strings; Vite wants a number and falls back to its default when unset.
      port: env.CLIENT_PORT ? Number(env.CLIENT_PORT) : undefined,
      host: true,
      // shared/ is outside the Vite root (client/), so the dev server needs
      // explicit permission to serve it.
      fs: {
        allow: [repoRoot],
      },
      proxy: {
        '/api': {
          target: env.REACT_APP_PROXY,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: 'build',
    },
    test: {
      environment: 'jsdom',
    },
  };
});
