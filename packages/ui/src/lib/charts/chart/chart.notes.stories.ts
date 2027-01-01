import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, within } from 'storybook/test';
import { ElChart, type ElChartAnnotation } from './chart';
import {
  invoices,
  paid,
  paidAndOverdue,
  euro,
  type ChartArgs,
  plotOf,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Notes and label buttons',
};

export default meta;
type Story = StoryObj<ChartArgs>;

// Notes pinned to points, and category labels as buttons.
const invoiceNotes: ElChartAnnotation[] = [
  { at: 'Mar', series: 'paid', title: 'Reminder emails', text: 'Automatic reminders started on 3 March.' },
  { at: 'May', title: 'Price change', text: 'Plans went up 10%.' },
];
const onNoteEdit = fn();
const onNoteDelete = fn();
const onAxisLabel = fn();

const notesRender = (dir = 'ltr', editable = true) => () => ({
  props: {
    data: invoices.slice(0, 6),
    series: paidAndOverdue,
    euro,
    notes: invoiceNotes,
    editable,
    onNoteEdit,
    onNoteDelete,
    onAxisLabel,
    dir,
  },
  moduleMetadata: { imports: [ElChart] },
  template: `<div [attr.dir]="dir" style="max-width: 40rem">
    <el-chart label="Paid and overdue invoices, January to June" [data]="data" [series]="series"
      xKey="month" xLabel="Month" [valueFormat]="euro" [animate]="false" [showTable]="true"
      [annotations]="notes" [annotationsEditable]="editable" axisLabelButtons
      (annotationEdit)="onNoteEdit($event)" (annotationDelete)="onNoteDelete($event)"
      (axisLabelClick)="onAxisLabel($event)" />
  </div>`,
});

export const Annotations: Story = {
  name: 'Annotations: numbered pins that open a note',
  render: notesRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    onNoteEdit.mockClear();
    onNoteDelete.mockClear();
    const pin = () => canvas.getByRole('button', { name: 'Note 1: Reminder emails, Mar' });
    await step('Each note is a 24 px pin named by its title and where it is', async () => {
      await expect(pin()).toHaveAttribute('aria-expanded', 'false');
      await expect(canvas.getByRole('button', { name: 'Note 2: Price change, May' })).toBeInTheDocument();
      const box = pin().getBoundingClientRect();
      await expect(box.width).toBeGreaterThanOrEqual(24);
      await expect(box.height).toBeGreaterThanOrEqual(24);
    });
    await step('The notes are in the description and the data table', async () => {
      const plot = plotOf(canvasElement);
      const ids = (plot.getAttribute('aria-describedby') ?? '').split(' ');
      const notes = ids.map((id) => canvasElement.ownerDocument.getElementById(id)?.textContent ?? '').join(' ');
      await expect(notes).toContain(
        'Notes: 1. Reminder emails at Mar: Automatic reminders started on 3 March.; 2. Price change at May: Plans went up 10%..',
      );
      const table = canvas.getByRole('table', { name: /notes$/ });
      await expect(table).toHaveTextContent('1. Reminder emails');
      await expect(table).toHaveTextContent('Plans went up 10%.');
    });
    await step('A click opens the note', async () => {
      await userEvent.click(pin());
      await expect(pin()).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByRole('group', { name: 'Reminder emails' })).toHaveTextContent(
        'Automatic reminders started on 3 March.',
      );
    });
    await step('Edit emits the note; Escape closes it and returns to the pin', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
      await expect(onNoteEdit).toHaveBeenLastCalledWith({ index: 0, annotation: invoiceNotes[0] });
      await userEvent.keyboard('{Escape}');
      await expect(pin()).toHaveAttribute('aria-expanded', 'false');
      await expect(pin()).toHaveFocus();
    });
    await step('Delete emits the note and moves focus to the plot', async () => {
      await userEvent.keyboard('{Enter}');
      await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
      await expect(onNoteDelete).toHaveBeenLastCalledWith({ index: 0, annotation: invoiceNotes[0] });
      await expect(plotOf(canvasElement)).toHaveFocus();
    });
  },
};

export const AnnotationsReadOnly: Story = {
  name: 'Annotations: read only, right to left',
  render: notesRender('rtl', false),
  play: async ({ canvas, userEvent }) => {
    const pin = canvas.getByRole('button', { name: 'Note 2: Price change, May' });
    await userEvent.click(pin);
    await expect(canvas.getByRole('group', { name: 'Price change' })).toHaveTextContent('Plans went up 10%.');
    await expect(canvas.queryByRole('button', { name: 'Edit' })).toBeNull();
  },
};

export const AxisLabelButtons: Story = {
  name: 'Axis labels as buttons: one tab stop, arrow keys between them',
  render: notesRender(),
  play: async ({ canvas, userEvent, step }) => {
    onAxisLabel.mockClear();
    const group = canvas.getByRole('group', { name: 'Month' });
    const buttons = () => Array.from(group.querySelectorAll('button')) as HTMLElement[];
    await step('Only the first label is in the tab order', async () => {
      await expect(buttons()).toHaveLength(6);
      await expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1);
      await expect(buttons()[0]).toHaveAttribute('tabindex', '0');
    });
    await step('Arrow keys move along the axis, Enter presses the label', async () => {
      buttons()[0].focus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Mar' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(onAxisLabel).toHaveBeenLastCalledWith({ index: 2, x: 'Mar' });
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('button', { name: 'Jun' })).toHaveFocus();
      await expect(canvas.getByRole('button', { name: 'Jun' })).toHaveAttribute('tabindex', '0');
    });
    await step('The arrow keys start from the label that has focus', async () => {
      canvas.getByRole('button', { name: 'Mar' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Apr' })).toHaveFocus();
    });
    await step('A click works too, and the hit area is at least 24 px tall', async () => {
      const feb = canvas.getByRole('button', { name: 'Feb' });
      await userEvent.click(feb);
      await expect(onAxisLabel).toHaveBeenLastCalledWith({ index: 1, x: 'Feb' });
      const before = getComputedStyle(feb, '::before');
      const height = feb.getBoundingClientRect().height + 2 * Math.abs(parseFloat(before.top));
      await expect(height).toBeGreaterThanOrEqual(24);
    });
  },
};

const onLabelClick = fn();

/** `labelButtons`: value labels of bars and point labels of lines are buttons that emit `labelClick`. */
export const LabelButtons: Story = {
  name: 'Data labels as buttons',
  render: () => ({
    props: {
      data: invoices.slice(0, 6),
      paid,
      overdue: [{ key: 'overdue', label: 'Overdue' }],
      euro,
      onLabelClick,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
      <el-chart data-testid="bars" label="Invoices paid (sample data)" [data]="data" [series]="paid"
        xKey="month" [valueFormat]="euro" valueLabels="outside" labelButtons [animate]="false"
        (labelClick)="onLabelClick($event)" />
      <el-chart data-testid="line" label="Invoices overdue (sample data)" [data]="data" [series]="overdue"
        type="line" xKey="month" [valueFormat]="euro" pointLabels labelButtons [animate]="false" [height]="160"
        (labelClick)="onLabelClick($event)" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    onLabelClick.mockClear();
    const bars = canvasElement.querySelector('[data-testid="bars"]') as HTMLElement;

    await step('Each value label is a button named by series, month and value', async () => {
      const group = canvas.getByRole('group', { name: 'Invoices paid (sample data), value labels' });
      const buttons = within(group).getAllByRole('button');
      await expect(buttons).toHaveLength(6);
      await expect(buttons[2]).toHaveAccessibleName('Paid, Mar: €5,100');
      await expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    });

    await step('The hit area is at least 24 × 24 px', async () => {
      const button = canvas.getByRole('button', { name: 'Paid, Jan: €4,200' });
      const before = getComputedStyle(button, '::before');
      await expect(parseFloat(before.width)).toBeGreaterThanOrEqual(24);
      await expect(parseFloat(before.height)).toBeGreaterThanOrEqual(24);
    });

    await step('Tab from the plot reaches the labels; arrow keys move between them', async () => {
      (bars.querySelector('.el-chart__plot') as HTMLElement).focus();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Paid, Jan: €4,200' })).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Paid, Mar: €5,100' })).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('button', { name: 'Paid, Jun: €6,100' })).toHaveFocus();
    });

    await step('Enter emits labelClick with the point and the text, and keeps the tab stop', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(onLabelClick).toHaveBeenLastCalledWith({
        key: 'paid',
        index: 5,
        x: 'Jun',
        value: 6100,
        text: '€6,100',
        total: false,
      });
      await expect(canvas.getByRole('button', { name: 'Paid, Jun: €6,100' })).toHaveAttribute('tabindex', '0');
    });

    await step('A click on a point label emits it too, and the plot does not take the click', async () => {
      const group = canvas.getByRole('group', { name: 'Invoices overdue (sample data), point labels' });
      const last = within(group).getAllByRole('button').at(-1) as HTMLElement;
      await expect(last).toHaveAccessibleName('Overdue, Jun: €510');
      await userEvent.click(last);
      await expect(onLabelClick).toHaveBeenLastCalledWith(
        expect.objectContaining({ key: 'overdue', x: 'Jun', value: 510, text: '€510' }),
      );
    });

    await step('With labelButtons no label set is hidden from screen readers', async () => {
      await expect(
        canvasElement.querySelectorAll('.el-chart__labels[aria-hidden="true"]'),
      ).toHaveLength(0);
    });
  },
};
