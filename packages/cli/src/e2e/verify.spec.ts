import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('verify e2e', () => {
  it('passes after add, then fails with a fix and exit code 1 when a file is missing', async () => {
    await withCliConsumer(async ({ tmp, cliBin, runCli }) => {
      runCli('add', 'chip');
      expect(runCli('verify')).toContain('No problems found.');

      await rm(componentUiPath(tmp, 'chip', 'chip.html'));

      let status = 0;
      let stdout = '';
      try {
        execFileSync(process.execPath, [cliBin, 'verify', '--json'], {
          cwd: tmp,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        });
      } catch (error) {
        const err = error as { status?: number; stdout?: string };
        status = err.status ?? -1;
        stdout = err.stdout ?? '';
      }
      expect(status).toBe(1);
      const report = JSON.parse(stdout) as {
        ok: boolean;
        problems: { kind: string; items?: string[]; fix: string }[];
      };
      expect(report.ok).toBe(false);
      expect(report.problems).toContainEqual(
        expect.objectContaining({
          kind: 'missing-file',
          items: ['chip.html'],
          fix: 'npx @ng-elemental/cli add chip --force',
        }),
      );

      runCli('add', 'chip', '--force');
      expect(runCli('verify')).toContain('No problems found.');
    });
  });
});
