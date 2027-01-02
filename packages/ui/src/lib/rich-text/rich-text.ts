import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { ElMentionList } from '../mentions/mention-list';
import type {
  ElMentionFormat,
  ElMentionOption,
  ElMentionPick,
  ElMentionSearch,
} from '../mentions/mentions';
import { richTextCommands } from './rich-text-commands';
import { richTextLink } from './rich-text-link';
import { richTextMentions } from './rich-text-mentions';
import { richTextState } from './rich-text-state';
import {
  isToolPressed,
  RICH_TEXT_TOOLS,
  shortcutCommand,
  toolbarIndex,
  type ElRichTextCommand,
  type ElRichTextTool,
} from './rich-text-tools';
import { richTextView } from './rich-text-view';

export type ElRichTextFormat = 'html' | 'markdown';

/** A validation error as Angular signal forms pass it to a control. */
export interface ElRichTextError {
  readonly kind: string;
  readonly message?: string;
}

export {
  type ElRichTextBlock,
  type ElRichTextBlockType,
  type ElRichTextDoc,
  type ElRichTextRun,
} from './rich-text-model';
export { docToHtml, docToMarkdown } from './rich-text-output';
export { markdownToDoc } from './rich-text-input';
export { htmlToDoc } from './rich-text-html';
export { type ElRichTextCommand } from './rich-text-tools';

@Component({
  selector: 'el-rich-text',
  imports: [ElIcon, ElMentionList],
  templateUrl: './rich-text.html',
  styleUrl: './rich-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-rich-text',
    '[class.el-rich-text--disabled]': 'disabled()',
    '[class.el-rich-text--readonly]': 'readonly()',
    '[class.el-rich-text--error]': 'showError()',
    '(document:selectionchange)': 'onSelectionChange()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElRichText {
  private static nextId = 0;

  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);

  /**
   * The content as sanitised HTML, or markdown with `format="markdown"`. Two-way with
   * `[(value)]`, and the value Angular forms bind to: the editor is a signal forms
   * `FormValueControl`. An empty editor is `''`.
   */
  readonly value = model<string>('');
  /** What `value` holds: `html` (`<p>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<em>`, `<a href>`) or `markdown`. */
  readonly format = input<ElRichTextFormat>('html');
  readonly placeholder = input('');
  /** Accessible name of the formatting toolbar. */
  readonly toolbarLabel = input('Formatting');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms. */
  readonly errors = input<readonly ElRichTextError[]>([]);
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when focus leaves the editor and its toolbar, so forms mark it touched. */
  readonly touch = output<void>();

  /** People, tags or anything else to mention. Typing a trigger lists those whose label matches. */
  readonly mentionOptions = input<readonly ElMentionOption[]>([]);
  /** Called with the typed text instead of filtering `mentionOptions`; may return a promise. */
  readonly mentionSearch = input<ElMentionSearch | null>(null);
  /** Characters that open the mention list at the start of a word. */
  readonly mentionTriggers = input<readonly string[]>(['@']);
  /** The text of a picked mention. Defaults to the trigger and the label, `@Ada Lovelace`. */
  readonly mentionFormat = input<ElMentionFormat>(
    (option, trigger) => `${trigger}${option.label}`,
  );
  /** Most suggestions shown at once. */
  readonly mentionLimit = input(8, { transform: numberAttribute });
  /** Accessible name of the mention list. */
  readonly mentionListLabel = input('Suggestions');
  /** Shown when a trigger is typed and nothing matches. Empty hides the list instead. */
  readonly mentionEmptyText = input('No matches');
  /**
   * Ids of the mentions in the document, in order, each once. It follows the document:
   * read it with `[(mentions)]` or `(mentionsChange)`; writing it changes nothing.
   */
  readonly mentions = model<string[]>([]);
  /** Fires each time a mention is picked from the list. */
  readonly mentionPicked = output<ElMentionPick>();

  private readonly editorRef = viewChild<ElementRef<HTMLElement>>('editor');
  private readonly linkInputRef =
    viewChild<ElementRef<HTMLInputElement>>('linkInput');

  private readonly uid = ElRichText.nextId++;
  protected readonly editorId = `el-rich-text-editor-${this.uid}`;
  protected readonly linkInputId = `el-rich-text-link-${this.uid}`;
  protected readonly linkErrorId = `el-rich-text-link-error-${this.uid}`;
  protected readonly mentionListId = `el-rich-text-mentions-${this.uid}`;

  protected readonly tools = RICH_TEXT_TOOLS;
  protected readonly focusedTool = signal(0);
  /** Set once the editor element is drawn, so nothing renders into it before. */
  private ready = false;

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  protected readonly editable = computed(
    () => !this.disabled() && !this.readonly(),
  );

  private readonly view = richTextView(
    () => this.editorRef()?.nativeElement,
    this.document,
  );
  private readonly state = richTextState(this, (doc, selection) => {
    if (this.ready) {
      this.view.render(doc, selection);
    }
  });
  protected readonly empty = this.state.empty;

  private readonly link = richTextLink(
    () => this.linkInputRef()?.nativeElement,
    this.injector,
  );
  protected readonly linkOpen = this.link.open;
  protected readonly linkUrl = this.link.url;
  protected readonly linkError = this.link.error;
  protected readonly onLinkInput = this.link.onInput;

  private readonly commands = richTextCommands(
    this.editable,
    this.state,
    this.view,
    this.link,
  );
  protected readonly onBeforeInput = this.commands.onBeforeInput;
  protected readonly onInput = this.commands.onInput;
  protected readonly onCompositionStart = this.commands.onCompositionStart;
  protected readonly onCompositionEnd = this.commands.onCompositionEnd;
  protected readonly onPaste = this.commands.onPaste;
  readonly onSelectionChange = this.commands.onSelectionChange;

  protected readonly mention = richTextMentions(
    this,
    this.state,
    this.commands.composing,
    () => this.editorRef()?.nativeElement,
  );
  /** Id of the highlighted suggestion, for `aria-activedescendant`. */
  protected readonly activeMention = computed(() =>
    this.mention.open() && this.mention.results().length
      ? `${this.mentionListId}-${this.mention.active()}`
      : null,
  );

  constructor() {
    afterNextRender(() => {
      this.ready = true;
      this.view.render(this.state.doc(), null);
    });
  }

  /** Focuses the editor. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.editorRef()?.nativeElement.focus(options);
  }

  /** Runs a toolbar command on the current selection, as the buttons and shortcuts do. */
  run(command: ElRichTextCommand): void {
    this.commands.run(command);
  }

  protected isPressed(id: ElRichTextCommand): boolean {
    return isToolPressed(
      id,
      this.state.marks(),
      this.state.blockType(),
      this.linkOpen(),
    );
  }

  protected isToolDisabled(id: ElRichTextCommand): boolean {
    if (!this.editable()) {
      return true;
    }
    if (id === 'undo') {
      return !this.state.canUndo();
    }
    if (id === 'redo') {
      return !this.state.canRedo();
    }
    return false;
  }

  protected toolTitle(tool: ElRichTextTool): string {
    return `${tool.label} (${tool.hint})`;
  }

  protected onToolClick(tool: ElRichTextTool, index: number): void {
    this.focusedTool.set(index);
    if (!this.isToolDisabled(tool.id)) {
      this.run(tool.id);
    }
  }

  protected onToolbarKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.view.restoreFocus(this.state.selection());
      return;
    }
    const rtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const index = toolbarIndex(
      event.key,
      rtl,
      this.focusedTool(),
      this.tools.length,
    );
    if (index < 0) {
      return;
    }
    event.preventDefault();
    this.focusedTool.set(index);
    this.focusTool();
  }

  protected onEditorKeydown(event: KeyboardEvent): void {
    if (this.mention.keydown(event)) {
      event.preventDefault();
      return;
    }
    if (event.altKey && event.key === 'F10') {
      event.preventDefault();
      this.focusTool();
      return;
    }
    const command = shortcutCommand(event);
    if (command) {
      event.preventDefault();
    }
    if (command && command !== 'block') {
      const selection = this.view.readSelection();
      if (selection) {
        this.state.selection.set(selection);
      }
      this.run(command);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }

  protected onLinkKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.applyLink();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeLink();
    }
  }

  protected applyLink(): void {
    const edit = this.link.submit(this.state.doc(), this.state.endSelection());
    if (edit) {
      this.state.apply(edit);
      this.view.restoreFocus(this.state.selection());
    }
  }

  protected removeLink(): void {
    const target = this.link.target();
    const edit = this.link.remove(this.state.doc());
    if (edit) {
      this.state.apply(edit);
    }
    this.view.restoreFocus(target);
  }

  protected closeLink(): void {
    this.link.close();
    this.view.restoreFocus(this.link.target());
  }

  protected linkHasValue(): boolean {
    return this.link.hasValue(this.state.doc());
  }

  /** Moves focus to the toolbar button that holds the tab stop. */
  private focusTool(): void {
    this.host.nativeElement
      .querySelectorAll<HTMLButtonElement>('.el-rich-text__tool')
      [this.focusedTool()]?.focus();
  }
}
