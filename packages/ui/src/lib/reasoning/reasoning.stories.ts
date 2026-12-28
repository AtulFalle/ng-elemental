import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { signal } from '@angular/core';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElMarkdown } from '../markdown/markdown';
import { provideElMotion } from '../motion/motion';
import { ElReasoning } from './reasoning';

const imports = [ElReasoning, ElMarkdown, ElButton];
const thoughts = `The customer says **INV-2041** was charged twice on 3 December.

- Both charges are €49.00 with reference 7731
- The second came 4 seconds after a gateway timeout, so it is a retry

Policy: duplicate charges are refunded in full without approval.`;

const meta: Meta<ElReasoning> = {
  title: 'Components/Reasoning',
  component: ElReasoning,
  render: (args) => ({
    props: { ...args, thoughts },
    moduleMetadata: { imports },
    template: `<div style="max-width: 36rem">
      <el-reasoning [streaming]="streaming" [duration]="duration"><el-markdown [source]="thoughts" /></el-reasoning>
    </div>`,
  }),
  args: { streaming: false, duration: 12 },
};

export default meta;
type Story = StoryObj<ElReasoning>;

const trigger = (root: HTMLElement) => root.querySelector('button') as HTMLButtonElement;

/** Done: folded to "Thought for 12 s". Enter opens it again. */
export const Done: Story = {
  play: async ({ canvasElement }) => {
    const button = trigger(canvasElement);
    await expect(button).toHaveAccessibleName('Thought for 12 s');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelector('el-markdown')).toBeVisible();
  },
};

/** Streaming: open, with a shimmering "Thinking" title. */
export const Streaming: Story = {
  args: { streaming: true },
  play: async ({ canvasElement }) => {
    const button = trigger(canvasElement);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelector('el-shiny-text')).toHaveTextContent('Thinking');
    await expect(canvasElement.querySelector('.el-reasoning__content')).toHaveAttribute(
      'aria-busy',
      'true',
    );
  },
};

/** The reasoning streams in, then folds by itself when the answer starts. */
export const FoldsWhenDone: Story = {
  name: 'Folds when done',
  render: () => ({
    props: (() => {
      const streaming = signal(false);
      const text = signal('');
      return {
        streaming,
        text,
        start() {
          text.set('');
          streaming.set(true);
          let end = 0;
          const timer = setInterval(() => {
            end += 6;
            text.set(thoughts.slice(0, end));
            if (end >= thoughts.length) {
              clearInterval(timer);
              streaming.set(false);
            }
          }, 15);
        },
      };
    })(),
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 1rem; max-width: 36rem">
      <el-button size="sm" (click)="start()">Ask again</el-button>
      <el-reasoning [streaming]="streaming()" [duration]="4"><el-markdown [source]="text()" [streaming]="streaming()" /></el-reasoning>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask again' }));
    const button = trigger(canvasElement.querySelector('el-reasoning') as HTMLElement);
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'true'));
    await waitFor(() => expect(button).toHaveAccessibleName('Thought for 4 s'), { timeout: 5000 });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(canvasElement.querySelector('[aria-live]')).toHaveTextContent('Thought for 4 s');
  },
};

/** Titles are inputs, so apps can translate them. */
export const Translated: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<el-reasoning doneLabel="A réfléchi pendant 8 s"><p>Deux débits identiques de 49 €.</p></el-reasoning>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('A réfléchi pendant 8 s');
  },
};

/** Reduced motion: no shimmer and no height animation. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  args: { streaming: true },
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('el-shiny-text')).toHaveClass('el-shiny-text--still');
    const collapsible = canvasElement.querySelector('el-collapsible-content') as HTMLElement;
    await expect(getComputedStyle(collapsible).transitionDuration).toMatch(/^0s/);
  },
};

/** Right to left at 320 px. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    moduleMetadata: { imports },
    template: `<div dir="rtl" style="width: 20rem"><el-reasoning doneLabel="فكّر لمدة 6 ث" [open]="true"><p>تم خصم المبلغ مرتين، والخصم الثاني إعادة محاولة بعد انتهاء المهلة.</p></el-reasoning></div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-reasoning') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1);
    await expect(trigger(canvasElement)).toHaveAttribute('aria-expanded', 'true');
  },
};
