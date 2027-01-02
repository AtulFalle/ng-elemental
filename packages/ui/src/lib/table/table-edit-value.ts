/** The built-in cell editors. */
export type ElTableEditorType = 'text' | 'number' | 'select' | 'date';

/** Checks a new cell value: a message keeps the editor open and is shown under it. */
export type ElTableValidator = (value: unknown, row: object) => string | null | undefined;

/** What `cellEdit` reports after a cell's value changed. */
export interface ElTableCellEdit {
  row: object;
  /** The row's id, from the `track` field. */
  rowId: string;
  /** The column's `name`, which is the row field. */
  column: string;
  value: unknown;
  previous: unknown;
}

const pad = (part: number) => String(part).padStart(2, '0');

/** `YYYY-MM-DD` of a date in local time. */
function dayText(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The text a built-in editor starts with for a value. */
export function tableEditText(editor: ElTableEditorType, value: unknown): string {
  if (value == null) {
    return '';
  }
  if (editor === 'date') {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? '' : dayText(value);
    }
    return String(value).slice(0, 10);
  }
  return String(value);
}

/**
 * Turns a built-in editor's text into the value to save. Numbers become numbers (empty is null);
 * dates stay `YYYY-MM-DD` strings unless the previous value was a `Date`, then a local `Date`.
 */
export function tableParseEdit(
  editor: ElTableEditorType,
  text: string,
  previous: unknown,
): { value: unknown } | { error: string } {
  const trimmed = text.trim();
  if (editor === 'number') {
    if (trimmed === '') {
      return { value: null };
    }
    const number = Number(trimmed);
    return Number.isFinite(number) ? { value: number } : { error: 'Enter a number' };
  }
  if (editor === 'date') {
    if (trimmed === '') {
      return { value: null };
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (!match) {
      return { error: 'Enter a date' };
    }
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (dayText(date) !== trimmed) {
      return { error: 'Enter a date' };
    }
    return { value: previous instanceof Date ? date : trimmed };
  }
  return { value: editor === 'text' ? text : trimmed };
}

/** Whether a save changes nothing: the same value, or the same day for dates. */
export function tableSameValue(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  return Object.is(a, b) || (a == null && b == null);
}

/** The value as it is read out after a save. */
export function tableEditValueText(value: unknown): string {
  if (value == null || value === '') {
    return 'empty';
  }
  return value instanceof Date ? value.toLocaleDateString() : String(value);
}
