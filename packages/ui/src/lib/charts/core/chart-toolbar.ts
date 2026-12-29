import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { ElChartExportOptions } from './chart-export';

/**
 * What `el-chart-toolbar` needs from a chart. Every chart in the module has the export
 * methods; the table and zoom members are there on the charts that have them.
 */
export interface ElChartExportable {
  label(): string;
  exportPng(options?: ElChartExportOptions): Promise<Blob | null>;
  exportSvg(options?: ElChartExportOptions): string;
  copyData(): Promise<boolean>;
  /** True while the data table is shown on screen. */
  tableVisible?: () => boolean;
  /** Shows or hides the data table. */
  toggleTable?: (visible?: boolean) => void;
  /** True when the chart can zoom. */
  zoom?: () => boolean;
  /** True while the chart is zoomed in. */
  zoomed?: () => boolean;
  /** Shows every row again. */
  resetZoom?: () => void;
}

let nextId = 0;

/**
 * Buttons for one chart: a download menu (PNG, SVG, CSV), copy data, the table view
 * and zoom reset. The table and zoom buttons appear only for charts that have them.
 * Place it anywhere, usually beside the chart's heading, and pass the chart in `chart`.
 */
@Component({
  selector: 'el-chart-toolbar',
  templateUrl: './chart-toolbar.html',
  styleUrl: './chart-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart-toolbar',
    role: 'toolbar',
    '[attr.aria-label]': 'ariaLabel() || "Chart: " + chart().label()',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class ElChartToolbar {
  /** The chart the buttons act on, e.g. a template reference `#chart` on `el-chart`. */
  readonly chart = input.required<ElChartExportable>();
  /** Pixels per CSS pixel for the PNG. */
  readonly scale = input(2, { transform: numberAttribute });
  /** File name without the extension. Defaults to the chart's label, in lower case with dashes. */
  readonly filename = input('');
  /** Accessible name of the toolbar. Defaults to "Chart: " and the chart's label. */
  readonly ariaLabel = input('');

  protected readonly menuId = `el-chart-toolbar-${nextId++}`;
  protected readonly menuOpen = signal(false);
  /** True when the menu opens from the button's start edge instead of its end. */
  protected readonly menuFlipped = signal(false);
  /** Short confirmation shown and announced after an action, e.g. "Data copied". */
  protected readonly status = signal('');

  protected readonly hasTable = computed(
    () => typeof this.chart().toggleTable === 'function',
  );
  protected readonly tableVisible = computed(
    () => this.chart().tableVisible?.() ?? false,
  );
  protected readonly hasZoom = computed(() => {
    const chart = this.chart();
    return typeof chart.resetZoom === 'function' && (chart.zoom?.() ?? false);
  });
  protected readonly zoomed = computed(() => this.chart().zoomed?.() ?? false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly items = viewChildren<ElementRef<HTMLButtonElement>>('item');
  private statusTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.statusTimer));
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu(false);
    } else {
      this.openMenu(0);
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.openMenu(event.key === 'ArrowDown' ? 0 : -1);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = this.items().map((item) => item.nativeElement);
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowDown':
        next = (current + 1) % items.length;
        break;
      case 'ArrowUp':
        next = (current - 1 + items.length) % items.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = items.length - 1;
        break;
      case 'Escape':
        event.preventDefault();
        this.closeMenu(true);
        return;
      case 'Tab':
        this.closeMenu(false);
        return;
    }
    if (next !== null) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  protected onDocumentPointerDown(event: PointerEvent): void {
    if (
      this.menuOpen() &&
      !this.host.nativeElement.contains(event.target as Node)
    ) {
      this.closeMenu(false);
    }
  }

  protected async downloadPng(): Promise<void> {
    this.closeMenu(true);
    const blob = await this.chart().exportPng(this.options());
    this.say(blob ? 'PNG saved' : 'Could not save the PNG');
  }

  protected downloadSvg(): void {
    this.closeMenu(true);
    this.chart().exportSvg(this.options());
    this.say('SVG saved');
  }

  protected async copy(fromMenu = false): Promise<void> {
    if (fromMenu) {
      this.closeMenu(true);
    }
    const copied = await this.chart().copyData();
    this.say(copied ? 'Data copied' : 'Could not copy the data');
  }

  protected toggleTable(): void {
    this.chart().toggleTable?.();
  }

  protected resetZoom(): void {
    this.chart().resetZoom?.();
  }

  private options(): ElChartExportOptions {
    const filename = this.filename();
    return filename
      ? { filename, scale: this.scale() }
      : { scale: this.scale() };
  }

  private openMenu(index: number): void {
    this.menuFlipped.set(false);
    this.menuOpen.set(true);
    // Focus moves once the menu is rendered. A menu that would leave the screen on
    // its own side opens the other way, e.g. when the toolbar wraps to the start.
    setTimeout(() => {
      const menu = this.menu()?.nativeElement;
      if (menu) {
        const box = menu.getBoundingClientRect();
        if (box.left < 0 || box.right > document.documentElement.clientWidth) {
          this.menuFlipped.set(true);
        }
      }
      const items = this.items();
      items[index < 0 ? items.length - 1 : index]?.nativeElement.focus();
    });
  }

  private closeMenu(restoreFocus: boolean): void {
    if (!this.menuOpen()) {
      return;
    }
    this.menuOpen.set(false);
    if (restoreFocus) {
      this.trigger()?.nativeElement.focus();
    }
  }

  private say(message: string): void {
    clearTimeout(this.statusTimer);
    this.status.set(message);
    this.statusTimer = setTimeout(() => this.status.set(''), 2500);
  }
}
