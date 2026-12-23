import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

const sha256 = (text: string) =>
  createHash('sha256').update(text).digest('hex');

describe('update e2e', () => {
  it('records added components, lists updates, and keeps files you changed', async () => {
    await withCliConsumer(async ({ tmp, installedRoot, runCli }) => {
      runCli('add', 'chip', 'badge');

      const lockPath = join(tmp, 'elemental-lock.json');
      const lock = JSON.parse(await readFile(lockPath, 'utf8')) as {
        components: Record<
          string,
          { version: string; files: Record<string, string> }
        >;
      };
      const { version } = JSON.parse(
        await readFile(join(installedRoot, 'package.json'), 'utf8'),
      ) as {
        version: string;
      };
      expect(lock.components['chip'].version).toBe(version);
      expect(runCli('update')).toContain('Everything is up to date.');

      // Pretend both were copied from an older version; you edited badge.scss.
      for (const name of ['chip', 'badge']) {
        lock.components[name].version = '1.0.0';
        lock.components[name].files[`${name}.scss`] = sha256('old\n');
      }
      await writeFile(lockPath, JSON.stringify(lock));
      await writeFile(componentUiPath(tmp, 'chip', 'chip.scss'), 'old\n');
      await writeFile(componentUiPath(tmp, 'badge', 'badge.scss'), 'mine\n');

      const list = runCli('update');
      expect(list).toMatch(/chip\s+1\.0\.0 → \S+\s+update ready/);
      expect(list).toMatch(
        /badge\s+1\.0\.0 → \S+\s+update, you changed badge\.scss/,
      );

      runCli('update', 'chip');
      expect(
        await readFile(componentUiPath(tmp, 'chip', 'chip.scss'), 'utf8'),
      ).toContain('.el-chip');

      const output = runCli('update', 'badge');
      expect(output).toContain('-mine');
      expect(output).toContain('update badge --force');
      expect(
        await readFile(componentUiPath(tmp, 'badge', 'badge.scss'), 'utf8'),
      ).toBe('mine\n');

      expect(runCli('update')).toContain('Everything is up to date.');
    });
  });
});
