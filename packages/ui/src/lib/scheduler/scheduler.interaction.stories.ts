import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ElScheduler } from './scheduler';
import {
  dayColumn,
  eventButton,
  pointer,
  schedulerStoryState,
  schedulerTemplate,
  timeY,
} from './scheduler.story-shared';

const meta: Meta<ElScheduler> = {
  title: 'Components/Scheduler/Interaction',
  component: ElScheduler,
  render: () => ({
    props: schedulerStoryState(),
    moduleMetadata: { imports: [ElScheduler] },
    template: schedulerTemplate(),
  }),
};

export default meta;
type Story = StoryObj<ElScheduler>;

const days = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('.el-scheduler__days')!;
const centreX = (el: Element) => {
  const rect = el.getBoundingClientRect();
  return rect.left + rect.width / 2;
};

/** Dragging an event moves it to another day and time, snapped to 15 minutes, and keeps its length. */
export const DragToMove: Story = {
  play: async ({ canvas, canvasElement }) => {
    const design = eventButton(canvasElement, 'design');
    const monday = dayColumn(canvasElement, 'Monday 11 January');
    const tuesday = dayColumn(canvasElement, 'Tuesday 12 January');
    const grabY = timeY(monday, 10, 20);
    pointer(design, 'pointerdown', centreX(design), grabY);
    pointer(days(canvasElement), 'pointermove', centreX(design), grabY + 10);
    pointer(
      days(canvasElement),
      'pointermove',
      centreX(tuesday),
      timeY(tuesday, 15, 22),
    );
    await waitFor(() =>
      expect(eventButton(canvasElement, 'design')).toHaveClass(
        'el-scheduler__event--moving',
      ),
    );
    pointer(
      days(canvasElement),
      'pointerup',
      centreX(tuesday),
      timeY(tuesday, 15, 22),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('log')).toHaveTextContent(
        'move design: Tue 15:00 to Tue 16:30',
      ),
    );
    await expect(
      canvas.getByRole('button', {
        name: 'Design review, 15:00 to 16:30, Tuesday 12 January',
      }),
    ).toBeVisible();
  },
};

/** Dragging the bottom edge changes the end time only. */
export const DragToResize: Story = {
  play: async ({ canvas, canvasElement }) => {
    const lunch = eventButton(canvasElement, 'lunch');
    const tuesday = dayColumn(canvasElement, 'Tuesday 12 January');
    const edge = lunch.querySelector('[data-el-scheduler-resize]')!;
    const x = centreX(lunch);
    pointer(edge, 'pointerdown', x, timeY(tuesday, 13, 28));
    pointer(days(canvasElement), 'pointermove', x, timeY(tuesday, 13, 40));
    pointer(days(canvasElement), 'pointermove', x, timeY(tuesday, 14, 14));
    pointer(days(canvasElement), 'pointerup', x, timeY(tuesday, 14, 14));
    await waitFor(() =>
      expect(canvas.getByTestId('log')).toHaveTextContent(
        'resize lunch: Tue 12:30 to Tue 14:15',
      ),
    );
  },
};

/** Dragging on empty space draws a new event and emits `eventCreate`; the app adds it. */
export const DragToCreate: Story = {
  play: async ({ canvas, canvasElement }) => {
    const thursday = dayColumn(canvasElement, 'Thursday 14 January');
    const x = centreX(thursday);
    pointer(thursday, 'pointerdown', x, timeY(thursday, 13, 5));
    pointer(days(canvasElement), 'pointermove', x, timeY(thursday, 13, 30));
    pointer(days(canvasElement), 'pointermove', x, timeY(thursday, 14, 50));
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.el-scheduler__draft'),
      ).toHaveTextContent('13:00 to 14:45'),
    );
    pointer(days(canvasElement), 'pointerup', x, timeY(thursday, 14, 50));
    await waitFor(() =>
      expect(canvas.getByTestId('log')).toHaveTextContent(
        'create: Thu 13:00 to Thu 14:45',
      ),
    );
    await expect(
      canvasElement.querySelector('.el-scheduler__draft'),
    ).toBeNull();
    await expect(
      canvas.getByRole('button', { name: /New event, 13:00 to 14:45/ }),
    ).toBeVisible();
  },
};

/** A click without movement stays a click: nothing moves. */
export const ClickIsNotDrag: Story = {
  play: async ({ canvas, canvasElement }) => {
    const design = eventButton(canvasElement, 'design');
    const y = design.getBoundingClientRect().top + 8;
    pointer(design, 'pointerdown', centreX(design), y);
    pointer(days(canvasElement), 'pointermove', centreX(design) + 1, y + 1);
    pointer(days(canvasElement), 'pointerup', centreX(design) + 1, y + 1);
    await expect(canvas.getByTestId('log')).toHaveTextContent('none');
  },
};

/** On touch, a swipe over an event scrolls; after a tap selects it, the event can be dragged. */
export const TouchNeedsSelection: Story = {
  play: async ({ canvas, canvasElement }) => {
    const monday = dayColumn(canvasElement, 'Monday 11 January');
    const x = centreX(eventButton(canvasElement, 'design'));
    const drag = () => {
      pointer(
        eventButton(canvasElement, 'design'),
        'pointerdown',
        x,
        timeY(monday, 10, 10),
        'touch',
      );
      pointer(
        days(canvasElement),
        'pointermove',
        x,
        timeY(monday, 10, 40),
        'touch',
      );
      pointer(
        days(canvasElement),
        'pointermove',
        x,
        timeY(monday, 12, 10),
        'touch',
      );
      pointer(
        days(canvasElement),
        'pointerup',
        x,
        timeY(monday, 12, 10),
        'touch',
      );
    };
    drag();
    await expect(canvas.getByTestId('log')).toHaveTextContent('none');
    await userEvent.click(eventButton(canvasElement, 'design'));
    await expect(eventButton(canvasElement, 'design')).toHaveClass(
      'el-scheduler__event--selected',
    );
    drag();
    await waitFor(() =>
      expect(canvas.getByTestId('log')).toHaveTextContent(
        'move design: Mon 12:00 to Mon 13:30',
      ),
    );
  },
};

/**
 * Enter picks an event up; Down moves it 15 minutes, Right a day, Shift+Down makes it longer,
 * and Enter drops it. Each step is announced.
 */
export const KeyboardMove: Story = {
  play: async ({ canvas, canvasElement }) => {
    eventButton(canvasElement, 'one-to-one').focus();
    await userEvent.keyboard('{Enter}');
    const live = canvasElement.querySelector('[aria-live="assertive"]')!;
    await expect(live).toHaveTextContent('1:1 with Sam picked up.');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    await waitFor(() =>
      expect(live).toHaveTextContent(
        '1:1 with Sam, 10:30 to 11:30, Friday 15 January',
      ),
    );
    await waitFor(() =>
      expect(document.activeElement).toBe(
        eventButton(canvasElement, 'one-to-one'),
      ),
    );
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}{Enter}');
    await waitFor(() =>
      expect(canvas.getByTestId('log')).toHaveTextContent(
        'move one-to-one: Fri 10:30 to Fri 11:45',
      ),
    );
    await expect(live).toHaveTextContent('1:1 with Sam dropped.');
  },
};

/** Moving past the last day of the week shows the next week, and Escape puts the event back. */
export const KeyboardCancel: Story = {
  play: async ({ canvas, canvasElement }) => {
    eventButton(canvasElement, 'freeze').focus();
    await userEvent.keyboard('{Enter}{ArrowDown}');
    await expect(canvas.getByTestId('log')).toHaveTextContent('none');
    eventButton(canvasElement, 'standup-15').focus();
    await userEvent.keyboard('{Enter}{ArrowRight}{ArrowRight}{ArrowRight}');
    await waitFor(() =>
      expect(canvas.getByText(/^18\s*–\s*24 January 2027$/)).toBeVisible(),
    );
    await waitFor(() =>
      expect(document.activeElement).toBe(
        eventButton(canvasElement, 'standup-15'),
      ),
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(canvas.getByText(/^11\s*–\s*17 January 2027$/)).toBeVisible(),
    );
    await expect(
      canvasElement.querySelector('[aria-live="assertive"]'),
    ).toHaveTextContent(
      'Move cancelled. Stand-up, 09:00 to 09:30, Friday 15 January.',
    );
    await expect(canvas.getByTestId('log')).toHaveTextContent('none');
  },
};
