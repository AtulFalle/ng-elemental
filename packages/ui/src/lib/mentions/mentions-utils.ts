/** One suggestion in the mention list. */
export interface ElMentionOption {
  /** Goes into the `mentions` list when the option is picked. */
  id: string;
  /** Shown in the list and, by default, inserted after the trigger. */
  label: string;
  /** A second line in the list, such as a team or an email address. */
  description?: string;
  /** Only offer the option after this trigger, such as `#`. Without it, every trigger offers it. */
  trigger?: string;
  disabled?: boolean;
}

/** The trigger and the text typed after it, right before the caret. */
export interface ElMentionQuery {
  trigger: string;
  query: string;
  /** Index of the trigger character in the text. */
  start: number;
  /** Index of the caret. */
  end: number;
}

/**
 * Finds a trigger before the caret: it starts the text or follows a space or an opening
 * bracket, and no space or line break sits between it and the caret.
 */
export function findMentionQuery(
  text: string,
  caret: number,
  triggers: readonly string[],
): ElMentionQuery | null {
  for (let i = caret - 1; i >= 0; i--) {
    const char = text[i];
    if (/\s/.test(char)) {
      return null;
    }
    if (!triggers.includes(char)) {
      continue;
    }
    const before = i === 0 ? '' : text[i - 1];
    if (before === '' || /[\s([{"']/.test(before)) {
      return { trigger: char, query: text.slice(i + 1, caret), start: i, end: caret };
    }
    return null;
  }
  return null;
}

/** Options for a trigger whose label contains the query, in any case. */
export function filterMentionOptions(
  options: readonly ElMentionOption[],
  trigger: string,
  query: string,
  limit: number,
): ElMentionOption[] {
  const needle = query.toLocaleLowerCase();
  return options
    .filter(
      (option) =>
        (!option.trigger || option.trigger === trigger) &&
        option.label.toLocaleLowerCase().includes(needle),
    )
    .slice(0, limit);
}

/** Puts `insert` in place of the trigger and query, followed by one space. */
export function insertMention(
  text: string,
  match: ElMentionQuery,
  insert: string,
): { text: string; caret: number } {
  const after = text.slice(match.end);
  const spacer = after.startsWith(' ') ? '' : ' ';
  const next = text.slice(0, match.start) + insert + spacer + after;
  return { text: next, caret: match.start + insert.length + 1 };
}
