import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ElTopNavShellBlock } from './top-nav-shell';

@Component({ template: '' })
class EmptyPage {}

const meta: Meta<ElTopNavShellBlock> = {
  title: 'Blocks/Top Nav Shell',
  component: ElTopNavShellBlock,
  decorators: [
    applicationConfig({
      providers: [provideRouter([{ path: '**', component: EmptyPage }])],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElTopNavShellBlock>;

const page = (width: string) => ({
  render: () => ({
    template: `
      <div data-box style="width: ${width}">
        <el-top-nav-shell-block>
          <div style="padding: 1.5rem">Page content</div>
        </el-top-nav-shell-block>
      </div>`,
    moduleMetadata: { imports: [ElTopNavShellBlock] },
  }),
});

/** Links across the bar; the current page is marked, and Menu is hidden. */
export const Default: Story = {
  ...page('64rem'),
  play: async ({ canvas }) => {
    const reports = canvas.getByRole('link', { name: 'Reports' });
    await expect(reports).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await userEvent.click(reports);
    await waitFor(() => expect(reports).toHaveAttribute('aria-current', 'page'));
    await expect(canvas.getByRole('link', { name: 'Priya Raman, account' })).toBeVisible();
    await expect(canvas.getByRole('main')).toHaveTextContent('Page content');
  },
};

/**
 * On a narrow block the links move behind Menu. It opens a list under the bar,
 * a link closes it, and Escape closes it and returns focus to Menu.
 */
export const Narrow: Story = {
  ...page('20rem'),
  play: async ({ canvas, canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('[data-box]');
    await expect(box?.scrollWidth).toBeLessThanOrEqual(box?.clientWidth ?? 0);
    await expect(canvas.queryByRole('link', { name: 'Reports' })).toBeNull();
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(menu);
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const sheet = canvasElement.querySelector(`#${menu.getAttribute('aria-controls')}`);
    await expect(sheet).not.toBeNull();
    await userEvent.click(canvas.getAllByRole('link', { name: 'Customers' }).at(-1) as HTMLElement);
    await expect(menu).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(menu);
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toHaveFocus();
  },
};

/** Right to left and in another font, nothing overflows. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    template: `
      <div data-box dir="rtl" style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-top-nav-shell-block />
      </div>
      <div data-box dir="rtl" style="width: 60rem">
        <el-top-nav-shell-block />
      </div>`,
    moduleMetadata: { imports: [ElTopNavShellBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
