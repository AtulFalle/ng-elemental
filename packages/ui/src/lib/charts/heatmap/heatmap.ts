import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import { ElChartTable } from '../core/chart-table';
import { ElChartTooltip, type ElChartTooltipRow } from '../core/chart-tooltip';
import { chartColor } from '../core/scale';

/** One day of a contribution calendar. */
export interface ElHeatmapDay {
  /** The day as `YYYY-MM-DD`. */
  readonly date: string;
  /** The count or amount for the day. `null` or a missing day reads "No data". */
  readonly value: number | null;
}

/** Formats a value for the tooltip, the announcements, the table and the cell labels. */
export type ElHeatmapFormat = (value: number) => string;

/** The first day of each calendar column: 0 for Sunday, 1 for Monday. */
export type ElHeatmapWeekStart = 0 | 1;

interface Cell {
  /** Row and column in the drawn grid. */
  readonly r: number;
  readonly c: number;
  /** False for calendar days before the first or after the last day: drawn as a gap. */
  readonly inside: boolean;
  readonly value: number | null;
  /** 0 for no value or the lowest; 1 to levels - 1 for the colour steps. */
  readonly level: number;
  /** "Tue, 09:00" or "Wednesday, 12 March 2026". */
  readonly heading: string;
  /** `YYYY-MM-DD` in a calendar. */
  readonly date: string | null;
}

interface Grid {
  readonly rowLabels: readonly string[];
  /** One per column; empty where a calendar column starts no month. */
  readonly columnLabels: readonly string[];
  readonly cells: readonly (readonly Cell[])[];
}

const DAY = 86_400_000;

let nextHeatmapId = 0;

/**
 * Values on a grid of rows and columns as colour steps from light to dark, such as
 * sign-ups by weekday and hour. Given `days`, it draws a contribution calendar instead:
 * one column per week, one row per weekday. The arrow keys move between cells, and the
 * data is also a table.
 */
@Component({
  selector: 'el-heatmap',
  imports: [ElChartTable, ElChartTooltip],
  templateUrl: './heatmap.html',
  styleUrl: './heatmap.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-heatmap',
    role: 'figure',
    '[class.el-heatmap--calendar]': 'calendar()',
    '[attr.aria-label]': 'label()',
    '[style.--el-heatmap-columns]': 'grid().columnLabels.length',
    '[style.--el-heatmap-color]': 'color() || defaultColor',
  },
})
export class ElHeatmap {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** What the chart shows, e.g. "Sign-ups by weekday and hour". The accessible name. */
  readonly label = input.required<string>();
  /** Row names, top to bottom. */
  readonly rows = input<readonly string[]>([]);
  /** Column names, in reading order. */
  readonly columns = input<readonly string[]>([]);
  /** One array per row, one value per column. `null` reads "No data". */
  readonly values = input<readonly (readonly (number | null)[])[]>([]);
  /** Days for a contribution calendar. When set, rows, columns and values are not used. */
  readonly days = input<readonly ElHeatmapDay[] | null>(null);
  /** The first weekday of each calendar column. */
  readonly weekStart = input<ElHeatmapWeekStart, unknown>(1, {
    transform: (v: unknown) => (Number(v) === 0 ? 0 : 1),
  });
  /** Number of colour steps, the empty step included, from 3 to 9. */
  readonly levels = input(5, { transform: numberAttribute });
  /** Any CSS colour for the darkest step. Defaults to `--el-color-chart-1`. */
  readonly color = input('');
  /** What a value is, e.g. "Contributions". Names the value in the tooltip and the table. */
  readonly valueLabel = input('Value');
  /** Header of the row names in the table, e.g. "Weekday". */
  readonly rowHeader = input('');
  readonly valueFormat = input<ElHeatmapFormat | null>(null);
  /** Writes each value in its cell. Grid only; calendar cells are too small. */
  readonly cellLabels = input(false, { transform: booleanAttribute });
  /** Shows the "Less … More" key under the grid. */
  readonly legend = input(true, { transform: booleanAttribute });
  /** Shows the data table under the chart to everyone. It is always there for screen readers. */
  readonly showTable = input(false, { transform: booleanAttribute });

  private readonly locale = inject(LOCALE_ID);

  protected readonly defaultColor = chartColor(0);
  protected readonly hintId = `el-heatmap-hint-${nextHeatmapId++}`;
  protected readonly calendar = computed(() => this.days() !== null);
  /** The cell under the pointer or keyboard. */
  protected readonly active = signal<{ r: number; c: number } | null>(null);
  /** Where the tooltip sits, in pixels from the top left of the grid. */
  protected readonly tooltipAt = signal<{
    left: number;
    top: number;
    align: 'start' | 'centre' | 'end';
  } | null>(null);
  protected readonly announcement = signal('');
  private focused = false;

  protected readonly format = computed<ElHeatmapFormat>(() => {
    const custom = this.valueFormat();
    if (custom) {
      return custom;
    }
    const number = new Intl.NumberFormat(this.locale);
    return (value: number) => number.format(value);
  });

  private readonly stepCount = computed(() => {
    const levels = Math.round(this.levels());
    return Number.isFinite(levels) ? Math.min(9, Math.max(3, levels)) : 5;
  });

  /** Lowest and highest finite value. */
  private readonly extent = computed<[number, number] | null>(() => {
    const days = this.days();
    const all = days ? days.map((d) => d.value) : this.values().flat();
    const finite = all.filter(
      (v): v is number => typeof v === 'number' && Number.isFinite(v),
    );
    if (!finite.length) {
      return null;
    }
    return [Math.min(0, ...finite), Math.max(...finite)];
  });

  private level(value: number | null): number {
    const extent = this.extent();
    if (value === null || !Number.isFinite(value) || !extent) {
      return 0;
    }
    const [min, max] = extent;
    if (value <= min) {
      return 0;
    }
    const steps = this.stepCount() - 1;
    const share = max === min ? 1 : (value - min) / (max - min);
    return Math.min(steps, Math.max(1, Math.ceil(share * steps)));
  }

  protected readonly grid = computed<Grid>(() =>
    this.calendar() ? this.calendarGrid() : this.valueGrid(),
  );

  private valueGrid(): Grid {
    const rows = this.rows();
    const columns = this.columns();
    const values = this.values();
    return {
      rowLabels: rows,
      columnLabels: columns,
      cells: rows.map((row, r) =>
        columns.map((column, c) => {
          const raw = values[r]?.[c];
          const value =
            typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
          return {
            r,
            c,
            inside: true,
            value,
            level: this.level(value),
            heading: `${row}, ${column}`,
            date: null,
          };
        }),
      ),
    };
  }

  private calendarGrid(): Grid {
    const byDate = new Map<number, number | null>();
    for (const day of this.days() ?? []) {
      const time = parseDay(day.date);
      if (time !== null) {
        const value =
          typeof day.value === 'number' && Number.isFinite(day.value)
            ? day.value
            : null;
        byDate.set(time, value);
      }
    }
    if (!byDate.size) {
      return { rowLabels: [], columnLabels: [], cells: [] };
    }
    const times = [...byDate.keys()];
    const first = Math.min(...times);
    const last = Math.max(...times);
    const weekStart = this.weekStart();
    // Back to the first weekday of the first column.
    const start =
      first - ((new Date(first).getUTCDay() - weekStart + 7) % 7) * DAY;
    const weeks = Math.floor((last - start) / DAY / 7) + 1;
    const weekday = new Intl.DateTimeFormat(this.locale, {
      weekday: 'short',
      timeZone: 'UTC',
    });
    const month = new Intl.DateTimeFormat(this.locale, {
      month: 'short',
      timeZone: 'UTC',
    });
    const long = new Intl.DateTimeFormat(this.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    // Monday, Wednesday and Friday are named; the other rows stay blank, as on most calendars.
    const rowLabels = Array.from({ length: 7 }, (_, r) => {
      const day = (r + weekStart) % 7;
      return day === 1 || day === 3 || day === 5
        ? weekday.format(start + r * DAY)
        : '';
    });
    const columnLabels = Array.from({ length: weeks }, (_, c) => {
      // A column is named after the month of its first day of a month, if it has one.
      for (let r = 0; r < 7; r++) {
        const time = start + (c * 7 + r) * DAY;
        if (
          new Date(time).getUTCDate() === 1 &&
          time >= first &&
          time <= last
        ) {
          return month.format(time);
        }
      }
      return c === 0 ? month.format(first) : '';
    });
    const cells = Array.from({ length: 7 }, (_, r) =>
      Array.from({ length: weeks }, (_, c) => {
        const time = start + (c * 7 + r) * DAY;
        const inside = time >= first && time <= last;
        const value = byDate.get(time) ?? null;
        return {
          r,
          c,
          inside,
          value,
          level: this.level(value),
          heading: long.format(time),
          date: new Date(time).toISOString().slice(0, 10),
        };
      }),
    );
    return { rowLabels, columnLabels, cells };
  }

  /** Background of each step, from the empty step to the full colour. */
  protected readonly steps = computed(() => {
    const count = this.stepCount();
    return Array.from({ length: count }, (_, level) => stepColor(level, count));
  });

  protected cellColor(cell: Cell): string | null {
    return cell.inside ? this.steps()[cell.level] : null;
  }

  /** Light text on the darker half of the steps. */
  protected darkCell(cell: Cell): boolean {
    return cell.level >= Math.ceil((this.stepCount() - 1) / 2) + 1;
  }

  protected cellText(cell: Cell): string {
    return cell.value === null ? '' : this.format()(cell.value);
  }

  protected valueText(value: number | null): string {
    return value === null ? 'No data' : this.format()(value);
  }

  protected readonly activeCell = computed(() => {
    const at = this.active();
    return at ? (this.grid().cells[at.r]?.[at.c] ?? null) : null;
  });

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const cell = this.activeCell();
    if (!cell) {
      return [];
    }
    return [
      {
        label: this.valueLabel(),
        value: this.valueText(cell.value),
        color: this.steps()[Math.max(1, cell.level)],
      },
    ];
  });

  protected readonly tableColumns = computed(() =>
    this.calendar()
      ? ['Date', this.valueLabel()]
      : [this.rowHeader() || 'Row', ...this.columns()],
  );

  protected readonly tableRows = computed(() => {
    const grid = this.grid();
    if (this.calendar()) {
      const days: Cell[] = [];
      // Calendar cells run down each week: list them by date.
      for (let c = 0; c < grid.columnLabels.length; c++) {
        for (let r = 0; r < 7; r++) {
          const cell = grid.cells[r][c];
          if (cell.inside) {
            days.push(cell);
          }
        }
      }
      return days.map((cell) => [cell.date ?? '', this.valueText(cell.value)]);
    }
    return grid.cells.map((row, r) => [
      grid.rowLabels[r],
      ...row.map((cell) => this.valueText(cell.value)),
    ]);
  });

  protected readonly summary = computed(() => {
    const grid = this.grid();
    const extent = this.extent();
    if (!grid.cells.length || !grid.columnLabels.length) {
      return 'No data.';
    }
    const range = extent
      ? `from ${this.format()(extent[0])} to ${this.format()(extent[1])}`
      : 'no values';
    if (this.calendar()) {
      const rows = this.tableRows();
      return (
        `${rows.length} days, ${rows[0][0]} to ${rows[rows.length - 1][0]}, ${range}. ` +
        'Arrow keys move between days.'
      );
    }
    return (
      `${grid.rowLabels.length} rows, ${grid.columnLabels.length} columns, ${range}. ` +
      'Arrow keys move between cells.'
    );
  });

  protected readonly empty = computed(
    () => !this.grid().cells.length || !this.grid().columnLabels.length,
  );

  protected onPointerOver(event: PointerEvent): void {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-cell]',
    );
    if (!cell) {
      return;
    }
    const [r, c] = (cell.dataset['cell'] ?? '').split('-').map(Number);
    if (this.grid().cells[r]?.[c]?.inside) {
      this.activate(r, c, false);
    }
  }

  protected onPointerLeave(): void {
    if (!this.focused) {
      this.active.set(null);
      this.tooltipAt.set(null);
    }
  }

  protected onFocus(): void {
    this.focused = true;
    if (this.active() === null && !this.empty()) {
      const first = this.firstInside();
      if (first) {
        this.activate(first.r, first.c, true);
      }
    }
  }

  protected onBlur(): void {
    this.focused = false;
    this.active.set(null);
    this.tooltipAt.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const grid = this.grid();
    const current = this.active();
    if (this.empty() || !current) {
      return;
    }
    const rows = grid.cells.length;
    const columns = grid.columnLabels.length;
    const rtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    let { r, c } = current;
    switch (event.key) {
      case 'ArrowRight':
        c += rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        c += rtl ? 1 : -1;
        break;
      case 'ArrowDown':
        r += 1;
        break;
      case 'ArrowUp':
        r -= 1;
        break;
      case 'Home':
        c = 0;
        break;
      case 'End':
        c = columns - 1;
        break;
      case 'Escape':
        event.preventDefault();
        this.active.set(null);
        this.tooltipAt.set(null);
        this.announcement.set('');
        return;
      default:
        return;
    }
    event.preventDefault();
    r = Math.min(rows - 1, Math.max(0, r));
    c = Math.min(columns - 1, Math.max(0, c));
    // Calendar gaps before the first and after the last day: find the nearest day in that row.
    if (!grid.cells[r][c].inside) {
      const row = grid.cells[r];
      const inside = row.filter((cell) => cell.inside);
      if (!inside.length) {
        return;
      }
      c = inside.reduce(
        (best, cell) =>
          Math.abs(cell.c - c) < Math.abs(best - c) ? cell.c : best,
        inside[0].c,
      );
    }
    this.activate(r, c, true);
  }

  private firstInside(): { r: number; c: number } | null {
    const grid = this.grid();
    for (let c = 0; c < grid.columnLabels.length; c++) {
      for (let r = 0; r < grid.cells.length; r++) {
        if (grid.cells[r][c].inside) {
          return { r, c };
        }
      }
    }
    return null;
  }

  private activate(r: number, c: number, announce: boolean): void {
    this.active.set({ r, c });
    const element = this.host.nativeElement.querySelector<HTMLElement>(
      `[data-cell="${r}-${c}"]`,
    );
    if (element) {
      if (announce) {
        element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
      const cell = element.getBoundingClientRect();
      const box = this.host.nativeElement.getBoundingClientRect();
      const left = cell.left - box.left + cell.width / 2;
      // Near an edge the card hangs inward so it stays inside the chart.
      const room = 96;
      this.tooltipAt.set({
        left,
        top: cell.top - box.top,
        align:
          left < room ? 'start' : left > box.width - room ? 'end' : 'centre',
      });
    }
    if (announce) {
      const cell = this.grid().cells[r][c];
      this.announcement.set(`${cell.heading}: ${this.valueText(cell.value)}.`);
    }
  }

  private readonly tableOpen = signal<boolean | null>(null);
  /** True while the data table is shown on screen: `showTable`, or the last `toggleTable()`. */
  readonly tableVisible = computed(() => this.tableOpen() ?? this.showTable());

  /** Shows the data table on screen, hides it, or switches it when called with no argument. */
  toggleTable(visible?: boolean): void {
    this.tableOpen.set(visible ?? !this.tableVisible());
  }

  /**
   * Saves the chart as `<label>.svg` with the current theme's colours and fonts written
   * in and text kept as text. Returns the markup; pass `{ download: false }` to only get it.
   */
  exportSvg(options?: ElChartExportOptions): string {
    return exportChartSvg(this.host.nativeElement, this.label(), options);
  }

  /** Saves the chart as `<label>.png` at 2× (`scale` to change). Resolves to the image. */
  exportPng(options?: ElChartExportOptions): Promise<Blob | null> {
    return exportChartPng(this.host.nativeElement, this.label(), options);
  }

  /** Copies the data to the clipboard as CSV. Resolves to false when the browser refuses. */
  copyData(): Promise<boolean> {
    return copyChartCsv(this.tableColumns(), this.tableRows());
  }
}

/** `YYYY-MM-DD` as a UTC time, or null. */
function parseDay(date: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    return null;
  }
  const time = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  return Number.isFinite(time) ? time : null;
}

/** Step 0 is a neutral fill; the others mix the colour into the surface, 25% to 100%. */
function stepColor(level: number, count: number): string {
  if (level === 0) {
    return 'var(--el-color-surface-container-high)';
  }
  const share =
    count <= 2 ? 100 : Math.round(25 + ((level - 1) / (count - 2)) * 75);
  return share >= 100
    ? 'var(--el-heatmap-color)'
    : `color-mix(in srgb, var(--el-heatmap-color) ${share}%, var(--el-color-surface))`;
}
