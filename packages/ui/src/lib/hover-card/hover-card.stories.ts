import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { ElAvatar } from '../avatar/avatar';
import { ElHoverCard } from './hover-card';

const profile = `
  <ng-template #profile>
    <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.75rem; align-items: start">
      <el-avatar initials="PS" />
      <div>
        <div style="font-weight: 600">Priya Shah</div>
        <div style="color: var(--el-color-on-surface-variant)">&#64;priya · Platform team</div>
        <p style="margin: 0.5rem 0 0">Maintains the deploy pipeline and the design tokens. Based in Leeds.</p>
      </div>
    </div>
  </ng-template>`;

const meta: Meta<ElHoverCard> = {
  title: 'Components/Hover Card',
  component: ElHoverCard,
  render: () => ({
    moduleMetadata: { imports: [ElHoverCard, ElAvatar] },
    template: `<p style="font: 0.875rem/1.5 var(--el-font-sans); color: var(--el-color-on-surface); padding: 1rem 0 12rem">
      Reviewed by
      <a href="#priya" [elHoverCard]="profile" elHoverCardOpenDelay="100" elHoverCardCloseDelay="100">&#64;priya</a>
      on 12 Dec.
    </p>
    ${profile}`,
  }),
};

export default meta;
type Story = StoryObj<ElHoverCard>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: '@priya' });
    await userEvent.hover(link);
    const card = await screen.findByText('Priya Shah');
    await waitFor(() => expect(card).toBeVisible());
    const panel = card.closest('.el-hover-card') as HTMLElement;
    await expect(link).toHaveAttribute('aria-describedby', panel.id);

    // Moving onto the card keeps it open.
    await userEvent.unhover(link);
    await userEvent.hover(panel);
    await new Promise((resolve) => setTimeout(resolve, 250));
    await expect(screen.getByText('Priya Shah')).toBeVisible();

    await userEvent.unhover(panel);
    await waitFor(() => expect(screen.queryByText('Priya Shah')).toBeNull());
    await expect(link).not.toHaveAttribute('aria-describedby');
  },
};

export const KeyboardFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: '@priya' });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    const card = await screen.findByText('Priya Shah');
    await waitFor(() => expect(card).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('Priya Shah')).toBeNull());
    await expect(link).toHaveFocus();
  },
};

export const QuickPassDoesNotOpen: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: '@priya' });
    await userEvent.hover(link);
    await userEvent.unhover(link);
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(screen.queryByText('Priya Shah')).toBeNull();
  },
};

export const Placement: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElHoverCard, ElAvatar] },
    template: `<div style="display: flex; gap: 2rem; padding: 10rem 2rem; font: 0.875rem var(--el-font-sans)">
      <a href="#top" [elHoverCard]="profile" elHoverCardPlacement="top" elHoverCardOpenDelay="0">Top</a>
      <a href="#end" [elHoverCard]="profile" elHoverCardPlacement="end" elHoverCardOpenDelay="0">End</a>
    </div>
    ${profile}`,
  }),
  play: async ({ canvas, userEvent }) => {
    const top = canvas.getByRole('link', { name: 'Top' });
    await userEvent.hover(top);
    const panel = (await screen.findByText('Priya Shah')).closest(
      '.el-hover-card',
    ) as HTMLElement;
    await expect(panel).toHaveClass('el-hover-card--top');
    await expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      top.getBoundingClientRect().top,
    );
    await userEvent.unhover(top);
    await waitFor(() => expect(screen.queryByText('Priya Shah')).toBeNull());
  },
};

export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElHoverCard, ElAvatar] },
    template: `<a href="#priya" [elHoverCard]="profile" elHoverCardDisabled elHoverCardOpenDelay="0" style="font: 0.875rem var(--el-font-sans)">&#64;priya</a>
    ${profile}`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('link', { name: '@priya' }));
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(screen.queryByText('Priya Shah')).toBeNull();
  },
};
