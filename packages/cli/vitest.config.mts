import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
  },
  root,
  cacheDir: '../../node_modules/.vite/packages/cli',
  test: {
    name: 'cli',
    watch: false,
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    globalSetup: join(root, '../../tools/start-local-registry.ts'),
    globalTeardown: join(root, '../../tools/stop-local-registry.ts'),
    testTimeout: 120_000,
    hookTimeout: 180_000,
    teardownTimeout: 10_000,
    coverage: {
      reportsDirectory: '../../coverage/packages/cli',
      provider: 'v8' as const,
    },
  },
}));
