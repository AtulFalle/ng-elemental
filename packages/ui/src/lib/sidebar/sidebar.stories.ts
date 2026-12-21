import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElBadge } from '../badge/badge';
import {
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarLeading,
  ElSidebarSection,
  ElSidebarTrigger,
} from './sidebar';

const imports = [
  ElBadge,
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarLeading,
  ElSidebarSection,
  ElSidebarTrigger,
];

const LOGO = `<span elSidebarLeading aria-hidden="true" style="display:grid;place-items:center;width:2rem;height:2rem;border-radius:var(--el-radius-sm);background:var(--el-color-primary);color:var(--el-color-on-primary);font-weight:600">N</span>`;

const ITEMS = `
  <button elSidebarHeader elSidebarItem sublabel="Team plan">Northwind ${LOGO}</button>
  <el-sidebar-group label="Billing">
    <span elSidebarGroupAction>4</span>
    <a elSidebarItem href="#invoices" icon="file-invoice" active>Invoices <el-badge elSidebarBadge content="12" size="sm" color="neutral" /></a>
    <a elSidebarItem href="#customers" icon="users">Customers</a>
    <a elSidebarItem href="#payouts">Payouts</a>
    <el-sidebar-section label="Reports" icon="chart-line">
      <a elSidebarItem href="#revenue">Revenue</a>
      <a elSidebarItem href="#tax">Tax by country</a>
    </el-sidebar-section>
  </el-sidebar-group>
  <el-sidebar-group label="Workspace" collapsible>
    <a elSidebarItem href="#members" icon="user">Members</a>
    <a elSidebarItem href="#settings" icon="gear">Settings</a>
  </el-sidebar-group>
  <button elSidebarFooter elSidebarItem sublabel="atul@northwind.example"><span elSidebarLeading aria-hidden="true">AF</span> Atul Falle</button>`;

const page = (layout: string, sidebar: string) => `
<el-sidebar-layout ${layout} style="--el-sidebar-height: 34rem">
  <el-sidebar ${sidebar}>${ITEMS}</el-sidebar>
  <main style="padding: 1rem">
    <el-sidebar-trigger />
    <h1 style="margin: 1rem 0 0; font-size: 1.25rem">Invoices</h1>
    <p>12 invoices are waiting for payment.</p>
  </main>
</el-sidebar-layout>`;

const story = (layout = '', sidebar = ''): Story => ({
  render: () => ({
    moduleMetadata: { imports },
    template: page(`[breakpoint]="0" ${layout}`, sidebar),
  }),
});

const meta: Meta<ElSidebar> = {
  title: 'Components/Sidebar',
  component: ElSidebar,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElSidebar>;

const width = (root: Element) =>
  root.querySelector('el-sidebar')?.getBoundingClientRect().width ?? -1;
const stop = (event: Event) => event.preventDefault();

/** Closes to icons and back, by button and by shortcut. */
export const Default: Story = {
  ...story(),
  play: async ({ canvas, canvasElement, step }) => {
    canvasElement.addEventListener('click', stop);
    const trigger = canvas.getByRole('button', { name: 'Sidebar' });
    const nav = canvas.getByRole('navigation', { name: 'Main menu' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveAttribute('aria-controls', nav.id);
    await expect(
      canvas.getByRole('link', { name: /Invoices/ }),
    ).toHaveAttribute('aria-current', 'page');
    await waitFor(() => expect(width(canvasElement)).toBe(256));

    await step('Button closes it to icons', async () => {
      await userEvent.click(trigger);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await waitFor(() => expect(width(canvasElement)).toBe(56));
      // Names stay for screen readers; Payouts has no icon, so its letter shows.
      await expect(
        canvas.getByRole('link', { name: 'Payouts' }),
      ).toHaveTextContent(/^P\s*Payouts$/);
    });

    await step('Keyboard focus shows the label as a tooltip', async () => {
      canvas.getByRole('link', { name: 'Customers' }).focus();
      await userEvent.tab({ shift: true });
      await userEvent.tab();
      const tip = canvasElement.querySelector('.el-sidebar__tip');
      await expect(tip).toHaveTextContent('Customers');
      await userEvent.keyboard('{Escape}');
      await expect(canvasElement.querySelector('.el-sidebar__tip')).toBeNull();
    });

    await step('Ctrl+B opens it again', async () => {
      await userEvent.keyboard('{Control>}b{/Control}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await waitFor(() => expect(width(canvasElement)).toBe(256));
    });
  },
};

/** Sections and groups are disclosure buttons; closed content cannot be reached. */
export const Sections: Story = {
  ...story(),
  play: async ({ canvas, canvasElement }) => {
    canvasElement.addEventListener('click', stop);
    const reports = canvas.getByRole('button', { name: 'Reports' });
    await expect(reports).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('link', { name: 'Revenue' })).toBeNull();
    await userEvent.click(reports);
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Revenue' })).toBeVisible(),
    );

    const workspace = canvas.getByRole('button', { name: 'Workspace' });
    await userEvent.click(workspace);
    await waitFor(() =>
      expect(canvas.queryByRole('link', { name: 'Members' })).toBeNull(),
    );

    // As icons there are no headings, so every group shows its items.
    await userEvent.click(canvas.getByRole('button', { name: 'Sidebar' }));
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Members' })).toBeVisible(),
    );
    await waitFor(() =>
      expect(canvas.queryByRole('link', { name: 'Revenue' })).toBeNull(),
    );

    // A section opens the sidebar, because its pages have no icons of their own.
    await userEvent.click(reports);
    await expect(reports).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(width(canvasElement)).toBe(256));
  },
};

/** Opens by itself when the current page is inside. */
export const ActiveInSection: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
<el-sidebar-layout [breakpoint]="0" style="--el-sidebar-height: 20rem">
  <el-sidebar>
    <el-sidebar-section label="Reports" icon="chart-line">
      <a elSidebarItem href="#revenue">Revenue</a>
      <a elSidebarItem href="#tax" active>Tax by country</a>
    </el-sidebar-section>
  </el-sidebar>
</el-sidebar-layout>`,
  }),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole('link', { name: 'Tax by country' }),
      ).toBeVisible(),
    );
  },
};

/** A folded group opens when the current page moves into it, and can be folded again. */
export const ActiveInGroup: Story = {
  render: () => ({
    moduleMetadata: { imports },
    props: { page: 'home' },
    template: `
<el-sidebar-layout [breakpoint]="0" style="--el-sidebar-height: 20rem">
  <el-sidebar>
    <button elSidebarItem [active]="page === 'home'" (click)="page = 'home'">Home</button>
    <el-sidebar-group label="Workspace" collapsible [open]="false">
      <button elSidebarItem [active]="page === 'members'">Members</button>
    </el-sidebar-group>
  </el-sidebar>
  <button type="button" (click)="page = 'members'">Go to members</button>
</el-sidebar-layout>`,
  }),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('button', { name: 'Workspace' });
    await expect(heading).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Go to members' }),
    );
    await waitFor(() =>
      expect(heading).toHaveAttribute('aria-expanded', 'true'),
    );
    await userEvent.click(heading);
    await expect(heading).toHaveAttribute('aria-expanded', 'false');
  },
};

/** One highlight slides to the new current item and follows when a group folds. */
export const SlidingIndicator: Story = {
  render: () => ({
    moduleMetadata: { imports },
    props: { page: 'Home' },
    template: `
<el-sidebar-layout [breakpoint]="0" style="--el-sidebar-height: 22rem">
  <el-sidebar>
    <button elSidebarItem [active]="page === 'Home'" (click)="page = 'Home'">Home</button>
    <el-sidebar-group label="Billing" collapsible>
      <button elSidebarItem>Payouts</button>
      <button elSidebarItem [active]="page === 'Tax'" (click)="page = 'Tax'">Tax</button>
    </el-sidebar-group>
    <button elSidebarItem [active]="page === 'Help'" (click)="page = 'Help'">Help</button>
  </el-sidebar>
</el-sidebar-layout>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const on = (name: string) =>
      waitFor(() => {
        const mark = canvasElement
          .querySelector('.el-sidebar__indicator')
          ?.getBoundingClientRect();
        const box = canvas
          .getByRole('button', { name })
          .getBoundingClientRect();
        expect(Math.abs((mark?.top ?? -99) - box.top)).toBeLessThan(1);
        expect(Math.abs((mark?.width ?? 0) - box.width)).toBeLessThan(1);
      });
    await on('Home');
    await userEvent.click(canvas.getByRole('button', { name: 'Help' }));
    await on('Help');
    await userEvent.click(canvas.getByRole('button', { name: 'Billing' }));
    await on('Help');
    await userEvent.click(canvas.getByRole('button', { name: 'Billing' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Tax' })).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Tax' }));
    await on('Tax');
    // Folded away together with the current item.
    await userEvent.click(canvas.getByRole('button', { name: 'Billing' }));
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-sidebar__indicator')).toBeNull(),
    );
  },
};

export const Collapsed: Story = story('[open]="false"');

/** Closes completely. Focus inside it moves to the trigger. */
export const Offcanvas: Story = {
  ...story('', 'collapsible="offcanvas"'),
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('link', { name: 'Customers' }).focus();
    await userEvent.keyboard('{Control>}b{/Control}');
    await waitFor(() => expect(width(canvasElement)).toBe(0));
    const trigger = canvas.getByRole('button', { name: 'Sidebar' });
    await expect(trigger).toHaveFocus();
    await waitFor(() =>
      expect(canvas.queryByRole('link', { name: 'Customers' })).toBeNull(),
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(width(canvasElement)).toBe(256));
  },
};

/** Always open: the trigger is not needed and hides itself. */
export const AlwaysOpen: Story = {
  ...story('[open]="false"', 'collapsible="none"'),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('button', { name: 'Sidebar' })).toBeNull();
    await expect(width(canvasElement)).toBe(256);
  },
};

export const Floating: Story = story('', 'variant="floating"');

export const EndSide: Story = story('', 'side="end"');

export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div dir="rtl">${page('[breakpoint]="0"', '')}</div>`,
  }),
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector('el-sidebar') as Element;
    const main = canvasElement.querySelector('main') as Element;
    await expect(bar.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      main.getBoundingClientRect().right,
    );
  },
};

/** Below `breakpoint` it is a modal sheet that closes when a link is followed. */
export const Mobile: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: page('[breakpoint]="99999"', ''),
  }),
  play: async ({ canvas, canvasElement, step }) => {
    canvasElement.addEventListener('click', stop);
    const trigger = canvas.getByRole('button', { name: 'Sidebar' });
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    );
    await expect(canvas.queryByRole('navigation')).toBeNull();

    await step('Opens as a dialog and keeps the focus', async () => {
      await userEvent.click(trigger);
      const dialog = await canvas.findByRole('dialog', { name: 'Main menu' });
      await waitFor(() =>
        expect(dialog).toContainElement(document.activeElement as HTMLElement),
      );
      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Reports' }),
      );
      await expect(dialog).toBeInTheDocument();
    });

    await step('A link closes it and focus returns', async () => {
      await userEvent.click(canvas.getByRole('link', { name: 'Customers' }));
      await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    await step('Escape closes it', async () => {
      await userEvent.click(trigger);
      await canvas.findByRole('dialog');
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    });
  },
};
