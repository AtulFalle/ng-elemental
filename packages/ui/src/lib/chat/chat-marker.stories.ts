import { Component, signal } from '@angular/core';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElAvatar } from '../avatar/avatar';
import { ElButton } from '../button/button';
import { elIconSearch, elIconUser } from '../icon/icons';
import { provideElMotion } from '../motion/motion';
import { ElChatList } from './chat-list';
import { ElChatMarker } from './chat-marker';
import { ElChatMessage, ElChatMessageAvatar } from './chat-message';

const frame =
  'max-width: 40rem; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md)';

/** A support thread where markers are added after the list has rendered. */
@Component({
  selector: 'el-chat-marker-story-host',
  imports: [
    ElAvatar,
    ElButton,
    ElChatList,
    ElChatMarker,
    ElChatMessage,
    ElChatMessageAvatar,
  ],
  template: `
    <el-chat-list
      ariaLabel="Ticket #4821"
      [style]="frame"
      [style.height]="'20rem'"
    >
      <el-chat-marker variant="date" [date]="earlier" locale="en-GB" />
      <el-chat-message sender="Maya Lindqvist" time="09:12">
        <el-avatar elChatMessageAvatar initials="ML" size="sm" />
        Hi, I was charged twice for ABC-2041.
      </el-chat-message>
      <el-chat-marker label="Agent joined the conversation" [icon]="userIcon" />
      @if (working()) {
        <el-chat-marker
          variant="activity"
          [label]="activity()"
          [icon]="searchIcon"
          [loading]="searching()"
        />
      }
    </el-chat-list>
    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem">
      <el-button size="sm" (click)="start()">Start search</el-button>
      <el-button size="sm" variant="secondary" (click)="finish()"
        >Finish search</el-button
      >
      <el-button size="sm" variant="secondary" (click)="tick.set(tick() + 1)"
        >Re-render</el-button
      >
    </div>
    <span hidden>{{ tick() }}</span>
  `,
})
class ChatMarkerStoryHost {
  protected readonly frame = frame;
  protected readonly userIcon = elIconUser;
  protected readonly searchIcon = elIconSearch;
  protected readonly earlier = new Date(2026, 11, 3);
  protected readonly working = signal(false);
  protected readonly searching = signal(false);
  protected readonly activity = signal('Searching orders');
  protected readonly tick = signal(0);

  start(): void {
    this.activity.set('Searching orders');
    this.searching.set(true);
    this.working.set(true);
  }

  finish(): void {
    this.activity.set('Found 2 charges for ABC-2041');
    this.searching.set(false);
  }
}

const meta: Meta<ElChatMarker> = {
  title: 'Components/Chat/Marker',
  component: ElChatMarker,
  render: () => ({
    moduleMetadata: { imports: [ChatMarkerStoryHost] },
    template: `<el-chat-marker-story-host />`,
  }),
};

export default meta;
type Story = StoryObj<ElChatMarker>;

const liveLines = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll('.el-chat-list__sr-only[aria-live="polite"] p'),
  ).map((p) => p.textContent?.trim());

/** A date break is a `<time>` with a `datetime`; markers on load are history and stay silent. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector(
      'el-chat-marker time',
    ) as HTMLTimeElement;
    await expect(time).toHaveAttribute('datetime', '2026-12-03');
    // The label adds the year once 3 December 2026 is in a past year.
    const pastYear = new Date().getFullYear() > 2026;
    await expect(time).toHaveTextContent(
      pastYear ? /Thursday,? 3 December 2026/ : /Thursday,? 3 December$/,
    );
    await expect(
      canvasElement.querySelector('.el-chat-marker--status'),
    ).toHaveTextContent('Agent joined the conversation');
    await expect(liveLines(canvasElement)).toEqual([]);
  },
};

/** An activity marker that arrives is read out once, and again only when its text changes. */
export const AnnouncedOnce: Story = {
  name: 'Announced once',
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start search' }));
    await waitFor(() =>
      expect(liveLines(canvasElement)).toEqual(['Searching orders']),
    );
    const loader = canvasElement.querySelector(
      '.el-chat-marker--activity el-loader',
    ) as HTMLElement;
    await expect(loader).toHaveAttribute('aria-hidden', 'true');

    await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(liveLines(canvasElement)).toEqual(['Searching orders']);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Finish search' }),
    );
    await waitFor(() =>
      expect(liveLines(canvasElement)).toEqual([
        'Searching orders',
        'Found 2 charges for ABC-2041',
      ]),
    );
    await expect(
      canvasElement.querySelector('.el-chat-marker--activity el-loader'),
    ).toBeNull();
  },
};

/** Today and yesterday read as words; `todayLabel` translates them. */
export const RelativeDays: Story = {
  name: 'Today and yesterday',
  render: () => ({
    props: {
      today: new Date(),
      yesterday: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    moduleMetadata: { imports: [ElChatMarker] },
    template: `<div style="max-width: 30rem">
      <el-chat-marker variant="date" [date]="yesterday" />
      <el-chat-marker variant="date" [date]="today" todayLabel="Aujourd'hui" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const times = canvasElement.querySelectorAll('time');
    await expect(times[0]).toHaveTextContent('Yesterday');
    await expect(times[1]).toHaveTextContent("Aujourd'hui");
  },
};

/** A sticky date marker stays at the top while its messages scroll by. */
export const Sticky: Story = {
  render: () => ({
    props: {
      frame,
      day: new Date(2026, 11, 3),
      rows: Array.from({ length: 12 }, (_, i) => i + 1),
    },
    moduleMetadata: { imports: [ElChatList, ElChatMarker, ElChatMessage] },
    template: `<el-chat-list ariaLabel="Order #10482" [style]="frame" [style.height]="'16rem'">
      <el-chat-marker variant="date" [date]="day" sticky locale="en-GB" />
      @for (row of rows; track row) {
        <el-chat-message sender="Tomás Vega" [time]="'10:' + (10 + row)">Update {{ row }} on order #10482.</el-chat-message>
      }
    </el-chat-list>`,
  }),
  play: async ({ canvasElement }) => {
    const marker = canvasElement.querySelector('el-chat-marker') as HTMLElement;
    await expect(getComputedStyle(marker).position).toBe('sticky');
    const viewport = canvasElement.querySelector(
      '.el-chat-list__viewport',
    ) as HTMLElement;
    await waitFor(() =>
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight),
    );
    viewport.scrollTop = viewport.scrollHeight / 2;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    await waitFor(() =>
      expect(
        Math.abs(
          marker.getBoundingClientRect().top -
            viewport.getBoundingClientRect().top,
        ),
      ).toBeLessThan(2),
    );
  },
};

/** Reduced motion: the activity loader shows its still frame. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start search' }));
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.el-chat-marker--activity el-loader'),
      ).toHaveClass('el-loader--still'),
    );
  },
};

/** Right to left at 320 px: long labels wrap inside the pill. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    props: { icon: elIconUser, day: new Date(2026, 11, 3) },
    moduleMetadata: { imports: [ElChatMarker] },
    template: `<div dir="rtl" style="width: 20rem">
      <el-chat-marker variant="date" [date]="day" locale="ar" />
      <el-chat-marker [icon]="icon" label="انضم وكيل الدعم إلى المحادثة وسيتابع طلب استرداد المبلغ المكرر" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const markers = canvasElement.querySelectorAll('el-chat-marker');
    for (const marker of Array.from(markers)) {
      await expect(marker.scrollWidth).toBeLessThanOrEqual(
        marker.clientWidth + 1,
      );
    }
    await expect(canvasElement.querySelector('time')).toHaveAttribute(
      'datetime',
      '2026-12-03',
    );
  },
};
