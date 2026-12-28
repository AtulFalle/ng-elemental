import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElSourceIcon, type ElSource } from '../citation/citation';
import { ElSources } from './sources';

const sources: readonly ElSource[] = [
  {
    title: 'Refund policy for duplicate charges',
    url: 'https://help.example.com/refunds/duplicates',
  },
  {
    title: 'How long card refunds take',
    url: 'https://bank.example/help/card-refunds',
    site: 'bank.example',
  },
  { title: 'Ticket #4821 history', site: 'internal' },
];

const meta: Meta<ElSources> = {
  title: 'Components/Sources',
  component: ElSources,
  render: (args) => ({
    props: { ...args, sources },
    moduleMetadata: { imports: [ElSources, ElSourceIcon] },
    template: `<div style="max-width: 36rem"><el-sources [sources]="sources" [open]="open" /></div>`,
  }),
  args: { open: false },
};

export default meta;
type Story = StoryObj<ElSources>;

/** Folded to "Used 3 sources". Enter opens the numbered list. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Used 3 sources' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const list = canvas.getByRole('list', { name: 'Sources' });
    await expect(list.querySelectorAll('li')).toHaveLength(3);
  },
};

/** Open: links open the source in a new tab; a source without a URL is plain text. */
export const Open: Story = {
  args: { open: true },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', {
      name: 'Refund policy for duplicate charges',
    });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.getByText('help.example.com')).toBeVisible();
    await expect(
      canvas.queryByRole('link', { name: 'Ticket #4821 history' }),
    ).toBeNull();
    await expect(canvas.getByText('Ticket #4821 history')).toBeVisible();
  },
};

/** One source reads "Used 1 source". */
export const OneSource: Story = {
  name: 'One source',
  render: () => ({
    props: { sources: sources.slice(0, 1) },
    moduleMetadata: { imports: [ElSources] },
    template: `<el-sources [sources]="sources" />`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Used 1 source' }),
    ).toBeVisible();
  },
};

/** An `elSourceIcon` template replaces the icon in front of each source. */
export const CustomIcon: Story = {
  name: 'Custom icon',
  render: () => ({
    props: { sources },
    moduleMetadata: { imports: [ElSources, ElSourceIcon] },
    template: `<el-sources [sources]="sources" [open]="true">
      <ng-template elSourceIcon let-source><span class="test-icon" aria-hidden="true">{{ source.title[0] }}</span></ng-template>
    </el-sources>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.test-icon')).toHaveLength(3);
  },
};
