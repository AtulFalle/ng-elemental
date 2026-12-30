import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import {
  ElNavigationMenu,
  ElNavigationMenuDescription,
  ElNavigationMenuGroup,
  ElNavigationMenuItem,
  ElNavigationMenuLink,
} from './navigation-menu';

const imports = [
  ElNavigationMenu,
  ElNavigationMenuItem,
  ElNavigationMenuGroup,
  ElNavigationMenuLink,
  ElNavigationMenuDescription,
];

// Sample links for a fictional logistics company.
const menu = (attrs = '') => `
  <el-navigation-menu ariaLabel="Main" ${attrs}>
    <el-navigation-menu-item label="Products">
      <el-navigation-menu-group heading="Track">
        <a elNavigationMenuLink href="#shipments">Shipments
          <span elNavigationMenuDescription>Live position and ETA for every order</span></a>
        <a elNavigationMenuLink href="#fleet">Fleet
          <span elNavigationMenuDescription>Vehicles, drivers and maintenance</span></a>
      </el-navigation-menu-group>
      <el-navigation-menu-group heading="Plan">
        <a elNavigationMenuLink href="#routes">Routes
          <span elNavigationMenuDescription>Optimise stops across a day</span></a>
        <a elNavigationMenuLink href="#warehouses">Warehouses
          <span elNavigationMenuDescription>Stock levels and dock slots</span></a>
      </el-navigation-menu-group>
    </el-navigation-menu-item>
    <el-navigation-menu-item label="Solutions" [columns]="1">
      <el-navigation-menu-group heading="By industry">
        <a elNavigationMenuLink href="#retail">Retail</a>
        <a elNavigationMenuLink href="#grocery">Grocery</a>
        <a elNavigationMenuLink href="#pharma">Pharmacy</a>
      </el-navigation-menu-group>
    </el-navigation-menu-item>
    <el-navigation-menu-item>
      <a elNavigationMenuLink href="#pricing">Pricing</a>
    </el-navigation-menu-item>
  </el-navigation-menu>`;

const meta: Meta<ElNavigationMenu> = {
  title: 'Components/Navigation Menu',
  component: ElNavigationMenu,
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="min-height: 18rem; max-width: 48rem;">${menu()}<button type="button">Sign in</button></div>`,
  }),
};

export default meta;
type Story = StoryObj<ElNavigationMenu>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const products = canvas.getByRole('button', { name: 'Products' });

    await step('A nav landmark with disclosure buttons, not a menu', async () => {
      await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible();
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
      await expect(products).toHaveAttribute('aria-expanded', 'false');
      await expect(canvas.queryByRole('link', { name: /Shipments/ })).not.toBeInTheDocument();
    });

    await step('A click opens the panel of grouped links', async () => {
      await userEvent.click(products);
      await expect(products).toHaveAttribute('aria-expanded', 'true');
      await waitFor(() => expect(canvas.getByRole('group', { name: 'Track' })).toBeVisible());
      await expect(
        canvas.getByRole('link', { name: 'Shipments Live position and ETA for every order' }),
      ).toBeInTheDocument();
    });

    await step('Opening another closes the first', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Solutions' }));
      await expect(products).toHaveAttribute('aria-expanded', 'false');
      await waitFor(() => expect(canvas.getByRole('link', { name: 'Retail' })).toBeVisible());
    });

    await step('Following a link closes it', async () => {
      const retail = canvas.getByRole('link', { name: 'Retail' });
      // Stay on the test page: the menu reacts to the click, not to the navigation.
      retail.addEventListener('click', (event) => event.preventDefault(), { once: true });
      await userEvent.click(retail);
      await expect(
        canvas.getByRole('button', { name: 'Solutions' }),
      ).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(canvas.getByRole('button', { name: 'Solutions' }));
    });

    await step('A click outside closes it', async () => {
      await userEvent.click(document.body);
      await expect(
        canvas.getByRole('button', { name: 'Solutions' }),
      ).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const products = canvas.getByRole('button', { name: 'Products' });
    const solutions = canvas.getByRole('button', { name: 'Solutions' });

    await step('Tab moves through the triggers and the top-level link', async () => {
      products.focus();
      await userEvent.tab();
      await expect(solutions).toHaveFocus();
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: 'Pricing' })).toHaveFocus();
    });

    await step('Enter opens, and Tab goes into the panel links', async () => {
      products.focus();
      await userEvent.keyboard('{Enter}');
      await expect(products).toHaveAttribute('aria-expanded', 'true');
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: /^Shipments/ })).toHaveFocus();
    });

    await step('Escape closes and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(products).toHaveAttribute('aria-expanded', 'false');
      await expect(products).toHaveFocus();
    });

    await step('Space opens too, and Tab past the last link moves on', async () => {
      solutions.focus();
      await userEvent.keyboard(' ');
      await expect(solutions).toHaveAttribute('aria-expanded', 'true');
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: 'Pharmacy' })).toHaveFocus();
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: 'Pricing' })).toHaveFocus();
      await userEvent.tab();
      await expect(solutions).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

export const Hover: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="min-height: 18rem; max-width: 48rem;">${menu('[openDelay]="400"')}</div>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    const products = canvas.getByRole('button', { name: 'Products' });
    const solutions = canvas.getByRole('button', { name: 'Solutions' });
    const host = canvasElement.querySelector('el-navigation-menu') as HTMLElement;
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    // Pointer events by hand, so the timing does not depend on the test runner's mouse.
    const pointer = (el: Element, type: 'pointerenter' | 'pointerleave') =>
      el.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' }));

    await step('Hover opens after the delay, not before', async () => {
      pointer(host, 'pointerenter');
      pointer(products, 'pointerenter');
      await wait(200);
      await expect(products).toHaveAttribute('aria-expanded', 'false');
      await waitFor(() => expect(products).toHaveAttribute('aria-expanded', 'true'));
    });

    await step('Passing over another trigger on the way to the panel does not switch', async () => {
      pointer(products, 'pointerleave');
      pointer(solutions, 'pointerenter');
      await wait(80);
      pointer(solutions, 'pointerleave');
      await wait(500);
      await expect(products).toHaveAttribute('aria-expanded', 'true');
      await expect(solutions).toHaveAttribute('aria-expanded', 'false');
    });

    await step('Resting on another trigger switches to it', async () => {
      pointer(solutions, 'pointerenter');
      await waitFor(() => expect(solutions).toHaveAttribute('aria-expanded', 'true'));
      await expect(products).toHaveAttribute('aria-expanded', 'false');
    });

    await step('A click right after the hover opened it keeps it open', async () => {
      pointer(solutions, 'pointerleave');
      pointer(products, 'pointerenter');
      await waitFor(() => expect(products).toHaveAttribute('aria-expanded', 'true'));
      products.click();
      await expect(products).toHaveAttribute('aria-expanded', 'true');
    });

    await step('Leaving the menu closes it after a delay; coming back in time keeps it', async () => {
      pointer(products, 'pointerleave');
      pointer(host, 'pointerleave');
      await wait(100);
      pointer(host, 'pointerenter');
      await wait(400);
      await expect(products).toHaveAttribute('aria-expanded', 'true');
      pointer(host, 'pointerleave');
      await waitFor(() => expect(products).toHaveAttribute('aria-expanded', 'false'));
    });
  },
};

export const PanelSizeFollows: Story = {
  name: 'Panel background follows the open panel',
  play: async ({ canvas, canvasElement, userEvent }) => {
    const viewport = canvasElement.querySelector<HTMLElement>('.el-navigation-menu__viewport');
    await userEvent.click(canvas.getByRole('button', { name: 'Products' }));
    const wide =
      canvasElement.querySelector<HTMLElement>('.el-navigation-menu-item__panel:not([hidden])')
        ?.offsetWidth ?? 0;
    await waitFor(() =>
      expect(getComputedStyle(viewport as HTMLElement).inlineSize).toBe(`${wide}px`),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Solutions' }));
    const narrow = canvasElement.querySelector<HTMLElement>('.el-navigation-menu-item__panel:not([hidden])');
    await expect(narrow?.offsetWidth).toBeLessThan(wide);
    await waitFor(() =>
      expect(getComputedStyle(viewport as HTMLElement).inlineSize).toBe(`${narrow?.offsetWidth}px`),
    );
    await expect(getComputedStyle(viewport as HTMLElement).transitionProperty).toContain('inline-size');
  },
};

export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Products' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Solutions' }));
    const viewport = canvasElement.querySelector<HTMLElement>('.el-navigation-menu__viewport');
    await expect(getComputedStyle(viewport as HTMLElement).transitionProperty).toBe('none');
    const panel = canvasElement.querySelector<HTMLElement>('.el-navigation-menu-item__panel:not([hidden])');
    await waitFor(() =>
      expect(getComputedStyle(viewport as HTMLElement).inlineSize).toBe(`${panel?.offsetWidth}px`),
    );
  },
};

export const Collapsed: Story = {
  name: 'Below the container width',
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: 20rem; min-height: 22rem;">${menu('[collapseAt]="400"')}</div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const host = canvasElement.querySelector('el-navigation-menu') as HTMLElement;
    const products = canvas.getByRole('button', { name: 'Products' });

    await step('Items stack in a disclosure list', async () => {
      await waitFor(() => expect(host).toHaveClass('el-navigation-menu--collapsed'));
      const solutions = canvas.getByRole('button', { name: 'Solutions' });
      await expect(solutions.getBoundingClientRect().top).toBeGreaterThan(
        products.getBoundingClientRect().bottom - 1,
      );
    });

    await step('A panel opens in place and pushes the next items down', async () => {
      const before = canvas.getByRole('button', { name: 'Solutions' }).getBoundingClientRect().top;
      await userEvent.click(products);
      const link = canvas.getByRole('link', { name: /^Shipments/ });
      await waitFor(() => expect(link).toBeVisible());
      await expect(
        canvas.getByRole('button', { name: 'Solutions' }).getBoundingClientRect().top,
      ).toBeGreaterThan(before + 100);
    });

    await step('Hover does not open panels here', async () => {
      await userEvent.click(products);
      await userEvent.hover(canvas.getByRole('button', { name: 'Solutions' }));
      await new Promise((resolve) => setTimeout(resolve, 250));
      await expect(
        canvas.getByRole('button', { name: 'Solutions' }),
      ).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

export const ItemsDoNotFit: Story = {
  name: 'Stacks when the items do not fit',
  render: () => ({
    moduleMetadata: { imports },
    template: `<div data-testid="frame" style="width: 40rem; min-height: 22rem;">${menu()}</div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-navigation-menu') as HTMLElement;
    const frame = canvas.getByTestId('frame');
    await waitFor(() => expect(host).not.toHaveClass('el-navigation-menu--collapsed'));
    frame.style.width = '10rem';
    await waitFor(() => expect(host).toHaveClass('el-navigation-menu--collapsed'));
    frame.style.width = '40rem';
    await waitFor(() => expect(host).not.toHaveClass('el-navigation-menu--collapsed'));
  },
};

export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    moduleMetadata: { imports },
    template: `<div dir="rtl" style="min-height: 18rem; max-width: 48rem;">${menu()}</div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Products' }));
    const host = canvasElement.querySelector('el-navigation-menu') as HTMLElement;
    const panel = canvasElement.querySelector<HTMLElement>('.el-navigation-menu-item__panel:not([hidden])');
    await expect(
      Math.abs((panel?.getBoundingClientRect().right ?? 0) - host.getBoundingClientRect().right),
    ).toBeLessThan(1);
  },
};
