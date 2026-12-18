import { run } from './cli';

describe('version flag', () => {
  it.each(['--version', '-v'])('prints just the version for %s', async (flag) => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run([flag]);
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0][0])).toMatch(/^\d+\.\d+\.\d+/);
    log.mockRestore();
  });

  it('lists the flag in --help', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['--help']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('--version');
    log.mockRestore();
  });
});
