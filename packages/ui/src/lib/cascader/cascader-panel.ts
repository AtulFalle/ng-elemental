import {
  afterNextRender,
  signal,
  type DestroyRef,
  type Injector,
  type WritableSignal,
} from '@angular/core';
import type { ElCascader } from './cascader';
import type { CascaderColumns } from './cascader-columns';
import type { CascaderRoving } from './cascader-roving';
import type { CascaderSelection } from './cascader-selection';
import { findCascaderPath } from './cascader-utils';

/** The inputs the panel reads. */
export type CascaderPanelInputs = Pick<
  ElCascader,
  'disabled' | 'multiple' | 'searchable' | 'compactWidth' | 'touch' | 'focus'
>;

/** The state the panel shares with the rest of the cascader. */
export interface CascaderPanelState {
  readonly compact: WritableSignal<boolean>;
  readonly query: WritableSignal<string>;
  readonly activePath: WritableSignal<string[]>;
}

/**
 * Opening and closing the list of `el-cascader`: the field and trigger, outside clicks, Escape and
 * focus leaving, where focus goes when it opens, and the compact list below `compactWidth`.
 */
export function cascaderPanel(
  cascader: CascaderPanelInputs,
  host: HTMLElement,
  injector: Injector,
  destroyRef: DestroyRef,
  state: CascaderPanelState,
  parts: {
    readonly columns: CascaderColumns;
    readonly selection: CascaderSelection;
    readonly roving: CascaderRoving;
  },
  search: () => HTMLInputElement | undefined,
) {
  const open = signal(false);
  const { columns, selection, roving } = parts;

  function measure(): void {
    const width = host.getBoundingClientRect?.().width ?? 0;
    state.compact.set(width > 0 && width < cascader.compactWidth());
  }

  afterNextRender(
    () => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => measure());
      observer.observe(host);
      measure();
      destroyRef.onDestroy(() => observer.disconnect());
    },
    { injector },
  );

  /** Opens the list at the pick's column and focuses the search field, or the last column. */
  function show(): void {
    if (open()) {
      return;
    }
    measure();
    if (!cascader.multiple()) {
      const id = selection.ids()[0];
      const path = id ? findCascaderPath(columns.all(), id) : [];
      if (path.length) {
        state.activePath.set(path.slice(0, -1).map((step) => step.id));
      }
    }
    roving.cursor.set([]);
    open.set(true);
    afterNextRender(
      () => {
        if (cascader.searchable()) {
          search()?.focus();
          return;
        }
        roving.focusColumnNow(columns.columns().length - 1);
      },
      { injector },
    );
  }

  /** Closes the list, clears the search and marks the control touched. */
  function close(returnFocus: boolean): void {
    if (!open()) {
      return;
    }
    open.set(false);
    state.query.set('');
    cascader.touch.emit();
    if (returnFocus) {
      cascader.focus();
    }
  }

  function toggle(event: Event): void {
    event.stopPropagation();
    if (cascader.disabled()) {
      return;
    }
    if (open()) {
      close(true);
      return;
    }
    show();
  }

  /** A press on the empty part of the field (beside the chips) acts like the trigger. */
  function onFieldPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (target instanceof Element && target.closest('el-chip, button')) {
      return;
    }
    event.preventDefault();
    toggle(event);
  }

  function onTriggerKeydown(event: KeyboardEvent): void {
    if (cascader.disabled()) {
      return;
    }
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      (!open() && (event.key === 'Enter' || event.key === ' '))
    ) {
      event.preventDefault();
      show();
    }
  }

  function onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (open() && !(target && host.contains(target))) {
      close(false);
    }
  }

  function onEscape(event: Event): void {
    if (!open()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    close(true);
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && host.contains(next)) {
      return;
    }
    if (open()) {
      // Without a next target the click landed on something that cannot take focus, or an
      // option re-rendered under the pointer. Outside clicks close via the document.
      if (next) {
        close(false);
      }
      return;
    }
    cascader.touch.emit();
  }

  return {
    open: open.asReadonly(),
    show,
    close,
    toggle,
    onFieldPointerDown,
    onTriggerKeydown,
    onDocumentClick,
    onEscape,
    onFocusOut,
  };
}

export type CascaderPanel = ReturnType<typeof cascaderPanel>;
