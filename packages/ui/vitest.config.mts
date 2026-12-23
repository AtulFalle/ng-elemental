import angular from '@analogjs/vite-plugin-angular';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

/**
 * Unit tests for the library, next to the code as `*.spec.ts`.
 * - `ui`: plain functions (dates, the input mask) in Node. No DOM, fast.
 * - `ui-dom`: components in TestBed, in headless Chromium, for keyboard behaviour.
 *   Name these files `*.dom.spec.ts`.
 * Story play tests stay in the root `storybook` project.
 */
export default defineConfig({
  cacheDir: '../../node_modules/.vite/packages/ui',
  test: {
    projects: [
      {
        root,
        resolve: { tsconfigPaths: true },
        test: {
          name: 'ui',
          globals: true,
          environment: 'node',
          include: ['src/**/*.spec.ts'],
          exclude: ['src/**/*.dom.spec.ts'],
        },
      },
      {
        root,
        resolve: { tsconfigPaths: true },
        plugins: [
          angular({ jit: true, tsconfig: `${root}/tsconfig.spec.json` }),
        ],
        optimizeDeps: {
          include: [
            '@angular/core/testing',
            '@angular/platform-browser/testing',
          ],
        },
        test: {
          name: 'ui-dom',
          globals: true,
          include: ['src/**/*.dom.spec.ts'],
          setupFiles: ['src/test/setup-testbed.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
