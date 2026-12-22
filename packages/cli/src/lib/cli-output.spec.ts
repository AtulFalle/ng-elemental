import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents, toAppImportPath } from './add';
import { listCatalog } from './catalog';
import { USAGE } from './cli';
import { formatImport, formatSnippet, OUTPUT_WIDTH, wrapText } from './format';
import { initCommand } from './init';

async function makeAngularApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-cli-output-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  return tmp;
}

function captureLog(): { lines: () => string[]; restore: () => void } {
  const out: string[] = [];
  const log = vi
    .spyOn(console, 'log')
    .mockImplementation((...args: unknown[]) => {
      out.push(...args.map(String).join(' ').split('\n'));
    });
  const warn = vi
    .spyOn(console, 'warn')
    .mockImplementation((...args: unknown[]) => {
      out.push(...args.map(String).join(' ').split('\n'));
    });
  return {
    lines: () => out,
    restore: () => {
      log.mockRestore();
      warn.mockRestore();
    },
  };
}

function tooWide(lines: readonly string[]): string[] {
  return lines.filter((line) => line.length > OUTPUT_WIDTH);
}

describe('wrapText', () => {
  it('wraps at a space and indents the following lines', () => {
    const text = wrapText(
      'Added icon to src/app/ui/icon (needed by checkbox, select)',
      {
        width: 29,
        hangingIndent: '  ',
      },
    );
    expect(text.split('\n')).toEqual([
      'Added icon to src/app/ui/icon',
      '  (needed by checkbox,',
      '  select)',
    ]);
  });
});

describe('formatImport', () => {
  it('keeps a short import on one line', () => {
    expect(formatImport(['ElButton'], './ui/button/button')).toBe(
      "  import { ElButton } from './ui/button/button';",
    );
  });

  it('puts one name per line when the import is wider than 80 columns', () => {
    const text = formatImport(
      ['ElDatepicker', 'ElDateRangePicker', 'ElCalendar', 'ElDateInput'],
      './ui/datepicker/datepicker',
    );
    expect(text.split('\n')).toEqual([
      '  import {',
      '    ElDatepicker,',
      '    ElDateRangePicker,',
      '    ElCalendar,',
      '    ElDateInput,',
      "  } from './ui/datepicker/datepicker';",
    ]);
  });
});

describe('formatSnippet', () => {
  it('gives a wide opening tag one attribute per line and keeps quoted spaces', () => {
    const text = formatSnippet(
      '<el-empty-state icon="folder-open" title="No projects" description="Create a project to get started.">',
    );
    expect(text.split('\n')).toEqual([
      '  <el-empty-state',
      '    icon="folder-open"',
      '    title="No projects"',
      '    description="Create a project to get started."',
      '  >',
    ]);
  });

  it('keeps the content and closing tag after the attributes', () => {
    const text = formatSnippet(
      "<el-shiny-text variant=\"gradient\" [colors]=\"['info', 'success', 'warning']\">Theme anything</el-shiny-text>",
    );
    expect(text.split('\n')).toEqual([
      '  <el-shiny-text',
      '    variant="gradient"',
      "    [colors]=\"['info', 'success', 'warning']\"",
      '  >Theme anything</el-shiny-text>',
    ]);
  });

  it('wraps a wide line of TypeScript at a space', () => {
    const text = formatSnippet(
      "this.sheet.open(EditFilters, { data: { userId: 1 }, title: 'Filters', side: 'bottom' });",
    );
    expect(tooWide(text.split('\n'))).toEqual([]);
    expect(text.replace(/\s+/g, ' ').trim()).toBe(
      "this.sheet.open(EditFilters, { data: { userId: 1 }, title: 'Filters', side: 'bottom' });",
    );
  });

  it('leaves short lines alone', () => {
    expect(formatSnippet('<el-badge>3</el-badge>')).toBe(
      '  <el-badge>3</el-badge>',
    );
  });
});

describe('80-column output', () => {
  let tmp: string | undefined;

  afterEach(async () => {
    if (tmp) {
      await rm(tmp, { recursive: true, force: true });
      tmp = undefined;
    }
  });

  it('fits the import line and example of every catalog entry', () => {
    const wide = listCatalog({}).flatMap((entry) =>
      tooWide([
        ...formatImport(
          entry.classNames,
          toAppImportPath('src/app/ui', entry.name),
        ).split('\n'),
        ...formatSnippet(entry.usage).split('\n'),
      ]).map((line) => `${entry.name}: ${line}`),
    );
    expect(wide).toEqual([]);
  });

  it('fits the help text', () => {
    expect(tooWide(USAGE.split('\n'))).toEqual([]);
  });

  it('prints the import line and an example after add, within 80 columns', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, skipTheme: true, quiet: true });
    const output = captureLog();
    try {
      addComponents({ cwd: tmp, names: ['filter-bar'] });
    } finally {
      output.restore();
    }
    const lines = output.lines();
    expect(lines).toContain('Added filter-bar to src/app/ui/filter-bar');
    expect(lines).toContain(
      'Import it in a component (the path is relative to src/app):',
    );
    expect(
      lines.some((line) => line.includes("from './ui/filter-bar/filter-bar';")),
    ).toBe(true);
    expect(
      lines.some(
        (line) =>
          line.startsWith('Add ElFilterBar') && line.includes('imports'),
      ),
    ).toBe(true);
    expect(lines.some((line) => line.trim() === '<el-filter-bar')).toBe(true);
    expect(tooWide(lines)).toEqual([]);
  });

  it('fits the output of adding several components at once', async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, quiet: true });
    const output = captureLog();
    try {
      addComponents({
        cwd: tmp,
        names: ['checkbox', 'select', 'datepicker', 'click-spark'],
      });
    } finally {
      output.restore();
    }
    expect(
      output.lines().some((line) => line.startsWith('Added icon to')),
    ).toBe(true);
    expect(tooWide(output.lines())).toEqual([]);
  });
});

describe('init without a stylesheet', () => {
  let tmp: string | undefined;

  afterEach(async () => {
    if (tmp) {
      await rm(tmp, { recursive: true, force: true });
      tmp = undefined;
    }
  });

  it('says where it looked', async () => {
    tmp = await makeAngularApp();
    await writeFile(
      join(tmp, 'angular.json'),
      JSON.stringify({
        projects: {
          app: {
            architect: { build: { options: { styles: ['src/global.scss'] } } },
          },
        },
      }),
    );
    const output = captureLog();
    try {
      await initCommand({ cwd: tmp, yes: true });
    } finally {
      output.restore();
    }
    const lines = output.lines();
    expect(lines).toContain('No global stylesheet found. Looked for:');
    expect(lines).toContain('  - src/styles.scss: not found');
    expect(lines).toContain('  - src/styles.css: not found');
    expect(lines).toContain(
      '  - angular.json: "styles" lists src/global.scss, which does not exist',
    );
    expect(lines).toContain('  - project.json: not found');
    expect(lines.some((line) => line.includes('--styles <file>'))).toBe(true);
    expect(
      lines.some((line) => line.includes("@use './app/ui/theme/tokens';")),
    ).toBe(true);
    expect(tooWide(lines)).toEqual([]);
  });

  it('names the file passed with --styles when it does not exist', async () => {
    tmp = await makeAngularApp();
    const output = captureLog();
    try {
      await initCommand({ cwd: tmp, yes: true, styles: 'src/app.scss' });
    } finally {
      output.restore();
    }
    expect(output.lines()).toContain('  - src/app.scss: not found');
  });
});
