import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElCodeBlock } from '../code-block/code-block';
import { elIconDatabase, elIconFileText, elIconSearch } from '../icon/icons';
import { provideElMotion } from '../motion/motion';
import { ElTrace } from './trace';
import { ElTraceStep, ElTraceStepDetail } from './trace-step';

const imports = [ElTrace, ElTraceStep, ElTraceStepDetail, ElCodeBlock, ElButton];
const icons = { search: elIconSearch, file: elIconFileText, db: elIconDatabase };
const query = `SELECT id, amount, created_at
FROM charges
WHERE order_id = 4821;`;

const steps = `
  <el-trace-step label="Read ticket #4821" description="Maya Lindqvist: charged twice for INV-2041" [icon]="icons.file" [duration]="420" />
  <el-trace-step label="Search charges for order 4821" [icon]="icons.db" [duration]="1400">
    <ng-template elTraceStepDetail>
      <el-code-block language="sql" [code]="query" />
    </ng-template>
  </el-trace-step>
  <el-trace-step label="Check the refund policy" [icon]="icons.search" status="running" />
  <el-trace-step label="Refund the second charge" status="pending" />
`;

const meta: Meta<ElTrace> = {
  title: 'Components/Trace',
  component: ElTrace,
  render: () => ({
    props: { icons, query },
    moduleMetadata: { imports },
    template: `<el-trace ariaLabel="Agent steps" style="max-width: 36rem">${steps}</el-trace>`,
  }),
};

export default meta;
type Story = StoryObj<ElTrace>;

const toggle = (root: HTMLElement, index = 0) =>
  root.querySelectorAll<HTMLButtonElement>('.el-trace-step__toggle')[index];

/** Done, running and pending steps. A step with detail opens with Enter or Space. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    const button = toggle(canvasElement);
    await expect(button).toHaveAccessibleName(/Search charges for order 4821.*Done/);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelector('el-code-block')).not.toBeNull();
    await expect(button).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(canvasElement.querySelector('el-code-block')).toBeNull();
    await expect(
      canvasElement.querySelector('.el-trace-step--running el-shiny-text'),
    ).toHaveTextContent('Check the refund policy');
    await expect(canvasElement.querySelector('.el-trace-step__duration')).toHaveTextContent(
      '420 ms',
    );
  },
};

/** Folded behind a summary line; the steps are not rendered until it opens. */
export const Collapsed: Story = {
  render: () => ({
    props: { icons, query },
    moduleMetadata: { imports },
    template: `<el-trace summary="Ran 4 steps in 14 s" [collapsed]="true" style="max-width: 36rem">${steps}</el-trace>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const summary = canvas.getByRole('button', { name: 'Ran 4 steps in 14 s' });
    await expect(summary).toHaveAttribute('aria-expanded', 'false');
    await expect(canvasElement.querySelectorAll('el-trace-step')).toHaveLength(0);
    await userEvent.click(summary);
    await expect(summary).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelectorAll('el-trace-step')).toHaveLength(4);
  },
};

/** A summary step opens into its own steps: an `el-trace` inside the detail. */
export const Nested: Story = {
  render: () => ({
    props: { icons },
    moduleMetadata: { imports },
    template: `
      <el-trace ariaLabel="Agent steps" style="max-width: 36rem">
        <el-trace-step label="Read ticket #4821" [duration]="420" />
        <el-trace-step label="Looked through 3 sources" [icon]="icons.search" [duration]="5200" [open]="true">
          <ng-template elTraceStepDetail>
            <el-trace ariaLabel="Sources">
              <el-trace-step label="Billing history" [duration]="1800" />
              <el-trace-step label="Refund policy, section 4" [duration]="2100" />
              <el-trace-step label="Card network rules" status="error" description="The page timed out after 10 s" />
            </el-trace>
          </ng-template>
        </el-trace-step>
        <el-trace-step label="Write the reply" status="running" />
      </el-trace>
    `,
  }),
  play: async ({ canvas, canvasElement }) => {
    const inner = canvas.getByRole('list', { name: 'Sources' });
    await expect(inner.querySelectorAll('[role="listitem"]')).toHaveLength(3);
    await expect(canvasElement.querySelector('.el-trace-step--error .el-trace-step__state')).toHaveTextContent(
      'Failed',
    );
    // One live region for the whole tree.
    await expect(canvasElement.querySelectorAll('[aria-live]')).toHaveLength(1);
  },
};

/** Steps move from running to done; each change is read out once in the polite region. */
export const LiveStatus: Story = {
  name: 'Live status',
  render: () => ({
    props: {
      status: 'running',
      finish(this: { status: string }) {
        this.status = 'done';
      },
    },
    moduleMetadata: { imports },
    template: `
      <div style="display: grid; gap: 1rem; max-width: 36rem">
        <el-button size="sm" (click)="finish()">Finish the search</el-button>
        <el-trace ariaLabel="Agent steps">
          <el-trace-step label="Read ticket #4821" />
          <el-trace-step label="Search charges" [status]="status" />
        </el-trace>
      </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const region = canvasElement.querySelector('[aria-live="polite"]') as HTMLElement;
    await expect(region).toHaveTextContent('');
    await userEvent.click(canvas.getByRole('button', { name: 'Finish the search' }));
    await waitFor(() => expect(region).toHaveTextContent('Search charges: Done'));
  },
};

/** A step can carry a link or a button, for example to open the full log. */
export const WithActions: Story = {
  name: 'With actions',
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-trace ariaLabel="Agent steps" style="max-width: 36rem">
        <el-trace-step label="Ran the test suite" [duration]="48000" status="error" description="3 of 214 tests failed">
          <el-button size="sm" variant="ghost">Open log</el-button>
        </el-trace-step>
        <el-trace-step label="Opened pull request #312">
          <a href="https://example.com/pulls/312">View</a>
        </el-trace-step>
      </el-trace>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open log' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'View' })).toHaveAttribute(
      'href',
      'https://example.com/pulls/312',
    );
    await expect(canvas.getByText('48 s')).toBeVisible();
  },
};

/** Reduced motion: no shimmer on the running step; status stays visible as icon and text. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  play: async ({ canvasElement }) => {
    const shiny = canvasElement.querySelector('.el-trace-step--running el-shiny-text');
    await expect(shiny).toHaveClass('el-shiny-text--still');
    await expect(
      canvasElement.querySelector('.el-trace-step--running .el-trace-step__state'),
    ).toHaveTextContent('Running');
    await expect(
      canvasElement.querySelector('.el-trace-step--running el-loader'),
    ).not.toBeNull();
  },
};

/** Right to left, at 320 px: markers on the right, long labels wrap. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div dir="rtl" style="width: 20rem">
        <el-trace summary="نفّذ 3 خطوات في 9 ث">
          <el-trace-step label="قراءة التذكرة رقم 4821 والتحقق من سجل الفواتير الكامل للعميل" [duration]="900" />
          <el-trace-step label="البحث في المدفوعات" status="running" />
          <el-trace-step label="رد الأموال" status="pending" />
        </el-trace>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-trace') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1);
    const marker = canvasElement.querySelector('.el-trace-step__marker') as HTMLElement;
    const label = canvasElement.querySelector('.el-trace-step__label') as HTMLElement;
    await expect(marker.getBoundingClientRect().left).toBeGreaterThan(
      label.getBoundingClientRect().left,
    );
  },
};
