import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import {
  elIconCheck,
  elIconChevronRight,
  elIconCopy,
  elIconLink,
} from '../icon/icons';
import {
  flattenJson,
  formatJsonPath,
  jsonCopyText,
  type ElJsonPathSegment,
  type ElJsonRow,
} from './json-viewer-utils';

export {
  flattenJson,
  formatJsonPath,
  jsonCopyText,
  jsonKind,
  jsonSize,
  type ElJsonFlattenOptions,
  type ElJsonKind,
  type ElJsonPathSegment,
  type ElJsonRow,
} from './json-viewer-utils';

/** What was copied: a value or its path. */
export type ElJsonCopyKind = 'value' | 'path';

export interface ElJsonCopyEvent {
  readonly kind: ElJsonCopyKind;
  readonly path: readonly ElJsonPathSegment[];
  /** The text put on the clipboard. */
  readonly text: string;
}

/** How long a row shows its "copied" tick and the status text stays, in ms. */
export const EL_JSON_VIEWER_COPIED_MS = 2000;

interface ElJsonStringView {
  /** The characters shown, escaped as in JSON, without the quotes. */
  readonly text: string;
  /** Characters left out, or 0 when the whole string shows. */
  readonly hidden: number;
  /** The string is longer than the limit, shown in full or not. */
  readonly long: boolean;
}

let nextId = 0;

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

@Component({
  selector: 'el-json-viewer',
  imports: [ElIcon],
  templateUrl: './json-viewer.html',
  styleUrl: './json-viewer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-json-viewer',
  },
})
export class ElJsonViewer {
  /** The value to show: anything `JSON.parse` returns, or a plain object. */
  readonly value = input<unknown>(null);
  /** Objects and arrays nested less deeply than this start open. `0` starts closed, the root is depth 0. */
  readonly expandDepth = input(1, { transform: numberAttribute });
  /** Objects and arrays with more children than this show them in pages of this size. */
  readonly pageSize = input(100, { transform: numberAttribute });
  /** Strings longer than this many characters are cut, with a control to show the rest. `0` never cuts. */
  readonly maxStringLength = input(120, { transform: numberAttribute });
  /** Name shown before the root value, such as `response`. Empty shows the value alone. */
  readonly rootLabel = input('');
  /** Accessible name of the tree. */
  readonly ariaLabel = input('JSON value');
  /** Shows copy value and copy path on each row, and turns on the C and P keys. */
  readonly copyable = input(true, { transform: booleanAttribute });

  /** Emits after a value or a path was put on the clipboard. */
  readonly copied = output<ElJsonCopyEvent>();

  protected readonly chevronIcon = elIconChevronRight;
  protected readonly copyIcon = elIconCopy;
  protected readonly pathIcon = elIconLink;
  protected readonly checkIcon = elIconCheck;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly hintId = `el-json-viewer-hint-${nextId++}`;

  /** Rows the user opened or closed. Cleared when `value` changes. */
  private readonly toggled = linkedSignal<unknown, Map<string, boolean>>({
    source: this.value,
    computation: () => new Map(),
  });
  /** Long strings shown in full, by row id. Cleared when `value` changes. */
  private readonly fullStrings = linkedSignal<unknown, Set<string>>({
    source: this.value,
    computation: () => new Set(),
  });
  private readonly activeId = signal<string | null>(null);

  protected readonly status = signal('');
  protected readonly lastCopy = signal<{
    id: string;
    kind: ElJsonCopyKind;
  } | null>(null);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly rows = computed(() =>
    flattenJson(this.value(), {
      expandDepth: this.expandDepth(),
      pageSize: this.pageSize(),
      toggled: this.toggled(),
    }),
  );

  /** The row with the tab stop: the last focused one while it is visible. */
  protected readonly activeIndex = computed(() => {
    const id = this.activeId();
    const index =
      id === null ? -1 : this.rows().findIndex((row) => row.id === id);
    return Math.max(0, index);
  });

  protected readonly keyShortcuts = computed(() =>
    this.copyable() ? 'C P' : null,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimer());
  }

  protected keyText(row: ElJsonRow): string {
    if (row.key === null) {
      return this.rootLabel();
    }
    return typeof row.key === 'number' ? String(row.key) : row.key;
  }

  protected isIndex(row: ElJsonRow): boolean {
    return typeof row.key === 'number';
  }

  protected stringView(row: ElJsonRow): ElJsonStringView {
    const text = String(row.value);
    const max = Math.floor(this.maxStringLength());
    const long = max > 0 && text.length > max;
    const shown =
      long && !this.fullStrings().has(row.id) ? text.slice(0, max) : text;
    return {
      text: JSON.stringify(shown).slice(1, -1),
      hidden: text.length - shown.length,
      long,
    };
  }

  protected summary(row: ElJsonRow): string {
    if (
      row.kind === 'array' ||
      (row.kind === 'page' && Array.isArray(row.value))
    ) {
      return plural(row.size, 'item', 'items');
    }
    return plural(row.size, 'key', 'keys');
  }

  /** `{` or `[` when open, `{…}` or `[…]` when closed or empty. */
  protected braceText(row: ElJsonRow): string {
    const [open, close] = row.kind === 'array' ? ['[', ']'] : ['{', '}'];
    if (row.size === 0) {
      return open + close;
    }
    return row.expanded ? open : `${open}…${close}`;
  }

  protected pageText(row: ElJsonRow): string {
    if (!row.page) {
      return '';
    }
    return Array.isArray(row.value)
      ? `${row.page.start} … ${row.page.end}`
      : `${row.page.start + 1} … ${row.page.end + 1}`;
  }

  protected scalarText(row: ElJsonRow): string {
    return String(row.value);
  }

  /** What a screen reader reads for the row. */
  protected rowLabel(row: ElJsonRow): string {
    if (row.kind === 'page' && row.page) {
      return Array.isArray(row.value)
        ? `items ${row.page.start} to ${row.page.end}`
        : `keys ${row.page.start + 1} to ${row.page.end + 1}`;
    }
    const name =
      row.key === null
        ? this.rootLabel() || 'root'
        : typeof row.key === 'number'
          ? `item ${row.key}`
          : row.key;
    switch (row.kind) {
      case 'object':
        return `${name}: object, ${this.summary(row)}`;
      case 'array':
        return `${name}: array, ${this.summary(row)}`;
      case 'string': {
        const view = this.stringView(row);
        const rest = view.hidden
          ? `, ${plural(view.hidden, 'more character', 'more characters')}`
          : '';
        return `${name}: string, ${String(row.value).slice(0, String(row.value).length - view.hidden)}${rest}`;
      }
      default:
        return `${name}: ${this.scalarText(row)}`;
    }
  }

  protected copiedHere(row: ElJsonRow, kind: ElJsonCopyKind): boolean {
    const last = this.lastCopy();
    return last !== null && last.id === row.id && last.kind === kind;
  }

  protected onRowFocus(row: ElJsonRow): void {
    this.activeId.set(row.id);
  }

  protected onRowClick(row: ElJsonRow): void {
    this.activeId.set(row.id);
    if (row.expandable) {
      this.toggle(row);
    }
  }

  protected toggleString(event: MouseEvent | null, row: ElJsonRow): void {
    event?.stopPropagation();
    this.activeId.set(row.id);
    this.fullStrings.update((set) => {
      const next = new Set(set);
      if (next.has(row.id)) {
        next.delete(row.id);
      } else {
        next.add(row.id);
      }
      return next;
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    const rows = this.rows();
    if (!rows.length || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const index = this.activeIndex();
    const row = rows[index];
    switch (event.key) {
      case 'ArrowDown':
        this.focusIndex(Math.min(rows.length - 1, index + 1));
        break;
      case 'ArrowUp':
        this.focusIndex(Math.max(0, index - 1));
        break;
      case 'Home':
        this.focusIndex(0);
        break;
      case 'End':
        this.focusIndex(rows.length - 1);
        break;
      case 'ArrowRight':
        if (row.expandable && !row.expanded) {
          this.setOpen(row, true);
        } else if (row.expanded) {
          this.focusIndex(index + 1);
        }
        break;
      case 'ArrowLeft':
        if (row.expanded) {
          this.setOpen(row, false);
        } else if (row.parentId !== null) {
          this.focusIndex(rows.findIndex((other) => other.id === row.parentId));
        }
        break;
      case 'Enter':
      case ' ':
        if (row.expandable) {
          this.toggle(row);
        } else if (row.kind === 'string' && this.stringView(row).long) {
          this.toggleString(null, row);
        } else {
          return;
        }
        break;
      case '*':
        this.openSiblings(row);
        break;
      case 'c':
      case 'C':
        if (!this.copyable() || event.shiftKey) {
          return;
        }
        void this.copy(row, 'value');
        break;
      case 'p':
      case 'P':
        if (!this.copyable() || event.shiftKey) {
          return;
        }
        void this.copy(row, 'path');
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Puts the row's value or path on the clipboard. */
  async copy(row: ElJsonRow, kind: ElJsonCopyKind): Promise<void> {
    if (row.kind === 'page') {
      return;
    }
    const path = formatJsonPath(row.path);
    const text = kind === 'value' ? jsonCopyText(row.value) : path;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      this.showStatus('Could not copy: the clipboard is not available here');
      return;
    }
    this.lastCopy.set({ id: row.id, kind });
    this.showStatus(
      kind === 'value'
        ? `Copied the value of ${path}`
        : `Copied the path ${path}`,
    );
    this.copied.emit({ kind, path: row.path, text });
  }

  protected onCopyClick(
    event: MouseEvent,
    row: ElJsonRow,
    kind: ElJsonCopyKind,
  ): void {
    event.stopPropagation();
    this.activeId.set(row.id);
    void this.copy(row, kind);
  }

  private toggle(row: ElJsonRow): void {
    this.setOpen(row, !row.expanded);
  }

  private setOpen(row: ElJsonRow, open: boolean): void {
    this.activeId.set(row.id);
    this.toggled.update((map) => new Map(map).set(row.id, open));
  }

  private openSiblings(row: ElJsonRow): void {
    const siblings = this.rows().filter(
      (other) =>
        other.parentId === row.parentId && other.expandable && !other.expanded,
    );
    if (!siblings.length) {
      return;
    }
    this.toggled.update((map) => {
      const next = new Map(map);
      for (const sibling of siblings) {
        next.set(sibling.id, true);
      }
      return next;
    });
  }

  private focusIndex(index: number): void {
    const row = this.rows()[index];
    if (!row) {
      return;
    }
    this.activeId.set(row.id);
    afterNextRender(
      () => {
        const items =
          this.host.nativeElement.querySelectorAll<HTMLElement>(
            '[role="treeitem"]',
          );
        items[index]?.focus();
      },
      { injector: this.injector },
    );
  }

  private showStatus(text: string): void {
    this.clearTimer();
    this.status.set(text);
    this.resetTimer = setTimeout(() => {
      this.status.set('');
      this.lastCopy.set(null);
      this.resetTimer = null;
    }, EL_JSON_VIEWER_COPIED_MS);
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }
}
