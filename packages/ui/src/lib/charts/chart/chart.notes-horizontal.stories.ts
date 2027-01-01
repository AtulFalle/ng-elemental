import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn } from 'storybook/test';
import { ElChart, type ElChartAnnotation } from './chart';
import {
  type ChartArgs,
  chartMeta,
  euro,
  plotOf,
  regions,
  revenue,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Notes and label buttons/Horizontal bars',
};

export default meta;
type Story = StoryObj<ChartArgs>;

// Notes and category buttons on horizontal bars. The last region has the longest name, which wraps.
const regionNotes: ElChartAnnotation[] = [
  { at: 'Nordics', title: 'New office', text: 'Stockholm opened in March.' },
  {
    at: 'Southern Europe and the Mediterranean',
    title: 'Partner change',
    text: 'Resellers moved to direct billing.',
  },
];
const onNoteEdit = fn();
const onNoteDelete = fn();
const onAxisLabel = fn();

const horizontalRender =
  (dir = 'ltr', width = '40rem') =>
  () => ({
    props: {
      data: regions,
      series: revenue,
      euro,
      notes: regionNotes,
      onNoteEdit,
      onNoteDelete,
      onAxisLabel,
      dir,
      width,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div [attr.dir]="dir" [style.max-width]="width">
      <el-chart label="Revenue per region, 2026 (sample data)" [data]="data" [series]="series"
        xKey="region" xLabel="Region" orientation="horizontal" [height]="260"
        [valueFormat]="euro" [animate]="false" [showTable]="true"
        [annotations]="notes" annotationsEditable axisLabelButtons
        (annotationEdit)="onNoteEdit($event)" (annotationDelete)="onNoteDelete($event)"
        (axisLabelClick)="onAxisLabel($event)" />
    </div>`,
  });

/** True when two boxes overlap. */
function overlaps(a: DOMRect, b: DOMRect): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

export const HorizontalAnnotations: Story = {
  name: 'Annotations on horizontal bars: pins at the start of their row',
  render: horizontalRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    onNoteEdit.mockClear();
    onNoteDelete.mockClear();
    const pin = () =>
      canvas.getByRole('button', { name: 'Note 1: New office, Nordics' });
    const last = () =>
      canvas.getByRole('button', {
        name: 'Note 2: Partner change, Southern Europe and the Mediterranean',
      });
    await step('Each pin is 24 px, inside the plot, on its row', async () => {
      const plot = plotOf(canvasElement).getBoundingClientRect();
      for (const [button, name] of [
        [pin(), 'Nordics'],
        [last(), 'Southern Europe and the Mediterranean'],
      ] as const) {
        const box = button.getBoundingClientRect();
        await expect(box.width).toBeGreaterThanOrEqual(24);
        await expect(box.height).toBeGreaterThanOrEqual(24);
        await expect(box.left).toBeGreaterThanOrEqual(plot.left);
        await expect(box.left - plot.left).toBeLessThan(8);
        const label = canvas
          .getByRole('button', { name })
          .getBoundingClientRect();
        const centre = (box.top + box.bottom) / 2;
        await expect(
          Math.abs(centre - (label.top + label.bottom) / 2),
        ).toBeLessThan(3);
      }
    });
    await step(
      'The pins never cover the category names, even the wrapped one',
      async () => {
        const names = Array.from(
          canvasElement.querySelectorAll<HTMLElement>(
            '.el-chart__y-label-text',
          ),
        ).map((name) => name.getBoundingClientRect());
        const longest = names[names.length - 1];
        await expect(longest.height).toBeGreaterThan(names[0].height);
        for (const button of [pin(), last()]) {
          const box = button.getBoundingClientRect();
          for (const name of names) {
            await expect(overlaps(box, name)).toBe(false);
          }
        }
      },
    );
    await step(
      'The notes are in the description and the data table',
      async () => {
        const plot = plotOf(canvasElement);
        const ids = (plot.getAttribute('aria-describedby') ?? '').split(' ');
        const text = ids
          .map(
            (id) =>
              canvasElement.ownerDocument.getElementById(id)?.textContent ?? '',
          )
          .join(' ');
        await expect(text).toContain(
          'Notes: 1. New office at Nordics: Stockholm opened in March.; 2. Partner change at Southern Europe and the Mediterranean: Resellers moved to direct billing..',
        );
        const table = canvas.getByRole('table', { name: /notes$/ });
        await expect(table).toHaveTextContent('1. New office');
        await expect(table).toHaveTextContent(
          'Resellers moved to direct billing.',
        );
      },
    );
    await step(
      'A click opens the note; Edit emits it; Escape returns to the pin',
      async () => {
        await userEvent.click(pin());
        await expect(pin()).toHaveAttribute('aria-expanded', 'true');
        await expect(
          canvas.getByRole('group', { name: 'New office' }),
        ).toHaveTextContent('Stockholm opened in March.');
        await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
        await expect(onNoteEdit).toHaveBeenLastCalledWith({
          index: 0,
          annotation: regionNotes[0],
        });
        await userEvent.keyboard('{Escape}');
        await expect(pin()).toHaveAttribute('aria-expanded', 'false');
        await expect(pin()).toHaveFocus();
      },
    );
    await step(
      'Delete emits the note and moves focus to the plot',
      async () => {
        await userEvent.click(last());
        await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
        await expect(onNoteDelete).toHaveBeenLastCalledWith({
          index: 1,
          annotation: regionNotes[1],
        });
        await expect(plotOf(canvasElement)).toHaveFocus();
      },
    );
  },
};

export const HorizontalAnnotationsRtl: Story = {
  name: 'Annotations on horizontal bars: right to left',
  render: horizontalRender('rtl'),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const plot = plotOf(canvasElement).getBoundingClientRect();
    const pin = canvas.getByRole('button', {
      name: 'Note 1: New office, Nordics',
    });
    const box = pin.getBoundingClientRect();
    // The pins sit at the right edge, where the category names are in RTL.
    await expect(box.right).toBeLessThanOrEqual(plot.right);
    await expect(plot.right - box.right).toBeLessThan(8);
    await userEvent.click(pin);
    const card = canvas
      .getByRole('group', { name: 'New office' })
      .getBoundingClientRect();
    await expect(card.left).toBeGreaterThanOrEqual(plot.left);
  },
};

export const HorizontalAxisLabelButtons: Story = {
  name: 'Category names as buttons on horizontal bars: ↑ and ↓ between them',
  render: horizontalRender(),
  play: async ({ canvas, userEvent, step }) => {
    onAxisLabel.mockClear();
    const group = canvas.getByRole('group', { name: 'Region' });
    const buttons = () =>
      Array.from(group.querySelectorAll('button')) as HTMLElement[];
    await step(
      'The names are buttons, and only the first is in the tab order',
      async () => {
        await expect(buttons().map((b) => b.textContent?.trim())).toEqual(
          regions.map((r) => r.region),
        );
        await expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1);
        await expect(buttons()[0]).toHaveAttribute('tabindex', '0');
      },
    );
    await step('Down and Up move between them, Enter presses one', async () => {
      buttons()[0].focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await expect(
        canvas.getByRole('button', { name: 'Benelux' }),
      ).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(canvas.getByRole('button', { name: 'DACH' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(onAxisLabel).toHaveBeenLastCalledWith({
        index: 1,
        x: 'DACH',
      });
      await expect(
        canvas.getByRole('button', { name: 'DACH' }),
      ).toHaveAttribute('tabindex', '0');
    });
    await step(
      'Left and Right do nothing here; Home and End go to the ends',
      async () => {
        await userEvent.keyboard('{ArrowRight}');
        await expect(
          canvas.getByRole('button', { name: 'DACH' }),
        ).toHaveFocus();
        await userEvent.keyboard('{End}');
        await expect(
          canvas.getByRole('button', {
            name: 'Southern Europe and the Mediterranean',
          }),
        ).toHaveFocus();
        await userEvent.keyboard('{Home}');
        await expect(
          canvas.getByRole('button', { name: 'Nordics' }),
        ).toHaveFocus();
      },
    );
    await step(
      'A click works too, and each button is at least 24 px tall',
      async () => {
        const benelux = canvas.getByRole('button', { name: 'Benelux' });
        await userEvent.click(benelux);
        await expect(onAxisLabel).toHaveBeenLastCalledWith({
          index: 2,
          x: 'Benelux',
        });
        for (const button of buttons()) {
          await expect(
            button.getBoundingClientRect().height,
          ).toBeGreaterThanOrEqual(24);
        }
      },
    );
  },
};

export const HorizontalAnnotationsNarrow: Story = {
  name: 'Annotations on horizontal bars: an open note stays inside a 320 px chart',
  render: horizontalRender('ltr', '320px'),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const plot = plotOf(canvasElement).getBoundingClientRect();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Note 1: New office, Nordics' }),
    );
    const card = canvas
      .getByRole('group', { name: 'New office' })
      .getBoundingClientRect();
    await expect(card.left).toBeGreaterThanOrEqual(plot.left);
    await expect(card.right).toBeLessThanOrEqual(plot.right + 1);
  },
};
