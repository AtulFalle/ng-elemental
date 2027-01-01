import { computed, signal } from '@angular/core';
import type { ElChartBand } from '../core/scale';
import type {
  ElChartAnnotation,
  ElChartAnnotationEvent,
  ElChartReferenceAxis,
  ResolvedSeries,
} from './chart-types';

/** Distance from the start edge of the plot to the centre of a pin on a horizontal chart: half a pin and a gap. */
const SIDE_PIN_INSET = 14;
/** Half the width of a pin. */
const PIN_RADIUS = 12;

/** What the notes read from the chart. */
export interface ChartNotesHost {
  readonly annotations: () => readonly ElChartAnnotation[];
  readonly horizontal: () => boolean;
  readonly width: () => number;
  readonly height: () => number;
  readonly series: () => readonly ResolvedSeries[];
  readonly bands: () => readonly ElChartBand[];
  readonly categoryPosition: (value: unknown) => number | null;
  /** Index on screen of the row whose x value is `at`, or -1. */
  readonly rowIndexAt: (at: unknown) => number;
  readonly topValue: (i: number, si: number) => number | null;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly barSlot: (
    band: ElChartBand,
    si: number,
  ) => { start: number; size: number };
  readonly valueText: (value: unknown, axis: ElChartReferenceAxis) => string;
  readonly host: () => HTMLElement;
  readonly plot: () => HTMLElement | undefined;
  readonly emit: (
    action: 'edit' | 'delete',
    event: ElChartAnnotationEvent,
  ) => void;
}

/**
 * Notes pinned to points of `el-chart`: numbered pins that open the note,
 * and the notes as table rows and one sentence for screen readers.
 */
export class ChartNotes {
  constructor(private readonly chart: ChartNotesHost) {}

  /** The note that is open, by index in `annotations`. */
  readonly open = signal<number | null>(null);

  /**
   * Numbered pins of the notes on screen: at their point or at the top of the
   * plot on a vertical chart, at the start of their row on a horizontal one.
   */
  readonly pins = computed(() => {
    const chart = this.chart;
    const notes = chart.annotations();
    if (!notes.length) {
      return [];
    }
    if (chart.horizontal()) {
      return this.sidePins();
    }
    const width = chart.width();
    const height = chart.height();
    const series = chart.series();
    return notes.flatMap((note, id) => {
      let x = chart.categoryPosition(note.at);
      if (x === null) {
        return [];
      }
      const i = chart.rowIndexAt(note.at);
      let y = 0;
      if (i >= 0) {
        let si = note.series
          ? series.findIndex((s) => s.key === note.series)
          : -1;
        if (si < 0) {
          si = series.findIndex((_, k) => chart.topValue(i, k) !== null);
        }
        const v = si >= 0 ? chart.topValue(i, si) : null;
        if (v !== null) {
          y = chart.scaleOf(si)(v);
          const band = chart.bands()[i];
          if (series[si]?.type === 'bar' && band) {
            // On grouped bars the pin sits on its own bar, not between them.
            const slot = chart.barSlot(band, si);
            x = slot.start + slot.size / 2;
          }
        }
      }
      const top = Math.min(Math.max(0, y), height);
      const at = chart.valueText(note.at, 'x');
      return [
        {
          id,
          number: id + 1,
          title: note.title,
          text: note.text ?? '',
          at,
          label: `Note ${id + 1}: ${note.title}, ${at}`,
          percent: (x / width) * 100,
          inset: null,
          room: null,
          top,
          // Near the top the note opens below its pin; past the middle it opens towards the start.
          below: top < height / 2,
          flip: x > width / 2,
        },
      ];
    });
  });

  /**
   * Pins of a horizontal chart, in a column at the start edge of the plot
   * (the right edge in RTL), each centred on its row. Inside the plot, they
   * never cover the category names, however long those wrap.
   */
  private sidePins() {
    const chart = this.chart;
    const width = chart.width();
    const height = chart.height();
    return chart.annotations().flatMap((note, id) => {
      const y = chart.categoryPosition(note.at);
      if (y === null) {
        return [];
      }
      const top = Math.min(Math.max(0, y), height);
      const at = chart.valueText(note.at, 'x');
      return [
        {
          id,
          number: id + 1,
          title: note.title,
          text: note.text ?? '',
          at,
          label: `Note ${id + 1}: ${note.title}, ${at}`,
          percent: null,
          inset: `${SIDE_PIN_INSET}px`,
          // The note opens from the pin towards the end and may use the rest of the plot's width.
          room: Math.max(0, width - SIDE_PIN_INSET + PIN_RADIUS),
          top,
          // The note opens towards the end, below its pin in the top half and above it in the bottom half.
          below: top < height / 2,
          flip: false,
        },
      ];
    });
  }

  /** Each note as table cells: its number and title, where, and its text. */
  readonly rows = computed(() =>
    this.chart
      .annotations()
      .map((note, id) => [
        `${id + 1}. ${note.title}`,
        this.chart.valueText(note.at, 'x'),
        note.text ?? '',
      ]),
  );

  /** The notes in one sentence each, read with the chart's description. */
  readonly description = computed(() => {
    const rows = this.rows();
    if (!rows.length) {
      return '';
    }
    const items = rows.map(
      ([title, at, text]) => `${title} at ${at}${text ? `: ${text}` : ''}`,
    );
    return `Notes: ${items.join('; ')}.`;
  });

  onPinClick(event: MouseEvent, id: number): void {
    event.stopPropagation();
    this.open.update((open) => (open === id ? null : id));
  }

  onNoteKeydown(event: KeyboardEvent, id: number): void {
    // The plot's keys stay with the plot; Escape closes the note and returns to its pin.
    event.stopPropagation();
    if (event.key === 'Escape' && this.open() === id) {
      event.preventDefault();
      this.open.set(null);
      this.chart
        .host()
        .querySelector<HTMLElement>(`[data-el-chart-pin="${id}"]`)
        ?.focus();
    }
  }

  onNoteAction(event: MouseEvent, id: number, action: 'edit' | 'delete'): void {
    event.stopPropagation();
    const annotation = this.chart.annotations()[id];
    if (!annotation) {
      return;
    }
    this.chart.emit(action, { index: id, annotation });
    if (action === 'delete') {
      this.open.set(null);
      this.chart.plot()?.focus();
    }
  }
}
