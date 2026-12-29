import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import type { ElCodeHighlighter } from '../code-block/code-block';
import { ElDiff } from './diff';
import {
  diffLines,
  diffSequences,
  parseUnifiedDiff,
  wordRanges,
} from './diff-utils';

/** Sample code: settings of a fictional service. */
const BEFORE = `export const settings = {
  retries: 3,
  timeout: 5000,
  region: 'eu-west',
  cache: true,
};
`;

const AFTER = `export const settings = {
  retries: 5,
  timeout: 5000,
  region: 'eu-north',
  logging: 'warn',
  cache: true,
};
`;

const PATCH = `diff --git a/src/settings.ts b/src/settings.ts
--- a/src/settings.ts
+++ b/src/settings.ts
@@ -1,4 +1,4 @@
 export const settings = {
-  retries: 3,
+  retries: 5,
   timeout: 5000,
   region: 'eu-west',
@@ -40,3 +40,4 @@
 export function load() {
+  validate();
   return settings;
 }
`;

/** A tiny highlighter for the story: keywords and strings. */
const highlighter: ElCodeHighlighter = (code) =>
  (
    code.match(
      /'[^'\n]*'|\b(?:export|const|true|false|function|return)\b|[^'\n]+?(?=\b(?:export|const|true|false|function|return)\b|'|\n|$)|\n/g,
    ) ?? [code]
  ).map((text) =>
    text.startsWith("'")
      ? { text, kind: 'string' }
      : /^(export|const|true|false|function|return)$/.test(text)
        ? { text, kind: 'keyword' }
        : { text },
  );

const meta: Meta<ElDiff> = {
  title: 'Components/Diff',
  component: ElDiff,
  argTypes: {
    view: { control: 'inline-radio', options: ['unified', 'split'] },
    context: { control: 'number' },
  },
  args: { view: 'unified', context: 3 },
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER },
    template: `<el-diff [before]="before" [after]="after" [view]="view" [context]="context" filename="settings.ts" />`,
  }),
};

export default meta;
type Story = StoryObj<ElDiff>;

export const Unified: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('settings.ts')).toBeVisible();
    await expect(
      canvas.getAllByText('3 lines added, 2 removed', { exact: false }).length,
    ).toBeGreaterThan(0);
    const table = canvas.getByRole('table', { name: /Changes to settings.ts/ });
    await expect(table).toBeVisible();
    // Every changed row says what it is without colour: a sign and a label.
    await expect(canvas.getAllByText('Added')).toHaveLength(3);
    await expect(canvas.getAllByText('Removed')).toHaveLength(2);
    const changed = canvasElement.querySelectorAll('.el-diff__piece--changed');
    await expect(Array.from(changed).map((node) => node.textContent)).toEqual([
      '3',
      '5',
      'west',
      'north',
    ]);
  },
};

export const Split: Story = {
  args: { view: 'split' },
  play: async ({ canvasElement }) => {
    const rows = Array.from(canvasElement.querySelectorAll('tbody tr'));
    const retries = rows.find((row) => row.textContent?.includes('retries: 3'));
    await expect(retries?.textContent).toContain('retries: 5');
    const logging = rows.find((row) => row.textContent?.includes('logging'));
    await expect(
      logging?.querySelectorAll('.el-diff__code--empty'),
    ).toHaveLength(1);
  },
};

export const Patch: Story = {
  render: (args) => ({
    props: { ...args, patch: PATCH },
    template: `<el-diff [patch]="patch" [view]="view" />`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('src/settings.ts')).toBeVisible();
    await expect(canvas.getByText('Lines 5–39 not in the patch')).toBeVisible();
    await expect(
      canvas.getByText('validate();', { exact: false }),
    ).toBeVisible();
    await expect(
      canvas.getAllByText('2 lines added, 1 removed', { exact: false }).length,
    ).toBeGreaterThan(0);
  },
};

const LONG_BEFORE = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`).join(
  '\n',
);
const LONG_AFTER = LONG_BEFORE.replace('line 30', 'line thirty');

export const Folds: Story = {
  render: (args) => ({
    props: { ...args, before: LONG_BEFORE, after: LONG_AFTER },
    template: `<el-diff [before]="before" [after]="after" [view]="view" [context]="context" />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step(
      'Long unchanged runs fold, keeping three lines around the change',
      async () => {
        await expect(
          canvas.getByRole('button', {
            name: 'Show 26 unchanged lines (1–26)',
          }),
        ).toBeVisible();
        await expect(
          canvas.getByRole('button', {
            name: 'Show 27 unchanged lines (34–60)',
          }),
        ).toBeVisible();
        await expect(canvasElement.querySelectorAll('tbody tr')).toHaveLength(
          10,
        );
      },
    );
    await step('A fold opens on click', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /Show 26/ }));
      await expect(canvasElement.querySelectorAll('tbody tr')).toHaveLength(35);
      await expect(
        canvas.getByRole('group', { name: 'Changes' }),
      ).toHaveFocus();
    });
  },
};

const HUGE_BEFORE = Array.from(
  { length: 10000 },
  (_, i) => `row ${i + 1}`,
).join('\n');
const HUGE_AFTER = HUGE_BEFORE.replace('row 5000\n', 'row 5000 changed\n');

export const TenThousandLines: Story = {
  name: '10,000 lines',
  render: () => ({
    props: { before: HUGE_BEFORE, after: HUGE_AFTER },
    template: `<el-diff [before]="before" [after]="after" filename="rows.txt" />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('button', { name: /Show 4996 unchanged lines/ }),
    ).toBeVisible();
    // Folded lines are not rendered: 3 + 2 + 3 lines and two folds.
    await expect(canvasElement.querySelectorAll('tbody tr').length).toBe(10);
  },
};

export const Highlighted: Story = {
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER, highlighter },
    template: `<el-diff [before]="before" [after]="after" [view]="view" [highlighter]="highlighter" language="ts" filename="settings.ts" />`,
  }),
  play: async ({ canvasElement }) => {
    const strings = Array.from(
      canvasElement.querySelectorAll('.el-diff__piece--string'),
    ).map((node) => node.textContent);
    await expect(strings).toContain("'warn'");
    // Word changes cut through tokens: "north" is both a string and changed.
    const north = Array.from(
      canvasElement.querySelectorAll('.el-diff__piece--changed'),
    ).find((node) => node.textContent === 'north');
    await expect(north?.classList.contains('el-diff__piece--string')).toBe(
      true,
    );
  },
};

export const NoChanges: Story = {
  render: () => ({
    props: { text: BEFORE },
    template: `<el-diff [before]="text" [after]="text" />`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No changes.')).toBeVisible();
  },
};

export const Helpers: Story = {
  name: 'Diff helpers',
  render: () => ({
    template: `<p>diffSequences, diffLines, wordRanges and parseUnifiedDiff.</p>`,
  }),
  play: async () => {
    const edits = diffSequences('ABCABBA'.split(''), 'CBABAC'.split(''));
    await expect(edits.filter((edit) => edit.op !== 'equal')).toHaveLength(5);
    const rebuilt = edits
      .filter((edit) => edit.op !== 'delete')
      .map((edit) => edit.item)
      .join('');
    await expect(rebuilt).toBe('CBABAC');
    await expect(
      diffLines('a\nb\n', 'a\nc\n').map((line) => line.type),
    ).toEqual(['context', 'delete', 'insert']);
    await expect(wordRanges('const a = 1;', 'const a = 2;')).toEqual({
      before: [{ start: 10, end: 11 }],
      after: [{ start: 10, end: 11 }],
    });
    // Unrelated lines get no word marks.
    await expect(wordRanges('alpha beta', 'gamma delta')).toEqual({
      before: [],
      after: [],
    });
    const patch = parseUnifiedDiff(PATCH);
    await expect(patch.oldName).toBe('src/settings.ts');
    await expect(patch.entries[0].type).toBe('context');
    // Very different inputs above the edit cap fall back to all removed, all added.
    const capped = diffSequences(['a', 'b', 'c'], ['x', 'y', 'z'], 1);
    await expect(capped.map((edit) => edit.op)).toEqual([
      'delete',
      'delete',
      'delete',
      'insert',
      'insert',
      'insert',
    ]);
  },
};
