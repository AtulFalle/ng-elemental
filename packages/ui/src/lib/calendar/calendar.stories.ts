import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElCalendar, ElCalendarDay } from './calendar';

const MARCH = new Date(2026, 2, 1);
const box = 'max-width: 22rem';

const day = (grid: HTMLElement, n: number) =>
  within(grid).getByRole('gridcell', { name: String(n) });
const picked = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll('[role="gridcell"][aria-selected="true"]'),
  ).map((cell) => cell.textContent?.trim());

/** Nightly prices for the booking story; booked nights have none. */
const PRICES: Record<number, number> = {
  3: 118,
  4: 118,
  5: 132,
  10: 96,
  11: 96,
  12: 104,
  17: 110,
  18: 110,
  19: 125,
  24: 99,
  25: 99,
  26: 140,
};
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const meta: Meta<ElCalendar> = {
  title: 'Components/Calendar',
  component: ElCalendar,
  args: { mode: 'single', months: 1, navigation: true, locale: 'en-US' },
  argTypes: {
    mode: { control: 'select', options: ['single', 'multiple', 'range'] },
    months: { control: { type: 'number', min: 1, max: 3 } },
    navigation: { control: 'boolean' },
    locale: { control: 'text' },
  },
  render: (args) => ({
    props: { ...args, month: MARCH, value: null },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="${box}">
      <el-calendar [mode]="mode" [months]="months" [navigation]="navigation" [locale]="locale" [(month)]="month" [(value)]="value" />
      <p data-testid="out">{{ value ? value.toDateString() : 'none' }}</p>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElCalendar>;

/** One date. Clicking a day sets `value`; today is marked with a ring and `aria-current`. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const grid = canvas.getByRole('grid', { name: 'March 2026' });
    await userEvent.click(day(grid, 14));
    await expect(canvas.getByTestId('out')).toHaveTextContent(
      'Sat Mar 14 2026',
    );
    await expect(picked(canvasElement)).toEqual(['14']);
    await expect(grid).not.toHaveAttribute('aria-multiselectable');
    // The visible month and year start the buttons' names, so voice control can say "click March".
    await expect(
      canvas.getByRole('button', { name: 'March, choose month' }),
    ).toHaveTextContent('March');
    await expect(
      canvas.getByRole('button', { name: '2026, choose year' }),
    ).toHaveTextContent('2026');

    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(
      canvas.getByRole('grid', { name: 'April 2026' }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Previous month' }),
    );
    await expect(
      canvas.getByRole('grid', { name: 'March 2026' }),
    ).toBeVisible();
  },
};

/** Several dates: each click adds or removes one. */
export const Multiple: Story = {
  render: () => ({
    props: { month: MARCH, values: [] as Date[] },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="${box}">
      <el-calendar mode="multiple" locale="en-US" [month]="month" [(values)]="values" />
      <p data-testid="out">{{ values.length }} days</p>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const grid = canvas.getByRole('grid', { name: 'March 2026' });
    await expect(grid).toHaveAttribute('aria-multiselectable', 'true');
    await userEvent.click(day(grid, 3));
    await userEvent.click(day(grid, 10));
    await userEvent.click(day(grid, 17));
    await expect(canvas.getByTestId('out')).toHaveTextContent('3 days');
    await userEvent.click(day(grid, 10));
    await expect(picked(canvasElement)).toEqual(['3', '17']);
    await expect(canvas.getByTestId('out')).toHaveTextContent('2 days');
  },
};

/** A range over two months: first click is the start, second the end, days between are tinted. */
export const RangeTwoMonths: Story = {
  name: 'Range over two months',
  render: () => ({
    props: { month: MARCH, range: { start: null, end: null } },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="max-width: 40rem">
      <el-calendar mode="range" locale="en-US" [months]="2" [(month)]="month" [(range)]="range" />
      <p data-testid="out">{{ range.start?.getDate() ?? '-' }} to {{ range.end?.getDate() ?? '-' }}</p>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const march = canvas.getByRole('grid', { name: 'March 2026' });
    const april = canvas.getByRole('grid', { name: 'April 2026' });
    await userEvent.click(day(march, 28));
    await userEvent.hover(day(april, 3));
    await waitFor(() =>
      expect(day(april, 2)).toHaveClass('el-calendar__day--in-range'),
    );
    await userEvent.click(day(april, 3));
    await expect(canvas.getByTestId('out')).toHaveTextContent('28 to 3');
    await expect(day(march, 30)).toHaveClass('el-calendar__day--in-range');
    await expect(day(march, 28)).toHaveClass('el-calendar__day--range-start');
    await expect(day(april, 3)).toHaveClass('el-calendar__day--range-end');
    await expect(canvasElement.querySelectorAll('[role="grid"]')).toHaveLength(
      2,
    );

    // Both months move together.
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(
      canvas.getByRole('grid', { name: 'April 2026' }),
    ).toBeVisible();
    await expect(canvas.getByRole('grid', { name: 'May 2026' })).toBeVisible();
  },
};

/**
 * The grid keyboard pattern: arrows move a day or a week, Home and End go to the start and end
 * of the week, Page Up and Page Down change the month (with Shift, the year), Enter picks.
 */
export const Keyboard: Story = {
  render: () => ({
    props: { month: MARCH, value: new Date(2026, 2, 11) },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="${box}">
      <button type="button">Before</button>
      <el-calendar locale="en-US" [navigation]="false" [month]="month" [(value)]="value" />
      <p data-testid="out">{{ value?.toDateString() }}</p>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const focusedDay = () =>
      (
        canvasElement.ownerDocument.activeElement as HTMLElement
      ).textContent?.trim();
    canvas.getByRole('button', { name: 'Before' }).focus();
    // Month and year buttons, then the grid.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    // The picked day holds the one tab stop.
    await expect(focusedDay()).toBe('11');

    await userEvent.keyboard('{ArrowRight}');
    await expect(focusedDay()).toBe('12');
    await userEvent.keyboard('{ArrowDown}');
    await expect(focusedDay()).toBe('19');
    await userEvent.keyboard('{Home}');
    await expect(focusedDay()).toBe('15');
    await userEvent.keyboard('{End}');
    await expect(focusedDay()).toBe('21');
    await userEvent.keyboard('{PageDown}');
    await waitFor(() =>
      expect(canvas.getByRole('grid', { name: 'April 2026' })).toBeVisible(),
    );
    await waitFor(() => expect(focusedDay()).toBe('21'));
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await waitFor(() =>
      expect(canvas.getByRole('grid', { name: 'April 2027' })).toBeVisible(),
    );
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByTestId('out')).toHaveTextContent(
      'Wed Apr 21 2027',
    );
  },
};

/** In right-to-left pages the left arrow moves to the next day, as the days run right to left. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    props: { month: MARCH, value: new Date(2026, 2, 11) },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div dir="rtl" style="${box}">
      <el-calendar locale="ar-EG-u-nu-latn" [(month)]="month" [(value)]="value" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const start = canvasElement.querySelector(
      '.el-calendar__day[tabindex="0"]',
    ) as HTMLElement;
    start.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() =>
      expect(
        (
          canvasElement.ownerDocument.activeElement as HTMLElement
        ).textContent?.trim(),
      ).toBe('12'),
    );
  },
};

/** A day template shows the nightly price; weekends are blocked with `dateDisabled`. */
export const DayTemplate: Story = {
  name: 'Day template and blocked days',
  render: () => ({
    props: { month: MARCH, value: null, prices: PRICES, isWeekend },
    moduleMetadata: { imports: [ElCalendar, ElCalendarDay] },
    template: `<div style="max-width: 26rem">
      <el-calendar locale="en-US" [(month)]="month" [(value)]="value" [dateDisabled]="isWeekend">
        <ng-template elCalendarDay let-day let-disabled="disabled">
          @if (!disabled && prices[day.getDate()]) { €{{ prices[day.getDate()] }} }
        </ng-template>
      </el-calendar>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const grid = canvas.getByRole('grid', { name: 'March 2026' });
    await expect(day(grid, 7)).toBeDisabled();
    await expect(day(grid, 8)).toBeDisabled();
    const tuesday = within(grid).getByRole('gridcell', { name: /^3\s*€118$/ });
    await userEvent.click(tuesday);
    await expect(tuesday).toHaveAttribute('aria-selected', 'true');
  },
};

/** Month names, weekday names and the first day of the week come from the locale. */
export const Locales: Story = {
  render: () => ({
    props: { month: MARCH },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 2rem">
      <div style="width: 18rem" data-testid="us"><el-calendar locale="en-US" [navigation]="false" [month]="month" /></div>
      <div style="width: 18rem" data-testid="de"><el-calendar locale="de-DE" [navigation]="false" [month]="month" /></div>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const headers = (id: string) =>
      within(canvas.getByTestId(id))
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent?.trim());
    await expect(headers('us')[0]).toBe('Sun');
    await expect(headers('de')[0]).toMatch(/^Mo/);
    await expect(
      within(canvas.getByTestId('de')).getByRole('grid', { name: 'März 2026' }),
    ).toBeVisible();
  },
};

/** `min` and `max` block days and the arrows that would leave the allowed months. */
export const MinMax: Story = {
  name: 'Min and max',
  render: () => ({
    props: {
      month: MARCH,
      min: new Date(2026, 2, 10),
      max: new Date(2026, 3, 20),
    },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="${box}"><el-calendar locale="en-US" [(month)]="month" [min]="min" [max]="max" /></div>`,
  }),
  play: async ({ canvas }) => {
    const grid = canvas.getByRole('grid', { name: 'March 2026' });
    await expect(day(grid, 9)).toBeDisabled();
    await expect(day(grid, 10)).toBeEnabled();
    await expect(
      canvas.getByRole('button', { name: 'Previous month' }),
    ).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(
      canvas.getByRole('button', { name: 'Next month' }),
    ).toBeDisabled();
  },
};

/** At 320 px two months stack. */
export const Narrow: Story = {
  render: () => ({
    props: { month: MARCH },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="width: 320px"><el-calendar locale="en-US" mode="range" [months]="2" [month]="month" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const [first, second] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-calendar__month'),
    );
    await expect(second.getBoundingClientRect().top).toBeGreaterThan(
      first.getBoundingClientRect().bottom - 1,
    );
    const calendar = canvasElement.querySelector('el-calendar') as HTMLElement;
    await expect(calendar.scrollWidth).toBeLessThanOrEqual(320);
  },
};

/** Disabled: nothing can be picked or focused. */
export const Disabled: Story = {
  render: () => ({
    props: { month: MARCH },
    moduleMetadata: { imports: [ElCalendar] },
    template: `<div style="${box}"><el-calendar locale="en-US" disabled [month]="month" /></div>`,
  }),
  play: async ({ canvas }) => {
    const grid = canvas.getByRole('grid', { name: 'March 2026' });
    await expect(day(grid, 14)).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Next month' }),
    ).toBeDisabled();
  },
};
