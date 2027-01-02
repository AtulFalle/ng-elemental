import {
  afterNextRender,
  signal,
  type Injector,
  type Signal,
} from '@angular/core';
import type { ElCascaderColumn } from './cascader-columns';
import { cascaderListStep, type ElCascaderPath } from './cascader-utils';

/**
 * The roving tab stop of `el-cascader`: which option of each column and which search
 * result takes Tab, moving focus with the arrow, Home and End keys, and focusing an
 * option that only renders on the next frame.
 */
export function cascaderRoving(
  panel: () => HTMLElement | undefined,
  injector: Injector,
  columns: Signal<readonly ElCascaderColumn[]>,
  activePath: Signal<readonly string[]>,
  isSelected: (id: string) => boolean,
  results: Signal<readonly ElCascaderPath[]>,
  searching: Signal<boolean>,
) {
  /** The option of each column that holds the tab stop. */
  const cursor = signal<readonly (string | undefined)[]>([]);
  const resultCursor = signal<string | undefined>(undefined);

  /** The option of a column that takes focus: the last focused, the opened, a pick, or the first. */
  function tabStop(columnIndex: number): string | undefined {
    const column = columns()[columnIndex];
    if (!column) {
      return undefined;
    }
    const has = (id: string | undefined) =>
      !!id && column.options.some((option) => option.id === id);
    const last = cursor()[columnIndex];
    if (has(last)) {
      return last;
    }
    const opened = activePath()[columnIndex];
    if (has(opened)) {
      return opened;
    }
    const picked = column.options.find((option) => isSelected(option.id));
    return picked?.id ?? column.options[0]?.id;
  }

  function tabIndex(columnIndex: number, id: string): number {
    return tabStop(columnIndex) === id ? 0 : -1;
  }

  function resultTabIndex(id: string): number {
    const list = results();
    const stop =
      list.find((result) => result.id === resultCursor())?.id ?? list[0]?.id;
    return stop === id ? 0 : -1;
  }

  /** Remembers the focused option of a column, so Tab comes back to it. */
  function setCursor(columnIndex: number, id: string): void {
    cursor.update((current) => {
      const next = [...current];
      next[columnIndex] = id;
      return next;
    });
  }

  function optionElement(columnIndex: number, id: string): HTMLElement | null {
    return (
      panel()?.querySelector<HTMLElement>(
        `[data-column="${columnIndex}"] [data-option-id="${CSS.escape(id)}"]`,
      ) ?? null
    );
  }

  function focusColumnNow(columnIndex: number): void {
    const id = tabStop(columnIndex);
    if (id) {
      optionElement(columnIndex, id)?.focus();
    }
  }

  function focusColumn(columnIndex: number): void {
    const id = tabStop(columnIndex);
    const element = id ? optionElement(columnIndex, id) : null;
    if (element) {
      element.focus();
      return;
    }
    // The column renders first, as after opening a parent.
    afterNextRender(() => focusColumnNow(columnIndex), { injector });
  }

  function focusOption(columnIndex: number, id: string | undefined): void {
    if (!id) {
      return;
    }
    setCursor(columnIndex, id);
    const element = optionElement(columnIndex, id);
    if (element) {
      element.focus();
      return;
    }
    // The column re-renders first, as after the compact Back button.
    afterNextRender(() => optionElement(columnIndex, id)?.focus(), {
      injector,
    });
  }

  function focusResult(id: string): void {
    resultCursor.set(id);
    panel()
      ?.querySelector<HTMLElement>(`[data-result-id="${CSS.escape(id)}"]`)
      ?.focus();
  }

  /** ArrowDown in the search field: to the first result while searching, else into the last column. */
  function fromSearch(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown') {
      return;
    }
    event.preventDefault();
    if (!searching()) {
      focusColumn(columns().length - 1);
      return;
    }
    const first = results()[0];
    if (first) {
      focusResult(first.id);
    }
  }

  /** Moves focus within a column for the arrow, Home and End keys. False for other keys. */
  function moveInColumn(
    event: KeyboardEvent,
    columnIndex: number,
    id: string,
  ): boolean {
    const options = columns()[columnIndex]?.options ?? [];
    const index = options.findIndex((option) => option.id === id);
    const next = cascaderListStep(event.key, index, options.length);
    if (next < 0) {
      return false;
    }
    event.preventDefault();
    focusOption(columnIndex, options[next]?.id);
    return true;
  }

  /** Moves focus within the search results for the arrow, Home and End keys. False for other keys. */
  function moveInResults(event: KeyboardEvent, id: string): boolean {
    const list = results();
    const index = list.findIndex((result) => result.id === id);
    const next = cascaderListStep(event.key, index, list.length);
    if (next < 0) {
      return false;
    }
    event.preventDefault();
    const target = list[next]?.id;
    if (target) {
      focusResult(target);
    }
    return true;
  }

  return {
    cursor,
    resultCursor,
    tabIndex,
    resultTabIndex,
    setCursor,
    focusColumn,
    focusColumnNow,
    focusOption,
    focusResult,
    fromSearch,
    moveInColumn,
    moveInResults,
  };
}

export type CascaderRoving = ReturnType<typeof cascaderRoving>;
