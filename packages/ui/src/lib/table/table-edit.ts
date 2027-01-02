import {
  afterNextRender,
  computed,
  inject,
  Injector,
  signal,
  type ElementRef,
  type OutputEmitterRef,
  type Signal,
} from '@angular/core';
import type { ElTableEditorContext } from './table-cell-def';
import type { ElTableColumn } from './table-column';
import {
  tableEditText,
  tableEditValueText,
  tableParseEdit,
  tableSameValue,
  type ElTableCellEdit,
} from './table-edit-value';
import type { ElTableBodyItem } from './table-group';

/** What `tableEditing` reads from `ElTable`. */
export interface ElTableEditHost {
  /** Visible columns in display order. */
  columns: Signal<readonly ElTableColumn[]>;
  bodyItems: Signal<readonly ElTableBodyItem[]>;
  viewport: Signal<ElementRef<HTMLElement> | undefined>;
  cellEdit: OutputEmitterRef<ElTableCellEdit>;
  /** Unique per table, for the error message id. */
  idPrefix: string;
}

interface Cell {
  rowId: string;
  column: string;
}

interface Editing extends Cell {
  /** Text for the built-in editors, the value itself for a custom template. */
  value: unknown;
  previous: unknown;
  error: string;
}

const MOVES: Record<string, [rows: number, columns: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const field = (row: object, name: string) => (row as Record<string, unknown>)[name];

/**
 * Cell editing for `editable` columns, following the grid pattern: the editable cells are one tab
 * stop and the arrow keys move between them; Enter, F2, typing or a double-click starts editing;
 * Enter saves, Escape cancels, and Tab saves and edits the next editable cell.
 */
export function tableEditing(host: ElTableEditHost) {
  const injector = inject(Injector);
  const editing = signal<Editing | null>(null);
  /** The cell that holds the tab stop, once one was focused. */
  const active = signal<Cell | null>(null);
  const message = signal('');
  const errorId = `${host.idPrefix}-edit-error`;

  const editableNames = computed(() =>
    host.columns().filter((column) => column.editable()).map((column) => column.name()),
  );
  const rowIds = computed(() =>
    host.bodyItems().flatMap((item) => (item.kind === 'row' ? [item.id] : [])),
  );
  const enabled = computed(() => editableNames().length > 0);

  /** The active cell while it is still shown, otherwise the first editable cell. */
  const tabStop = computed<Cell | null>(() => {
    const names = editableNames();
    const ids = rowIds();
    const cell = active();
    if (cell && names.includes(cell.column) && ids.includes(cell.rowId)) {
      return cell;
    }
    return names.length && ids.length ? { rowId: ids[0], column: names[0] } : null;
  });

  const same = (a: Cell | null, rowId: string, column: string) =>
    !!a && a.rowId === rowId && a.column === column;
  const columnOf = (name: string) => host.columns().find((column) => column.name() === name);
  const rowOf = (id: string) => {
    const item = host.bodyItems().find((entry) => entry.kind === 'row' && entry.id === id);
    return item?.kind === 'row' ? item.row : undefined;
  };
  const key = (rowId: string, column: string) => `${rowId}\u001f${column}`;

  /** Focuses the cell after the next render, or the first control in it while it is edited. */
  function focus(cell: Cell, control: boolean, selectText = false): void {
    afterNextRender(
      () => {
        const td = host.viewport()?.nativeElement.querySelector<HTMLElement>(
          `td[data-el-edit-cell="${CSS.escape(key(cell.rowId, cell.column))}"]`,
        );
        const target = control
          ? td?.querySelector<HTMLElement>('input, select, textarea, button, [tabindex]')
          : td;
        target?.focus();
        if (control && selectText && target instanceof HTMLInputElement) {
          target.select();
        }
      },
      { injector },
    );
  }

  function start(cell: Cell, typed?: string): void {
    const column = columnOf(cell.column);
    const row = rowOf(cell.rowId);
    if (!column?.editable() || !row) {
      return;
    }
    const previous = field(row, cell.column);
    const value = column.editorTemplate()
      ? previous
      : (typed ?? tableEditText(column.editor(), previous));
    editing.set({ ...cell, value, previous, error: '' });
    active.set(cell);
    focus(cell, true, typed === undefined);
  }

  /** Saves the cell being edited. False when the value is invalid and the editor stays open. */
  function save(): boolean {
    const current = editing();
    const column = current && columnOf(current.column);
    const row = current && rowOf(current.rowId);
    if (!current || !column || !row) {
      editing.set(null);
      return true;
    }
    let value = current.value;
    if (!column.editorTemplate()) {
      const parsed = tableParseEdit(column.editor(), String(value ?? ''), current.previous);
      if ('error' in parsed) {
        return fail(current, parsed.error);
      }
      value = parsed.value;
    }
    const error = column.validate()?.(value, row);
    if (error) {
      return fail(current, error);
    }
    editing.set(null);
    if (tableSameValue(value, current.previous)) {
      return true;
    }
    host.cellEdit.emit({
      row,
      rowId: current.rowId,
      column: current.column,
      value,
      previous: current.previous,
    });
    const option = column.editOptions().find((item) => item.value === value);
    message.set(`${column.headerText()} changed to ${option?.label ?? tableEditValueText(value)}`);
    return true;
  }

  function fail(current: Editing, error: string): false {
    editing.set({ ...current, error });
    message.set(error);
    return false;
  }

  function cancel(): void {
    const current = editing();
    if (current) {
      editing.set(null);
      message.set('Edit cancelled');
      focus(current, false);
    }
  }

  /** The editable cell `rows` and `columns` away, or the next one in reading order for Tab. */
  function neighbour(cell: Cell, rows: number, columns: number, wrap = false): Cell | null {
    const names = editableNames();
    const ids = rowIds();
    let row = ids.indexOf(cell.rowId) + rows;
    let col = names.indexOf(cell.column) + columns;
    if (wrap && (col < 0 || col >= names.length)) {
      row += col < 0 ? -1 : 1;
      col = col < 0 ? names.length - 1 : 0;
    }
    const rowId = ids[row];
    const column = names[col];
    return rowId !== undefined && column !== undefined ? { rowId, column } : null;
  }

  function moveTo(cell: Cell | null): void {
    if (cell) {
      active.set(cell);
      focus(cell, false);
    }
  }

  function onEditingKeydown(event: KeyboardEvent, cell: Cell): void {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (save()) {
        focus(cell, false);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else if (event.key === 'Tab') {
      const next = neighbour(cell, 0, event.shiftKey ? -1 : 1, true);
      if (!save()) {
        event.preventDefault();
      } else if (next) {
        event.preventDefault();
        start(next);
      }
    }
  }

  function onCellKeydown(event: KeyboardEvent, cell: Cell, column: ElTableColumn): void {
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const move = MOVES[event.key];
    const names = editableNames();
    if (event.key === 'Enter' || event.key === 'F2') {
      start(cell);
    } else if (move) {
      moveTo(neighbour(cell, move[0], rtl ? -move[1] : move[1]));
    } else if (event.key === 'Home' || event.key === 'End') {
      const ids = rowIds();
      const first = event.key === 'Home';
      moveTo({
        rowId: event.ctrlKey ? ids[first ? 0 : ids.length - 1] : cell.rowId,
        column: names[first ? 0 : names.length - 1],
      });
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !column.editorTemplate() &&
      (column.editor() === 'text' || column.editor() === 'number')
    ) {
      start(cell, event.key);
    } else {
      return;
    }
    event.preventDefault();
  }

  /** The editor's context while one cell is edited, for a custom `elTableEditor` template. */
  const context = computed<ElTableEditorContext | null>(() => {
    const current = editing();
    const row = current && rowOf(current.rowId);
    if (!current || !row) {
      return null;
    }
    return {
      $implicit: row,
      value: current.value,
      error: current.error,
      errorId,
      update: (value) => editing.update((now) => (now ? { ...now, value } : now)),
      save: (...args: unknown[]) => {
        if (args.length) {
          editing.update((now) => (now ? { ...now, value: args[0] } : now));
        }
        if (save()) {
          focus(current, false);
        }
      },
      cancel,
    };
  });

  return {
    enabled,
    message,
    errorId,
    context,
    /** The text of a built-in editor, or the value of a custom one. */
    value: computed(() => String(editing()?.value ?? '')),
    error: computed(() => editing()?.error ?? ''),
    key,
    isTabStop: (rowId: string, column: string) => same(tabStop(), rowId, column),
    isEditing: (rowId: string, column: string) => same(editing(), rowId, column),
    update(value: string): void {
      editing.update((now) => (now ? { ...now, value, error: '' } : now));
    },
    onKeydown(event: KeyboardEvent, rowId: string, column: ElTableColumn): void {
      const cell = { rowId, column: column.name() };
      if (!column.editable()) {
        return;
      }
      if (same(editing(), rowId, cell.column)) {
        onEditingKeydown(event, cell);
      } else if (event.target === event.currentTarget) {
        onCellKeydown(event, cell, column);
      }
    },
    onDblclick(rowId: string, column: ElTableColumn): void {
      if (column.editable() && !same(editing(), rowId, column.name())) {
        start({ rowId, column: column.name() });
      }
    },
    onFocusin(rowId: string, column: ElTableColumn): void {
      if (column.editable() && !same(active(), rowId, column.name())) {
        active.set({ rowId, column: column.name() });
      }
    },
    /** Focus left the cell being edited, by a click or Tab elsewhere: save it. */
    onFocusout(event: FocusEvent, rowId: string, column: ElTableColumn): void {
      const next = event.relatedTarget;
      const td = event.currentTarget as HTMLElement;
      if (same(editing(), rowId, column.name()) && !(next instanceof Node && td.contains(next))) {
        save();
      }
    },
  };
}

export type ElTableEditing = ReturnType<typeof tableEditing>;
