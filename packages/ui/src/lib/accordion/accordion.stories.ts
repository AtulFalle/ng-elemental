import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElChip } from '../chip/chip';
import { ElIcon } from '../icon/icon';
import {
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAccordionSubtitle,
  ElAccordionTitle,
} from './accordion';

const ACCORDION_IMPORTS = [
  ElAccordion,
  ElAccordionItem,
  ElAccordionTitle,
  ElAccordionSubtitle,
  ElAccordionContent,
  ElButton,
  ElChip,
  ElIcon,
];

const meta: Meta<ElAccordion> = {
  title: 'Components/Accordion',
  component: ElAccordion,
  argTypes: {
    variant: {
      control: 'select',
      options: ['single', 'multiple'],
    },
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    variant: 'single',
    disabled: false,
    ariaLabel: 'Order details',
  },
  render: (args) => ({
    props: { ...args, open: 'shipping' },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        [variant]="variant"
        [disabled]="disabled"
        [ariaLabel]="ariaLabel"
        [value]="open"
        (valueChange)="open = $event"
        style="max-width: 36rem"
      >
        <el-accordion-item
          value="shipping"
          title="Shipping"
          subtitle="2–5 business days"
        >
          <ng-template elAccordionContent>
            <p>Ships from Pune. Express options are available at checkout.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item
          value="billing"
          title="Billing"
          subtitle="Invoices and payment methods"
        >
          <ng-template elAccordionContent>
            <p>Card on file ending 4242. Billing contact is finance@example.com.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item
          value="team"
          title="Team"
          subtitle="Members and roles"
        >
          <ng-template elAccordionContent>
            <p>Three members. Invite more people from settings.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElAccordion>;

export const Default: Story = {};

export const Multiple: Story = {
  args: {
    variant: 'multiple',
    ariaLabel: 'FAQ',
  },
  render: (args) => ({
    props: { ...args, open: ['payments', 'refunds'] },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        [variant]="variant"
        [disabled]="disabled"
        [ariaLabel]="ariaLabel"
        [value]="open"
        (valueChange)="open = $event"
        style="max-width: 36rem"
      >
        <el-accordion-item value="payments" title="How do payments work?">
          <ng-template elAccordionContent>
            <p>We charge when the order ships. Several panels can stay open.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="refunds" title="Can I get a refund?">
          <ng-template elAccordionContent>
            <p>Yes, within 30 days of delivery.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="shipping" title="Where do you ship?">
          <ng-template elAccordionContent>
            <p>India and selected international destinations.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
};

export const CustomTemplates: Story = {
  render: () => ({
    props: { open: 'order' },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        variant="single"
        [value]="open"
        (valueChange)="open = $event"
        ariaLabel="Shipment"
        style="max-width: 36rem"
      >
        <el-accordion-item value="order">
          <ng-template elAccordionTitle>
            <el-icon name="box" size="sm" />
            Order #1284
          </ng-template>
          <ng-template elAccordionSubtitle>
            <el-chip>In transit</el-chip>
          </ng-template>
          <ng-template elAccordionContent>
            <p>Left the warehouse on 12 Aug. Expected Friday.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="documents">
          <ng-template elAccordionTitle>
            <el-icon name="file-text" size="sm" />
            Documents
          </ng-template>
          <ng-template elAccordionSubtitle>
            Invoice and packing list
          </ng-template>
          <ng-template elAccordionContent>
            <p>Download from the billing tab after delivery.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
};

export const HeaderActions: Story = {
  render: () => ({
    props: { open: 'shipping' },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        variant="single"
        [value]="open"
        (valueChange)="open = $event"
        ariaLabel="Order details"
        style="max-width: 36rem"
      >
        <el-accordion-item
          value="shipping"
          title="Shipping"
          subtitle="2–5 business days"
        >
          <div elAccordionActions>
            <el-button variant="ghost" size="sm">Edit</el-button>
          </div>
          <ng-template elAccordionContent>
            <p>Header actions do not toggle the panel.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item
          value="billing"
          title="Billing"
          subtitle="Card ending 4242"
        >
          <div elAccordionActions>
            <el-button variant="ghost" size="sm">Change</el-button>
          </div>
          <ng-template elAccordionContent>
            <p>Update the card on file from settings.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const DisabledItem: Story = {
  render: () => ({
    props: { open: 'overview' },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        variant="single"
        [value]="open"
        (valueChange)="open = $event"
        ariaLabel="Account"
        style="max-width: 36rem"
      >
        <el-accordion-item value="overview" title="Overview">
          <ng-template elAccordionContent>
            <p>Enabled panel.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="billing" title="Billing" disabled>
          <ng-template elAccordionContent>
            <p>This panel cannot open.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    props: { open: 'shipping' },
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <el-accordion
        variant="single"
        [value]="open"
        (valueChange)="open = $event"
        ariaLabel="Order details"
        style="max-width: 36rem"
      >
        <el-accordion-item
          value="shipping"
          title="Shipping"
          subtitle="2–5 business days"
        >
          <ng-template elAccordionContent>
            <p>Ships from Pune.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="billing" title="Billing">
          <ng-template elAccordionContent>
            <p>Card ending 4242.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="billing-locked" title="Billing locked" disabled>
          <ng-template elAccordionContent>
            <p>Cannot open.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const shipping = canvas.getByRole('button', { name: /Shipping/i });
    const billing = canvas.getByRole('button', { name: /^Billing$/i });

    await step('Pointer: toggles panel', async () => {
      await userEvent.click(billing);
      await expect(billing).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByText('Card ending 4242.')).toBeVisible();
    });

    await step('Keyboard: ArrowDown moves header focus', async () => {
      shipping.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(billing).toHaveFocus();
    });

    await step('Disabled header stays collapsed', async () => {
      const locked = canvas.getByRole('button', { name: /Billing locked/i });
      await expect(locked).toBeDisabled();
      await userEvent.click(locked);
      await expect(locked).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

/** The panel's height and padding open together, on the motion tokens. */
export const OpenAndClose: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panel = () =>
      canvasElement.querySelectorAll<HTMLElement>(
        '.el-accordion-item__panel',
      )[1];
    await expect(getComputedStyle(panel()).transitionDuration).toBe('0.25s');
    const before = panel().offsetHeight;
    await userEvent.click(canvas.getAllByRole('button')[1]);
    await waitFor(() =>
      expect(panel().getAnimations().length).toBeGreaterThan(0),
    );
    await waitFor(() => expect(panel().getAnimations()).toHaveLength(0));
    await expect(panel().offsetHeight).not.toBe(before);
  },
};

export const ReducedMotion: Story = {
  decorators: [reducedMotion],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panel = canvasElement.querySelectorAll<HTMLElement>(
      '.el-accordion-item__panel',
    )[1];
    await expect(getComputedStyle(panel).transitionDuration).toBe('0s');
    await userEvent.click(canvas.getAllByRole('button')[1]);
    await expect(panel.getAnimations()).toHaveLength(0);
  },
};

export const HeadingLevel: Story = {
  name: 'Heading level',
  render: () => ({
    moduleMetadata: { imports: ACCORDION_IMPORTS },
    template: `
      <h1 style="font-size: 1.25rem">Help centre</h1>
      <el-accordion headingLevel="2" ariaLabel="Questions about billing" style="max-width: 36rem">
        <el-accordion-item value="invoice" title="When do I get my invoice?">
          <ng-template elAccordionContent>
            <p>On the first working day of the month, by email.</p>
          </ng-template>
        </el-accordion-item>
        <el-accordion-item value="cancel" title="Can I cancel at any time?">
          <ng-template elAccordionContent>
            <p>Yes. The plan runs until the end of the month you paid for.</p>
          </ng-template>
        </el-accordion-item>
      </el-accordion>
    `,
  }),
  play: async ({ canvas, step }) => {
    await step('Item titles follow the page title as level 2 headings', async () => {
      const headings = canvas.getAllByRole('heading', { level: 2 });
      await expect(headings).toHaveLength(2);
      await expect(headings[0]).toHaveTextContent('When do I get my invoice?');
      await expect(canvas.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    });
  },
};
