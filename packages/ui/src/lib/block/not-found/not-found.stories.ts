import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, spyOn, userEvent } from 'storybook/test';
import { ElNotFoundBlock } from './not-found';

const meta: Meta<ElNotFoundBlock> = {
  title: 'Blocks/Not Found',
  component: ElNotFoundBlock,
  decorators: [
    applicationConfig({ providers: [provideRouter([])] }),
  ],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    heading: { control: 'text' },
    message: { control: 'text' },
    path: { control: 'text' },
    homeLink: { control: 'text' },
    homeLabel: { control: 'text' },
  },
  args: {
    heading: "We can't find that page",
    path: '',
    homeLink: '/',
    homeLabel: 'Go to the dashboard',
  },
};

export default meta;
type Story = StoryObj<ElNotFoundBlock>;

const columns = (el: Element): number =>
  getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;

/** The heading, the two ways out and three pages the reader may have meant. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', {
      level: 1,
      name: "We can't find that page",
    });
    const section = heading.closest('section');
    await expect(section).toHaveAttribute('aria-labelledby', heading.id);
    await expect(
      canvas.getByRole('link', { name: 'Go to the dashboard' }),
    ).toHaveAttribute('href', expect.stringMatching(/\/$/));
    const nav = canvas.getByRole('navigation', { name: 'Pages you may want' });
    await expect(nav.querySelectorAll('a')).toHaveLength(3);
    await expect(
      canvas.getByRole('link', { name: /Invoices/ }),
    ).toHaveAttribute('href', expect.stringMatching(/\/invoices$/));
    await expect(canvas.queryByText('Address')).toBeNull();
  },
};

/** Pass the address that was asked for, so the reader can spot a typo. */
export const WithAddress: Story = {
  name: 'With the address',
  args: { path: '/invoices/INV-2041/edit' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('/invoices/INV-2041/edit').tagName).toBe(
      'CODE',
    );
  },
};

/** Keyboard order: the main link, Go back, then the pages. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole('link', { name: 'Go to the dashboard' }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Go back' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Invoices/ })).toHaveFocus();
  },
};

/** Go back returns to the previous page when there is one. */
export const GoBack: Story = {
  name: 'Go back',
  play: async ({ canvas }) => {
    history.pushState(null, '', location.href);
    const back = spyOn(history, 'back').mockImplementation(() => undefined);
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Go back' }));
      await expect(back).toHaveBeenCalledTimes(1);
    } finally {
      back.mockRestore();
    }
  },
};

/** Without links the block is the message and the two buttons. */
export const WithoutLinks: Story = {
  name: 'Without links',
  args: { links: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull();
  },
};

/** The layout follows the block's width: one column at 20rem, three at 48rem. */
export const Widths: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 2rem; padding: 1rem">
        <div data-width="narrow" style="width: 20rem; border: 1px dashed var(--el-color-outline-variant)">
          <el-not-found-block />
        </div>
        <div data-width="wide" style="width: 48rem; border: 1px dashed var(--el-color-outline-variant)">
          <el-not-found-block />
        </div>
      </div>
    `,
    moduleMetadata: { imports: [ElNotFoundBlock] },
  }),
  play: async ({ canvasElement }) => {
    const narrow = canvasElement.querySelector(
      '[data-width="narrow"] .el-not-found-block__links',
    ) as HTMLElement;
    const wide = canvasElement.querySelector(
      '[data-width="wide"] .el-not-found-block__links',
    ) as HTMLElement;
    await expect(columns(narrow)).toBe(1);
    await expect(columns(wide)).toBe(3);
    const box = canvasElement.querySelector('[data-width="narrow"]') as HTMLElement;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};

/** Right to left: the text starts on the right and the link arrows point left. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => ({
    props: args,
    template: `<div dir="rtl"><el-not-found-block /></div>`,
    moduleMetadata: { imports: [ElNotFoundBlock] },
  }),
  play: async ({ canvasElement }) => {
    const heading = canvasElement.querySelector('h1') as HTMLElement;
    await expect(getComputedStyle(heading).direction).toBe('rtl');
    const icon = canvasElement.querySelector(
      '.el-not-found-block__link-icon',
    ) as HTMLElement;
    await expect(getComputedStyle(icon).transform).not.toBe('none');
  },
};

/** Another font: the text wraps instead of overflowing. */
export const SerifFont: Story = {
  name: 'Serif font',
  render: (args) => ({
    props: args,
    template: `
      <div data-font style="--el-font-sans: Georgia, 'Times New Roman', serif; --el-font-heading: Georgia, serif; width: 20rem">
        <el-not-found-block path="/settings/billing/invoices/2024" />
      </div>`,
    moduleMetadata: { imports: [ElNotFoundBlock] },
  }),
  play: async ({ canvasElement }) => {
    const heading = canvasElement.querySelector('h1') as HTMLElement;
    await expect(getComputedStyle(heading).fontFamily).toContain('Georgia');
    const box = canvasElement.querySelector('[data-font]') as HTMLElement;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};
