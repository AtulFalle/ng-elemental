import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
  },
  root,
  cacheDir: '../../node_modules/.vite/packages/mcp',
  test: {
    name: 'mcp',
    watch: false,
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.ts'],
    reporters: ['default'],
    testTimeout: 60_000,
    coverage: {
      reportsDirectory: '../../coverage/packages/mcp',
      provider: 'v8' as const,
    },
  },
}));
