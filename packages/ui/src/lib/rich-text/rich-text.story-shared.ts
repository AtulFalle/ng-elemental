// Sample text, the editor host, the default render and the selection helpers shared by
// the el-rich-text story files.
import type { Meta } from '@storybook/angular-vite';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElRichText } from './rich-text';

/** Sample text: release notes of a fictional app. */
export const NOTES =
  '<p>Version 4.2 is out.</p><ul><li>Faster sync</li><li>New export menu</li></ul><p>Read the <a href="https://example.com/notes">full notes</a>.</p>';

@Component({
  selector: 'el-rich-text-story',
  imports: [ElRichText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 36rem">
      <el-rich-text
        [(value)]="value"
        [format]="format()"
        ariaLabel="Release notes"
        placeholder="Write the release notes"
      />
      <output data-testid="value">{{ value() }}</output>
    </div>
  `,
})
export class EditorStory {
  readonly value = signal(NOTES);
  readonly format = signal<'html' | 'markdown'>('html');
}

/** The default render: the editor host with the sample notes. */
export const richTextMeta: Meta<ElRichText> = {
  component: ElRichText,
  render: () => ({
    moduleMetadata: { imports: [EditorStory] },
    template: `<el-rich-text-story />`,
  }),
};

/** Selects `text` inside the editor, the way a pointer drag would. */
export async function select(editor: HTMLElement, text: string): Promise<void> {
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const index = (node.textContent ?? '').indexOf(text);
    if (index !== -1) {
      editor.focus();
      document
        .getSelection()
        ?.setBaseAndExtent(node, index, node, index + text.length);
      await new Promise((resolve) => setTimeout(resolve, 30));
      return;
    }
    node = walker.nextNode();
  }
  throw new Error(`"${text}" is not in the editor`);
}

/** Puts the caret at the end of the editor. */
export async function caretAtEnd(editor: HTMLElement): Promise<void> {
  editor.focus();
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  document.getSelection()?.removeAllRanges();
  document.getSelection()?.addRange(range);
  await new Promise((resolve) => setTimeout(resolve, 30));
}

export function paste(editor: HTMLElement, data: Record<string, string>): void {
  const transfer = new DataTransfer();
  for (const [type, value] of Object.entries(data)) {
    transfer.setData(type, value);
  }
  editor.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData: transfer,
      bubbles: true,
      cancelable: true,
    }),
  );
}
