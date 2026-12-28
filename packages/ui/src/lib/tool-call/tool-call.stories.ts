import { signal } from '@angular/core';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElCodeBlock } from '../code-block/code-block';
import { provideElMotion } from '../motion/motion';
import {
  ElToolCall,
  ElToolCallInput,
  ElToolCallOutput,
  type ElToolCallState,
} from './tool-call';

const imports = [ElToolCall, ElToolCallInput, ElToolCallOutput, ElCodeBlock];
const input = `{
  "query": "SELECT id, amount FROM charges WHERE order_id = 4821"
}`;
const output = `[
  { "id": "ch_7731a", "amount": 4900 },
  { "id": "ch_7731b", "amount": 4900 }
]`;

const card = (state: string, extra = '') => `
  <el-tool-call name="run_sql" state="${state}" [duration]="1400" ${extra} style="max-width: 36rem">
    <el-code-block elToolCallInput language="json" [code]="input" />
    <el-code-block elToolCallOutput language="json" [code]="output" />
  </el-tool-call>`;

const meta: Meta<ElToolCall> = {
  title: 'Components/Tool Call',
  component: ElToolCall,
  render: () => ({
    props: { input, output },
    moduleMetadata: { imports },
    template: card('done'),
  }),
};

export default meta;
type Story = StoryObj<ElToolCall>;

const header = (root: HTMLElement) =>
  root.querySelector('.el-tool-call__header') as HTMLButtonElement;

/** Done: folded to its header with the name, state badge and duration. */
export const Done: Story = {
  play: async ({ canvasElement }) => {
    const button = header(canvasElement);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveTextContent('run_sql');
    await expect(button).toHaveTextContent('Done');
    await expect(button).toHaveTextContent('1.4 s');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelectorAll('el-code-block')[1]).toBeVisible();
  },
};

/** Waiting for approval: Approve and Deny are named after the tool and reachable with Tab. */
export const AwaitingApproval: Story = {
  name: 'Awaiting approval',
  render: () => {
    const state = signal<ElToolCallState>('awaiting-approval');
    return {
      props: {
        input,
        output: '',
        state,
        approve: () => state.set('running'),
        deny: () => state.set('denied'),
      },
      moduleMetadata: { imports },
      template: `
        <el-tool-call name="refund_charge" [state]="state()" reason (approve)="approve()" (deny)="deny()" style="max-width: 36rem">
          <el-code-block elToolCallInput language="json" code='{ "charge": "ch_7731b", "amount": 4900 }' />
        </el-tool-call>`,
    };
  },
  play: async ({ canvas, canvasElement }) => {
    const approve = canvas.getByRole('button', { name: 'Approve refund_charge' });
    await expect(canvas.getByRole('button', { name: 'Deny refund_charge' })).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: 'Reason (optional)' })).toBeVisible();
    canvas.getByRole('textbox', { name: 'Reason (optional)' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Deny refund_charge' })).toHaveFocus();
    await userEvent.tab();
    await expect(approve).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(header(canvasElement)).toHaveFocus());
    await expect(canvas.queryByRole('button', { name: 'Approve refund_charge' })).toBeNull();
    await expect(header(canvasElement)).toHaveTextContent('Running');
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-tool-call__live')).toHaveTextContent(
        'refund_charge: Running',
      ),
    );
  },
};

/** Running: a small loader in place of the tool icon, open to show the input. */
export const Running: Story = {
  render: () => ({
    props: { input, output: '' },
    moduleMetadata: { imports },
    template: `<el-tool-call name="search_orders" state="running" style="max-width: 36rem">
      <el-code-block elToolCallInput language="json" code='{ "customer": "Maya Lindqvist" }' />
    </el-tool-call>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('el-loader')).not.toBeNull();
    await expect(header(canvasElement)).toHaveAttribute('aria-expanded', 'true');
    // No output yet: the empty section is hidden.
    const out = canvasElement.querySelector('.el-tool-call__section--output') as HTMLElement;
    await expect(getComputedStyle(out).display).toBe('none');
  },
};

/** Failed: the output section is titled Error. */
export const Failed: Story = {
  render: () => ({
    props: { input },
    moduleMetadata: { imports },
    template: `<el-tool-call name="run_sql" state="error" [duration]="10000" style="max-width: 36rem">
      <el-code-block elToolCallInput language="json" [code]="input" />
      <p elToolCallOutput>Timed out after 10 s: the billing database did not answer.</p>
    </el-tool-call>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveTextContent('Failed');
    await expect(canvasElement.querySelector('.el-tool-call__section--output')).toHaveTextContent('Error');
  },
};

/** Denied by the reader. */
export const Denied: Story = {
  render: () => ({
    props: { input, output },
    moduleMetadata: { imports },
    template: card('denied'),
  }),
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveTextContent('Denied');
    await expect(canvasElement.querySelector('.el-tool-call__approval')).toBeNull();
  },
};

/** Reduced motion: the chevron turns without a transition. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  play: async ({ canvasElement }) => {
    const chevron = canvasElement.querySelector('.el-tool-call__chevron') as HTMLElement;
    await expect(getComputedStyle(chevron).transitionDuration).toMatch(/^0s/);
  },
};

/** Right to left at 320 px: long names wrap, the page does not scroll sideways. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    props: { input },
    moduleMetadata: { imports },
    template: `<div dir="rtl" style="width: 20rem">
      <el-tool-call name="refund_charge_and_notify_customer_by_email" state="awaiting-approval">
        <el-code-block elToolCallInput language="json" [code]="input" />
      </el-tool-call>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-tool-call') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1);
  },
};
