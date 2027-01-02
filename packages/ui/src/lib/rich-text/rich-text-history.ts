import { computed, signal } from '@angular/core';
import type { ElRichTextDoc, ElRichTextSelection } from './rich-text-model';

/** A document with its selection, as undo and redo put it back. */
export interface ElRichTextState {
  readonly doc: ElRichTextDoc;
  readonly selection: ElRichTextSelection;
}

/** What an edit is, for grouping undo steps. */
export type ElRichTextEditKind = 'typing' | 'other';

const HISTORY_LIMIT = 100;
/** Typing within this many milliseconds of the last keystroke undoes as one step. */
const TYPING_GROUP_MS = 800;

/**
 * The undo history of `el-rich-text`: up to 100 earlier states, with quick typing joined
 * into one step, and the states undo took back for redo.
 */
export function richTextHistory() {
  const undoStack = signal<readonly ElRichTextState[]>([]);
  const redoStack = signal<readonly ElRichTextState[]>([]);
  let lastKind: ElRichTextEditKind | null = null;
  let lastTime = 0;

  const canUndo = computed(() => undoStack().length > 0);
  const canRedo = computed(() => redoStack().length > 0);

  /** Saves `current` for undo before an edit, unless it continues quick typing. */
  function checkpoint(
    kind: ElRichTextEditKind,
    current: ElRichTextState,
  ): void {
    const now = Date.now();
    if (
      kind === 'typing' &&
      lastKind === 'typing' &&
      now - lastTime < TYPING_GROUP_MS
    ) {
      lastTime = now;
      return;
    }
    lastKind = kind;
    lastTime = now;
    undoStack.update((stack) => [...stack, current].slice(-HISTORY_LIMIT));
    redoStack.set([]);
  }

  /** Moves one state from `from` to the caller, keeping `current` on `to`. */
  function step(
    from: typeof undoStack,
    to: typeof redoStack,
    current: ElRichTextState,
  ): ElRichTextState | undefined {
    const stack = from();
    const state = stack[stack.length - 1];
    if (!state) {
      return undefined;
    }
    to.update((other) => [...other, current]);
    from.set(stack.slice(0, -1));
    lastKind = null;
    return state;
  }

  return {
    canUndo,
    canRedo,
    checkpoint,
    /** The state before the last edit, or `undefined` when there is none. */
    undo: (current: ElRichTextState) => step(undoStack, redoStack, current),
    /** The state undo last took back, or `undefined` when there is none. */
    redo: (current: ElRichTextState) => step(redoStack, undoStack, current),
    /** Forgets every step, as when `value` is set from outside. */
    clear(): void {
      undoStack.set([]);
      redoStack.set([]);
    },
  };
}

export type RichTextHistory = ReturnType<typeof richTextHistory>;
