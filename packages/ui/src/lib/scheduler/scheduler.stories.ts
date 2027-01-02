import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ElScheduler, ElSchedulerEventDef } from './scheduler';
import {
  dayColumn,
  eventButton,
  schedulerStoryState,
  schedulerTemplate,
} from './scheduler.story-shared';

const meta: Meta<ElScheduler> = {
  title: 'Components/Scheduler',
  component: ElScheduler,
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: schedulerTemplate(),
  }),
};

export default meta;
type Story = StoryObj<ElScheduler>;

/**
 * A week from Monday, 07:00 to 19:00. Events that overlap sit side by side; each event's name
 * says what, when and which day.
 */
export const Week: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/^11\s*–\s*17 January 2027$/)).toBeVisible();
    await expect(
      canvasElement.querySelectorAll('.el-scheduler__day'),
    ).toHaveLength(7);
    const design = canvas.getByRole('button', {
      name: 'Design review, 10:00 to 11:30, Monday 11 January',
    });
    const interview = eventButton(canvasElement, 'interview');
    await expect(design.style.width).toBe('50%');
    await expect(interview.style.width).toBe('50%');
    const a = design.getBoundingClientRect();
    const b = interview.getBoundingClientRect();
    // Side by side: the interview starts where the review ends horizontally.
    await expect(b.left).toBeGreaterThanOrEqual(a.right - 1);
    await expect(eventButton(canvasElement, 'lunch').style.width).toBe('100%');
  },
};

/** Previous, Today and Next move by a week; the title says which. */
export const Navigation: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }));
    await expect(canvas.getByText(/^18\s*–\s*24 January 2027$/)).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: /Design review/ }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Previous week' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Previous week' }),
    );
    await expect(canvas.getByText(/^4\s*–\s*10 January 2027$/)).toBeVisible();
  },
};

/** The day view is the same grid with one column. Previous and Next move by a day. */
export const DayView: Story = {
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: schedulerTemplate('view="day"'),
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Monday, 11 January 2027')).toBeVisible();
    await expect(
      canvasElement.querySelectorAll('.el-scheduler__day'),
    ).toHaveLength(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Next day' }));
    await expect(canvas.getByText('Tuesday, 12 January 2027')).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: /Lunch with Priya/ }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Week' }));
    await expect(canvas.getByRole('button', { name: 'Week' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(
      canvasElement.querySelectorAll('.el-scheduler__day'),
    ).toHaveLength(7);
  },
};

/** `locale="en-US"` starts the week on Sunday and uses a 12-hour clock. */
export const Locale: Story = {
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: `<el-scheduler locale="en-US" [startHour]="7" [endHour]="19" [events]="events()" [date]="week" />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/^January 10\s*–\s*16, 2027$/)).toBeVisible();
    await expect(
      canvasElement.querySelector('.el-scheduler__weekday')?.textContent,
    ).toBe('Sun');
    await expect(
      canvas.getByRole('button', {
        name: 'Design review, 10:00 AM to 11:30 AM, Monday, January 11',
      }),
    ).toBeVisible();
  },
};

/** Clicking an event, or Space on it, emits `eventClick`. An event with `editable: false` has no resize edge. */
export const ClickAndLocked: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /Design review/ }),
    );
    await expect(canvas.getByTestId('log')).toHaveTextContent('open design');
    eventButton(canvasElement, 'lunch').focus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByTestId('log')).toHaveTextContent('open lunch');
    const freeze = eventButton(canvasElement, 'freeze');
    await expect(freeze.querySelector('[data-el-scheduler-resize]')).toBeNull();
    await expect(freeze).not.toHaveAttribute('aria-describedby');
    await expect(
      eventButton(canvasElement, 'design').querySelector(
        '[data-el-scheduler-resize]',
      ),
    ).not.toBeNull();
  },
};

/** `editable="false"` shows the schedule only: nothing can be moved, resized or drawn. */
export const ReadOnly: Story = {
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: schedulerTemplate('[editable]="false"'),
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-el-scheduler-resize]'),
    ).toBeNull();
    eventButton(canvasElement, 'design').focus();
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    await expect(canvas.getByTestId('log')).toHaveTextContent('none');
  },
};

/** `ng-template elSchedulerEvent` replaces the content of each event, here with the room. */
export const EventTemplate: Story = {
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler, ElSchedulerEventDef] },
    template: schedulerTemplate(
      '',
      `<ng-template elSchedulerEvent let-event let-time="time">
        <strong>{{ event.title }}</strong>
        <span data-testid="room">{{ time }} · Room {{ event.id.length }}</span>
      </ng-template>`,
    ),
  }),
  play: async ({ canvasElement }) => {
    const design = eventButton(canvasElement, 'design');
    await expect(design).toHaveTextContent('10:00 to 11:30 · Room 6');
    await expect(design).toHaveAccessibleName(
      'Design review, 10:00 to 11:30, Monday 11 January',
    );
  },
};

/** Right to left: Monday is on the right, and events sit from the right edge of their column. */
export const RightToLeft: Story = {
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: `<div dir="rtl">${schedulerTemplate()}</div>`,
  }),
  play: async ({ canvasElement }) => {
    const monday = dayColumn(
      canvasElement,
      'Monday 11 January',
    ).getBoundingClientRect();
    const tuesday = dayColumn(
      canvasElement,
      'Tuesday 12 January',
    ).getBoundingClientRect();
    await expect(monday.left).toBeGreaterThan(tuesday.left);
    await waitFor(() =>
      expect(
        eventButton(canvasElement, 'design').getBoundingClientRect().right,
      ).toBeGreaterThan(
        eventButton(canvasElement, 'interview').getBoundingClientRect().right,
      ),
    );
  },
};
