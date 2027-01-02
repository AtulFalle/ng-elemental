import {
  computed,
  effect,
  linkedSignal,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import { filterMentionOptions, type ElMentionOption } from '../mentions/mentions-utils';
import type { ElRichText } from './rich-text';
import { positionToDom } from './rich-text-dom';
import {
  insertMentionToken,
  mentionIds,
  mentionQueryAt,
  type RichTextMentionMatch,
} from './rich-text-mention';
import type { RichTextState } from './rich-text-state';

/** The inputs and outputs the mention list uses. */
export type RichTextMentionsInputs = Pick<
  ElRichText,
  | 'mentionOptions'
  | 'mentionSearch'
  | 'mentionTriggers'
  | 'mentionFormat'
  | 'mentionLimit'
  | 'mentionEmptyText'
  | 'mentions'
  | 'mentionPicked'
>;

/** Widest the list gets, in pixels, so it can be kept inside the editor. */
const LIST_WIDTH = 256;

function keyOf(match: RichTextMentionMatch): string {
  return `${match.block}:${match.query.start}:${match.query.trigger}`;
}

function sameMatch(a: RichTextMentionMatch | null, b: RichTextMentionMatch | null): boolean {
  return a === b || (!!a && !!b && keyOf(a) === keyOf(b) && a.query.query === b.query.query);
}

function firstEnabled(list: readonly ElMentionOption[]): number {
  return Math.max(0, list.findIndex((option) => !option.disabled));
}

/**
 * Mentions in `el-rich-text`: the trigger and query at the caret, read from the model, the
 * suggestions (filtered `mentionOptions` or `mentionSearch`), the highlighted one, where
 * the list goes, its keys, and the pick, which puts a token in the document. Also keeps
 * `mentions` in step with the tokens in the document.
 */
export function richTextMentions(
  editor: RichTextMentionsInputs,
  state: RichTextState,
  composing: Signal<boolean>,
  element: () => HTMLElement | undefined,
) {
  const enabled = computed(
    () => editor.mentionOptions().length > 0 || editor.mentionSearch() !== null,
  );
  /** True while the editor has focus: the list only shows then. */
  const focused = signal(false);
  /** The match closed with Escape; it stays closed until the caret leaves it. */
  const dismissed = signal<string | null>(null);

  /** The trigger and query at the caret, closed with Escape or not. */
  const typed = computed(
    () => {
      const selection = state.selection();
      if (!enabled() || !focused() || composing() || !selection) {
        return null;
      }
      return mentionQueryAt(state.doc(), selection, editor.mentionTriggers());
    },
    { equal: sameMatch },
  );
  const match = computed(() => {
    const found = typed();
    return found && keyOf(found) !== dismissed() ? found : null;
  });
  effect(() => {
    if (!typed()) {
      untracked(() => dismissed.set(null));
    }
  });

  /** Suggestions from `mentionOptions`; `null` when `mentionSearch` answers instead. */
  const filtered = computed(() => {
    const current = match();
    if (editor.mentionSearch()) {
      return null;
    }
    return current
      ? filterMentionOptions(
          editor.mentionOptions(),
          current.query.trigger,
          current.query.query,
          editor.mentionLimit(),
        )
      : [];
  });

  /** The last answer of `mentionSearch`. Answers to an older query are dropped. */
  const searched = signal<readonly ElMentionOption[]>([]);
  let request = 0;
  effect(() => {
    const current = match();
    const search = editor.mentionSearch();
    const limit = editor.mentionLimit();
    untracked(() => {
      const id = ++request;
      if (!current || !search) {
        searched.set([]);
        return;
      }
      const answer = search(current.query.query, current.query.trigger);
      if (answer instanceof Promise) {
        answer.then(
          (list) => id === request && searched.set(list.slice(0, limit)),
          () => id === request && searched.set([]),
        );
        return;
      }
      searched.set(answer.slice(0, limit));
    });
  });

  const results = computed(() => filtered() ?? searched());
  const active = linkedSignal(() => firstEnabled(results()));
  const open = computed(
    () => match() !== null && (results().length > 0 || editor.mentionEmptyText() !== ''),
  );

  /** Where the list goes: under the trigger, inside the editor's box. */
  const position = computed(() => {
    const current = match();
    const root = element();
    const box = root?.parentElement;
    if (!current || !root || !box) {
      return { top: 0, left: 0 };
    }
    const point = positionToDom(root, { block: current.block, offset: current.query.start });
    if (!point) {
      return { top: 0, left: 0 };
    }
    const range = root.ownerDocument.createRange();
    range.setStart(point.node, point.offset);
    const rect = range.getBoundingClientRect();
    const outer = box.getBoundingClientRect();
    const maxLeft = Math.max(0, outer.width - LIST_WIDTH);
    return {
      top: rect.bottom - outer.top,
      left: Math.min(Math.max(0, rect.left - outer.left), maxLeft),
    };
  });

  /** Puts the option in place of the trigger and query as a token. */
  function pick(option: ElMentionOption): void {
    const current = match();
    if (!current || option.disabled) {
      return;
    }
    const text = editor.mentionFormat()(option, current.query.trigger);
    state.apply(insertMentionToken(state.doc(), current, option.id, text));
    editor.mentionPicked.emit({ option, trigger: current.query.trigger });
  }

  /** Keys while the list is open. Returns true when the key was used. */
  function keydown(event: KeyboardEvent): boolean {
    const current = match();
    if (!open() || !current || event.isComposing) {
      return false;
    }
    const list = results();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (list.length) {
          const step = event.key === 'ArrowDown' ? 1 : -1;
          active.set((active() + step + list.length) % list.length);
        }
        return true;
      case 'Enter':
      case 'Tab': {
        const option = list[active()];
        if (!option || option.disabled) {
          return false;
        }
        pick(option);
        return true;
      }
      case 'Escape':
        dismissed.set(keyOf(current));
        return true;
      default:
        return false;
    }
  }

  // `mentions` follows the tokens in the document: picks, deletes, undo and paste.
  effect(() => {
    const ids = mentionIds(state.doc());
    untracked(() => {
      const current = editor.mentions();
      if (ids.length !== current.length || ids.some((id, i) => id !== current[i])) {
        editor.mentions.set(ids);
      }
    });
  });

  return { enabled, focused, open, results, active, position, pick, keydown };
}

export type RichTextMentions = ReturnType<typeof richTextMentions>;
