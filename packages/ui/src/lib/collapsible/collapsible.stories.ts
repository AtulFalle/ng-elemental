import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { provideElMotion } from '../motion/motion';
import {
  ElCollapsible,
  ElCollapsibleContent,
  ElCollapsibleTrigger,
} from './collapsible';

const imports = [
  ElCollapsible,
  ElCollapsibleTrigger,
  ElCollapsibleContent,
  ElButton,
];

const content = (root: HTMLElement) =>
  root.querySelector('el-collapsible-content') as HTMLElement;

const meta: Meta<ElCollapsible> = {
  title: 'Components/Collapsible',
  component: ElCollapsible,
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <form style="max-width: 24rem; display: grid; gap: 0.75rem">
        <label>Project name <input value="Billing" /></label>
        <el-collapsible>
          <el-button elCollapsibleTrigger variant="ghost" iconEnd="chevron-down">Advanced settings</el-button>
          <el-collapsible-content>
            <div style="display: grid; gap: 0.5rem; padding-block: 0.5rem">
              <label>Region <input value="eu-west-1" /></label>
              <label><input type="checkbox" /> Keep logs for 90 days</label>
            </div>
          </el-collapsible-content>
        </el-collapsible>
        <button type="submit">Create project</button>
      </form>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElCollapsible>;

/** Closed content is inert, so Tab goes from the trigger straight to the next control. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: 'Advanced settings' });
    const panel = content(canvasElement);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAttribute('aria-controls', panel.id);
    await expect(panel).toHaveAttribute('inert');

    // Inert content cannot take focus.
    const region = canvas.getByLabelText('Region');
    region.focus();
    await expect(region).not.toHaveFocus();

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    region.focus();
    await expect(region).toHaveFocus();
  },
};

/** The height opens on the accordion's motion tokens. */
export const OpenAndClose: Story = {
  name: 'Open and close',
  play: async ({ canvas, canvasElement }) => {
    const panel = content(canvasElement);
    await expect(getComputedStyle(panel).transitionDuration).toBe('0.25s');
    await expect(panel.offsetHeight).toBe(0);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Advanced settings' }),
    );
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    await waitFor(() => expect(panel.offsetHeight).toBeGreaterThan(40));
  },
};

/** With `previewHeight` the first lines show while closed; the trigger reads Show more or less. */
export const ShowMore: Story = {
  name: 'Show more',
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <el-collapsible style="display: block; max-width: 28rem" [(open)]="open">
        <el-collapsible-content previewHeight="4.5rem">
          <p style="margin: 0; line-height: 1.5rem">
            The release adds a split button to the toolbar, a new export format for invoices
            and faster search across projects. Exports now keep the column order you set in
            the table. Search results show the matching line from each document. Old exports
            stay available for 30 days, after which they are deleted.
          </p>
        </el-collapsible-content>
        <button elCollapsibleTrigger type="button">{{ open ? 'Show less' : 'Show more' }}</button>
      </el-collapsible>
    `,
  }),
  play: async ({ canvas, canvasElement }) => {
    const panel = content(canvasElement);
    await expect(Math.round(panel.getBoundingClientRect().height)).toBe(72);
    await expect(panel).toHaveAttribute('inert');
    await userEvent.click(canvas.getByRole('button', { name: 'Show more' }));
    const trigger = canvas.getByRole('button', { name: 'Show less' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(panel.getBoundingClientRect().height).toBeGreaterThan(72),
    );
  },
};

/** Open from the start with `[open]="true"`, and closed by the same trigger. */
export const InitiallyOpen: Story = {
  name: 'Initially open',
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-collapsible [open]="true">
        <button elCollapsibleTrigger type="button">3 more files</button>
        <el-collapsible-content>
          <ul><li>invoice-march.pdf</li><li>invoice-april.pdf</li><li>invoice-may.pdf</li></ul>
        </el-collapsible-content>
      </el-collapsible>
    `,
  }),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: '3 more files' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('invoice-may.pdf')).toBeVisible();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(content(canvasElement)).toHaveAttribute('inert');
  },
};

/** A disabled collapsible keeps its state; the trigger says it is disabled. */
export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-collapsible disabled>
        <button elCollapsibleTrigger type="button">Billing details</button>
        <el-collapsible-content><p>Paid by card ending 4242.</p></el-collapsible-content>
      </el-collapsible>
    `,
  }),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Billing details' });
    await expect(trigger).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

/** With reduced motion the content opens at once. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement }) => {
    const panel = content(canvasElement);
    await expect(getComputedStyle(panel).transitionDuration).toBe('0s');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Advanced settings' }),
    );
    await expect(panel.getAnimations()).toHaveLength(0);
    await expect(panel.offsetHeight).toBeGreaterThan(40);
  },
};
