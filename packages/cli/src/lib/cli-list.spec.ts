import { run } from './cli';

describe('list command', () => {
  it('prints catalog names and titles', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('button');
    expect(output).toContain('Button');
    expect(output).toContain('dialog');
    log.mockRestore();
  });

  it('filters by --kind', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list', '--kind', 'directive']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('tooltip');
    expect(output).toContain('infinite-scroll');
    expect(output).not.toContain('el-button');
    log.mockRestore();
  });

  it('prints valid JSON with --json', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list', '--json']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    const parsed = JSON.parse(output) as Array<Record<string, unknown>>;
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed.length).toBeGreaterThan(0);
    const button = parsed.find((entry) => entry['name'] === 'button');
    expect(button).toEqual({
      name: 'button',
      kind: 'component',
      category: 'components',
      docsPath: '/components/button',
    });
    log.mockRestore();
  });

  it('filters JSON output with --json --kind', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list', '--json', '--kind', 'directive']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    const parsed = JSON.parse(output) as Array<Record<string, unknown>>;
    expect(parsed.length).toBeGreaterThan(0);
    expect(parsed.every((entry) => entry['kind'] === 'directive')).toBe(true);
    expect(parsed.some((entry) => entry['name'] === 'tooltip')).toBe(true);
    log.mockRestore();
  });

  it('filters by --category', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list', '--category', 'motion']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('count-up');
    expect(output).not.toContain('datepicker');
    log.mockRestore();
  });

  it('combines --category with --kind and --json', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await run(['list', '--category', 'motion', '--kind', 'directive', '--json']);
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    const parsed = JSON.parse(output) as Array<Record<string, unknown>>;
    expect(parsed.some((entry) => entry['name'] === 'border-beam')).toBe(true);
    expect(
      parsed.every((entry) => entry['category'] === 'motion' && entry['kind'] === 'directive'),
    ).toBe(true);
    log.mockRestore();
  });

  it('lists the valid categories for an unknown one', async () => {
    await expect(run(['list', '--category', 'nope'])).rejects.toThrow(
      'Unknown category "nope". Use one of: components, layout, motion, theming, blocks',
    );
  });
});
