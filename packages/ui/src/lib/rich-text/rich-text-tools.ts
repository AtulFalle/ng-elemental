import type { ElIconData } from '../icon/icon';
import {
  elIconBold,
  elIconItalic,
  elIconLink,
  elIconList,
  elIconListOrdered,
  elIconRedo,
  elIconType,
  elIconUndo,
} from '../icon/icons';
import type { ElRichTextBlockType, ElRichTextMarks } from './rich-text-model';

export type ElRichTextCommand =
  'bold' | 'italic' | 'bullet' | 'ordered' | 'link' | 'clear' | 'undo' | 'redo';

/** One button of the toolbar. */
export interface ElRichTextTool {
  readonly id: ElRichTextCommand;
  readonly label: string;
  /** `aria-keyshortcuts`: every key combination that runs the command. */
  readonly keys: string;
  /** The shortcut shown in the button's title. */
  readonly hint: string;
  readonly icon: ElIconData;
  /** A toggle button, with `aria-pressed`. */
  readonly toggle: boolean;
  /** Draws a divider before the button. */
  readonly group: boolean;
}

const tool = (
  id: ElRichTextCommand,
  label: string,
  keys: string,
  icon: ElIconData,
  toggle: boolean,
  group = false,
): ElRichTextTool => ({
  id,
  label,
  keys,
  hint: keys.split(' ')[0].replace('Control', 'Ctrl'),
  icon,
  toggle,
  group,
});

/** The toolbar, in order. */
export const RICH_TEXT_TOOLS: readonly ElRichTextTool[] = [
  tool('bold', 'Bold', 'Control+B Meta+B', elIconBold, true),
  tool('italic', 'Italic', 'Control+I Meta+I', elIconItalic, true),
  tool(
    'bullet',
    'Bulleted list',
    'Control+Shift+8 Meta+Shift+8',
    elIconList,
    true,
    true,
  ),
  tool(
    'ordered',
    'Numbered list',
    'Control+Shift+7 Meta+Shift+7',
    elIconListOrdered,
    true,
  ),
  tool('link', 'Link', 'Control+K Meta+K', elIconLink, true, true),
  tool('clear', 'Clear formatting', 'Control+\\ Meta+\\', elIconType, false),
  tool('undo', 'Undo', 'Control+Z Meta+Z', elIconUndo, false, true),
  tool(
    'redo',
    'Redo',
    'Control+Shift+Z Meta+Shift+Z Control+Y',
    elIconRedo,
    false,
  ),
];

/**
 * The command a key press in the editor runs, `'block'` for a shortcut the browser must
 * not handle (underline, which the model does not have), or `null` for any other key.
 */
export function shortcutCommand(
  event: KeyboardEvent,
): ElRichTextCommand | 'block' | null {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) {
    return null;
  }
  switch (event.key.toLowerCase()) {
    case 'b':
      return 'bold';
    case 'i':
      return 'italic';
    case 'k':
      return 'link';
    case '\\':
      return 'clear';
    case 'z':
      return event.shiftKey ? 'redo' : 'undo';
    case 'y':
      return 'redo';
  }
  if (event.shiftKey && event.code === 'Digit8') {
    return 'bullet';
  }
  if (event.shiftKey && event.code === 'Digit7') {
    return 'ordered';
  }
  return event.key.toLowerCase() === 'u' ? 'block' : null;
}

/**
 * The toolbar button the arrow, Home and End keys move to, wrapping around at the ends
 * and mirrored in RTL, or `-1` for other keys.
 */
export function toolbarIndex(
  key: string,
  rtl: boolean,
  index: number,
  count: number,
): number {
  switch (key) {
    case rtl ? 'ArrowLeft' : 'ArrowRight':
      return (index + 1) % count;
    case rtl ? 'ArrowRight' : 'ArrowLeft':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return -1;
  }
}

/** Whether a toolbar button shows as pressed for the marks and block at the caret. */
export function isToolPressed(
  id: ElRichTextCommand,
  marks: ElRichTextMarks,
  blockType: ElRichTextBlockType | null,
  linkOpen: boolean,
): boolean {
  switch (id) {
    case 'bold':
      return marks.bold;
    case 'italic':
      return marks.italic;
    case 'link':
      return !!marks.link || linkOpen;
    case 'bullet':
    case 'ordered':
      return blockType === id;
    default:
      return false;
  }
}
