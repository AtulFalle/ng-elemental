import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ElSidebarShellBlock } from './sidebar-shell';

@Component({ template: '' })
class EmptyPage {}

const meta: Meta<ElSidebarShellBlock> = {
  title: 'Blocks/Sidebar Shell',
  component: ElSidebarShellBlock,
  decorators: [
    applicationConfig({
      providers: [provideRouter([{ path: '**', component: EmptyPage }])],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElSidebarShellBlock>;

const page = (width: string, attrs = '') => ({
  render: () => ({
    template: `
      <div data-box style="width: ${width}; height: 36rem; --el-shell-height: 36rem">
        <el-sidebar-shell-block ${attrs}>
          <div style="padding: 1.5rem">Page content</div>
        </el-sidebar-shell-block>
      </div>`,
    moduleMetadata: { imports: [ElSidebarShellBlock] },
  }),
});

/** The menu, the page title and your page; the current page is marked. */
export const Default: Story = {
  ...page('64rem', 'pageTitle="Invoices"'),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main menu' });
    await expect(nav).toBeVisible();
    await expect(canvas.getByText('Invoices', { selector: 'p' })).toBeVisible();
    await expect(canvas.getByRole('main')).toHaveTextContent('Page content');
    await userEvent.click(canvas.getByRole('link', { name: /Invoices/ }));
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: /Invoices/ })).toHaveAttribute('aria-current', 'page'),
    );
    await expect(canvas.getByRole('link', { name: /Priya Raman/ })).toBeVisible();
  },
};

/** The trigger closes the menu to icons and opens it again. */
export const Collapse: Story = {
  ...page('64rem'),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: 'Sidebar' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() =>
      expect(canvasElement.querySelector('el-sidebar')?.getBoundingClientRect().width).toBe(56),
    );
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};

/** In a block narrower than 768 px the menu is a sheet, closed until the trigger opens it. */
export const Narrow: Story = {
  ...page('20rem'),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: 'Sidebar' });
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() =>
      expect(canvasElement.querySelector('el-sidebar')).toHaveClass('el-sidebar--mobile'),
    );
    const box = canvasElement.querySelector<HTMLElement>('[data-box]');
    await expect(box?.scrollWidth).toBeLessThanOrEqual(box?.clientWidth ?? 0);
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  },
};

/** Keyboard only: the app name, then every link of the menu, then the trigger. */
export const Keyboard: Story = {
  ...page('64rem'),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Northfield/ })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Overview/ })).toHaveFocus();
  },
};
