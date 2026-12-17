import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './cli';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(here, '../../package.json'), 'utf8')) as {
  version: string;
};

describe('version flag', () => {
  it.each(['--version', '-v'])('prints the package version for %s', async (flag) => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      await expect(run([flag])).resolves.toBeUndefined();
      expect(log.mock.calls).toEqual([[pkg.version]]);
    } finally {
      log.mockRestore();
    }
  });

  it('lists --version in --help', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      await run(['--help']);
      const output = log.mock.calls.map((call) => String(call[0])).join('\n');
      expect(output).toContain('--version');
    } finally {
      log.mockRestore();
    }
  });
});
