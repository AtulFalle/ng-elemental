import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addCommand } from './add';
import { parseInitArgv } from './cli';
import { initCommand } from './init';

async function makeAngularApp(options?: {
  stylesPath?: string;
  stylesContent?: string;
}): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-init-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  if (options?.stylesPath) {
    const full = join(tmp, options.stylesPath);
    await mkdir(join(full, '..'), { recursive: true });
    await writeFile(full, options.stylesContent ?? '/* app */\n');
  }
  return tmp;
}

describe('initCommand', () => {
  let tmp: string;

  afterEach(async () => {
    if (tmp) {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it('writes elemental.json with the default path and skips prompts when --yes is set', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, skipTheme: true });

    const config = JSON.parse(readFileSync(join(tmp, 'elemental.json'), 'utf8')) as {
      componentsDir: string;
    };
    expect(config.componentsDir).toBe('src/app/ui');
    expect(existsSync(join(tmp, 'src/app/ui'))).toBe(true);
  });

  it('writes --path to elemental.json', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, path: 'libs/ui', skipTheme: true });

    const config = JSON.parse(readFileSync(join(tmp, 'elemental.json'), 'utf8')) as {
      componentsDir: string;
    };
    expect(config.componentsDir).toBe('libs/ui');
    expect(existsSync(join(tmp, 'libs/ui'))).toBe(true);
  });

  it('does not overwrite an existing componentsDir', async () => {
    tmp = await makeAngularApp();
    writeFileSync(
      join(tmp, 'elemental.json'),
      `${JSON.stringify({ componentsDir: 'existing/ui' }, null, 2)}\n`,
    );
    await mkdir(join(tmp, 'existing/ui'), { recursive: true });

    await initCommand({ cwd: tmp, yes: true, path: 'libs/ui', skipTheme: true });

    const config = JSON.parse(readFileSync(join(tmp, 'elemental.json'), 'utf8')) as {
      componentsDir: string;
    };
    expect(config.componentsDir).toBe('existing/ui');
    expect(existsSync(join(tmp, 'libs/ui'))).toBe(false);
  });

  it('does not copy theme when --skip-theme is set', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, skipTheme: true });
    expect(existsSync(join(tmp, 'src/app/ui/theme'))).toBe(false);
  });

  it('copies theme tokens without font files when --yes is set', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true });

    const themeDir = join(tmp, 'src/app/ui/theme');
    expect(existsSync(join(themeDir, 'tokens.scss'))).toBe(true);
    expect(existsSync(join(themeDir, 'theme.ts'))).toBe(true);
    expect(existsSync(join(themeDir, 'theme.token.ts'))).toBe(true);

    const files = readdirSync(themeDir);
    expect(files.some((file) => file.endsWith('.woff2'))).toBe(false);
    expect(files).not.toContain('fonts.scss');
    expect(files).toContain('typography.scss');
  });

  it('skips copying theme when it already exists', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true });
    await initCommand({ cwd: tmp, yes: true });

    expect(existsSync(join(tmp, 'src/app/ui/theme/tokens.scss'))).toBe(true);
  });

  it('appends tokens and typography @use to an existing stylesheet', async () => {
    tmp = await makeAngularApp({
      stylesPath: 'src/styles.scss',
      stylesContent: '/* app */\n',
    });
    await initCommand({ cwd: tmp, yes: true });

    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles).toContain("@use './app/ui/theme/tokens'");
    expect(styles).toContain("@use './app/ui/theme/typography'");
    expect(styles).toContain('.el-text-h1');
    expect(styles).toContain('/* app */');
  });

  it('does not duplicate the tokens @use on a second init', async () => {
    tmp = await makeAngularApp({
      stylesPath: 'src/styles.scss',
      stylesContent: '/* app */\n',
    });
    await initCommand({ cwd: tmp, yes: true });
    await initCommand({ cwd: tmp, yes: true });

    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles.match(/theme\/tokens/g)?.length).toBe(1);
  });

  it('does not throw when no stylesheet exists', async () => {
    tmp = await makeAngularApp();
    await expect(initCommand({ cwd: tmp, yes: true })).resolves.toMatchObject({
      componentsDir: 'src/app/ui',
      themeInstalled: true,
    });
  });

  it('returns a structured result with quiet: true and writes no stdout', async () => {
    tmp = await makeAngularApp();
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const result = await initCommand({ cwd: tmp, yes: true, quiet: true });

    expect(result).toEqual({
      componentsDir: 'src/app/ui',
      createdConfig: true,
      themeInstalled: true,
      stylesPath: undefined,
      stylesPatched: false,
      font: { kind: 'inter' },
    });
    expect(existsSync(join(tmp, 'src/app/ui/theme/tokens.scss'))).toBe(true);
    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();

    log.mockRestore();
    warn.mockRestore();
  });

  it('skips theme quietly and still returns InitResult', async () => {
    tmp = await makeAngularApp();
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const result = await initCommand({ cwd: tmp, yes: true, skipTheme: true, quiet: true });

    expect(result.createdConfig).toBe(true);
    expect(result.themeInstalled).toBe(false);
    expect(result.stylesPatched).toBe(false);
    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();

    log.mockRestore();
    warn.mockRestore();
  });
});

describe('addCommand theme warning', () => {
  let tmp: string;

  afterEach(async () => {
    if (tmp) {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it('warns when adding a widget before theme is installed', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, skipTheme: true });

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    addCommand({ cwd: tmp, name: 'button' });
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/theme/i));
    warn.mockRestore();
  });
});

describe('initCommand font', () => {
  let tmp: string;

  afterEach(async () => {
    if (tmp) {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  const quietInit = (options: Partial<Parameters<typeof initCommand>[0]>) =>
    initCommand({ cwd: tmp, yes: true, quiet: true, ...options });

  it('self-hosts Inter by default: the file, its licence and the @use', async () => {
    tmp = await makeAngularApp({ stylesPath: 'src/styles.scss' });
    const result = await quietInit({});

    expect(result.font).toEqual({ kind: 'inter' });
    const fontDir = join(tmp, 'src/app/ui/font-inter');
    expect(readdirSync(fontDir).sort()).toEqual([
      'OFL.txt',
      'inter-latin-wght-normal.woff2',
      'inter.scss',
    ]);
    expect(readFileSync(join(fontDir, 'OFL.txt'), 'utf8')).toContain('SIL Open Font License');
    const fontScss = readFileSync(join(fontDir, 'inter.scss'), 'utf8');
    expect(fontScss).toContain("url('./inter-latin-wght-normal.woff2')");
    expect(fontScss).toContain("font-family: 'Inter Fallback'");
    expect(fontScss).toContain('size-adjust');
    expect(fontScss).not.toMatch(/https?:\/\//);

    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles).toContain("@use './app/ui/theme/tokens';\n@use './app/ui/theme/typography';\n@use './app/ui/font-inter/inter';");
    expect(styles).not.toContain('--el-font-sans');
  });

  it('keeps the theme free of font files', async () => {
    tmp = await makeAngularApp();
    await quietInit({});
    const themeFiles = readdirSync(join(tmp, 'src/app/ui/theme'));
    expect(themeFiles.some((file) => file.endsWith('.woff2'))).toBe(false);
  });

  it('sets the system font stack and copies no font file', async () => {
    tmp = await makeAngularApp({ stylesPath: 'src/styles.scss' });
    const result = await quietInit({ font: 'system' });

    expect(result.font).toEqual({ kind: 'system' });
    expect(existsSync(join(tmp, 'src/app/ui/font-inter'))).toBe(false);
    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles).toContain('--el-font-sans: ui-sans-serif, system-ui');
    expect(styles).not.toContain('font-inter');
  });

  it('sets the token to the family name given for "my own font"', async () => {
    tmp = await makeAngularApp({ stylesPath: 'src/styles.scss' });
    const result = await quietInit({ font: 'custom', fontFamily: 'Source Serif 4' });

    expect(result.font).toEqual({ kind: 'custom', family: 'Source Serif 4' });
    expect(existsSync(join(tmp, 'src/app/ui/font-inter'))).toBe(false);
    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles).toContain("--el-font-sans: 'Source Serif 4', ui-sans-serif, system-ui, sans-serif;");
  });

  it('treats --font-family alone as "my own font" and strips CSS-breaking characters', async () => {
    tmp = await makeAngularApp({ stylesPath: 'src/styles.scss' });
    const result = await quietInit({ fontFamily: "Acme'; } body { color: red" });

    expect(result.font).toEqual({ kind: 'custom', family: 'Acme body color: red' });
    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles).toContain("--el-font-sans: 'Acme body color: red',");
    expect(styles).not.toContain('} body {');
  });

  it('rejects "my own font" without a name in a non-interactive run', async () => {
    tmp = await makeAngularApp();
    await expect(quietInit({ font: 'custom', fontFamily: ' ; ' })).rejects.toThrow(/font family name/);
  });

  it('does not add the font twice on a second init', async () => {
    tmp = await makeAngularApp({ stylesPath: 'src/styles.scss' });
    await quietInit({});
    await quietInit({});
    const styles = readFileSync(join(tmp, 'src/styles.scss'), 'utf8');
    expect(styles.match(/font-inter\/inter/g)?.length).toBe(1);
  });

  it('prints only the font line when the stylesheet already uses the tokens', async () => {
    tmp = await makeAngularApp({
      stylesPath: 'src/styles.scss',
      stylesContent: "@use './app/ui/theme/tokens';\n",
    });
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await initCommand({ cwd: tmp, yes: true });
    const output = log.mock.calls.map((call) => call.join(' ')).join('\n');
    log.mockRestore();

    expect(output).toContain("@use './app/ui/font-inter/inter';");
    expect(readFileSync(join(tmp, 'src/styles.scss'), 'utf8')).not.toContain('font-inter');
  });
});

describe('parseInitArgv font flags', () => {
  it('reads --font and --font-family', () => {
    expect(parseInitArgv(['--font', 'custom', '--font-family', 'IBM Plex Sans'])).toMatchObject({
      font: 'custom',
      fontFamily: 'IBM Plex Sans',
    });
    expect(parseInitArgv(['--font', 'system']).font).toBe('system');
    expect(parseInitArgv([]).font).toBeUndefined();
  });

  it('rejects an unknown --font', () => {
    expect(() => parseInitArgv(['--font', 'roboto'])).toThrow(/inter, system or custom/);
  });
});
