import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import {
  filterMentionOptions,
  findMentionQuery,
  insertMention,
  type ElMentionOption,
  type ElMentionQuery,
} from './mentions-utils';

export {
  filterMentionOptions,
  findMentionQuery,
  insertMention,
  type ElMentionOption,
  type ElMentionQuery,
} from './mentions-utils';

/** Returns the options for a trigger and the text typed after it. */
export type ElMentionSearch = (
  query: string,
  trigger: string,
) => readonly ElMentionOption[] | Promise<readonly ElMentionOption[]>;

/** Turns a picked option into the text that goes into the field. */
export type ElMentionFormat = (option: ElMentionOption, trigger: string) => string;

export interface ElMentionPick {
  option: ElMentionOption;
  trigger: string;
}

interface ListPosition {
  top: number;
  left: number;
}

/** CSS properties a mirror copies so text wraps exactly as in the textarea. */
const MIRROR_PROPS = [
  'boxSizing',
  'width',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'letterSpacing',
  'lineHeight',
  'textTransform',
  'wordSpacing',
  'tabSize',
  'direction',
] as const;

const defaultFormat: ElMentionFormat = (option, trigger) =>
  `${trigger}${option.label}`;

@Component({
  selector: 'el-mentions',
  templateUrl: './mentions.html',
  styleUrl: './mentions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-mentions',
  },
})
export class ElMentions {
  private static nextId = 0;

  /** Characters that open the list. */
  readonly triggers = input<readonly string[]>(['@']);
  /** The suggestions. Filtered by label as the user types. Ignored when `search` is set. */
  readonly options = input<readonly ElMentionOption[]>([]);
  /** Called with the typed text instead of filtering `options`; may return a promise. */
  readonly search = input<ElMentionSearch | null>(null);
  /** The text that replaces the trigger and query. Defaults to the trigger and the label. */
  readonly format = input<ElMentionFormat>(defaultFormat);
  /** Most suggestions shown at once. */
  readonly limit = input(8, { transform: numberAttribute });
  /** Accessible name of the suggestion list. */
  readonly listLabel = input('Suggestions');
  /** Shown when a trigger is typed and nothing matches. Empty hides the list instead. */
  readonly emptyText = input('No matches');

  /**
   * Ids of the options picked so far whose text is still in the field. Two-way with
   * `[(mentions)]`; `mentionsChange` is the output.
   */
  readonly mentions = model<string[]>([]);
  /** Fires each time an option is picked. */
  readonly picked = output<ElMentionPick>();

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly uid = ElMentions.nextId++;
  protected readonly listId = `el-mentions-list-${this.uid}`;

  protected readonly match = signal<ElMentionQuery | null>(null);
  protected readonly results = signal<readonly ElMentionOption[]>([]);
  protected readonly active = signal(0);
  protected readonly position = signal<ListPosition>({ top: 0, left: 0 });
  private readonly composing = signal(false);

  /** Text of each picked mention, by id, to tell when it is deleted again. */
  private inserted = new Map<string, string>();
  private field: HTMLTextAreaElement | HTMLInputElement | null = null;
  private request = 0;

  protected readonly open = computed(
    () =>
      this.match() !== null &&
      !this.composing() &&
      (this.results().length > 0 || this.emptyText() !== ''),
  );

  protected readonly status = computed(() => {
    if (!this.open()) {
      return '';
    }
    const count = this.results().length;
    if (count === 0) {
      return this.emptyText();
    }
    return count === 1 ? '1 suggestion' : `${count} suggestions`;
  });

  constructor() {
    afterNextRender(() => this.attach());
    this.destroyRef.onDestroy(() => this.detach());
  }

  protected optionId(index: number): string {
    return `${this.listId}-${index}`;
  }

  protected keepFocus(event: Event): void {
    event.preventDefault();
  }

  protected pick(option: ElMentionOption): void {
    const field = this.field;
    const match = this.match();
    if (!field || !match || option.disabled) {
      return;
    }
    const text = this.format()(option, match.trigger);
    const next = insertMention(field.value, match, text);
    this.inserted.set(option.id, text);
    this.close();
    field.value = next.text;
    field.setSelectionRange(next.caret, next.caret);
    // Let the wrapped control (el-textarea, el-chat-input, a form) see the new text.
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.focus();
    this.picked.emit({ option, trigger: match.trigger });
  }

  private attach(): void {
    const field = this.host.nativeElement.querySelector<
      HTMLTextAreaElement | HTMLInputElement
    >('textarea, input[type="text"], input:not([type])');
    if (!field) {
      return;
    }
    this.field = field;
    field.setAttribute('role', 'combobox');
    field.setAttribute('aria-autocomplete', 'list');
    field.setAttribute('aria-controls', this.listId);
    field.setAttribute('aria-expanded', 'false');
    field.addEventListener('input', this.onInput);
    field.addEventListener('click', this.onCaretMove);
    field.addEventListener('blur', this.onBlur);
    field.addEventListener('compositionstart', this.onCompositionStart);
    field.addEventListener('compositionend', this.onCompositionEnd);
    // Capture, so Enter picks a suggestion before a chat input sends the message.
    this.host.nativeElement.addEventListener('keydown', this.onKeydown, true);
  }

  private detach(): void {
    const field = this.field;
    this.host.nativeElement.removeEventListener('keydown', this.onKeydown, true);
    if (!field) {
      return;
    }
    field.removeEventListener('input', this.onInput);
    field.removeEventListener('click', this.onCaretMove);
    field.removeEventListener('blur', this.onBlur);
    field.removeEventListener('compositionstart', this.onCompositionStart);
    field.removeEventListener('compositionend', this.onCompositionEnd);
    for (const name of ['role', 'aria-autocomplete', 'aria-controls', 'aria-expanded', 'aria-activedescendant']) {
      field.removeAttribute(name);
    }
    this.field = null;
  }

  private readonly onInput = (event: Event): void => {
    this.syncMentions();
    if (this.composing() || (event as InputEvent).isComposing) {
      return;
    }
    this.evaluate();
  };

  private readonly onCaretMove = (): void => {
    if (!this.composing()) {
      this.evaluate();
    }
  };

  private readonly onBlur = (): void => this.close();

  private readonly onCompositionStart = (): void => {
    this.composing.set(true);
    this.syncAria();
  };

  private readonly onCompositionEnd = (): void => {
    this.composing.set(false);
    this.evaluate();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.target !== this.field || !this.open() || event.isComposing) {
      return;
    }
    const results = this.results();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        event.stopPropagation();
        if (results.length === 0) {
          return;
        }
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.active.set((this.active() + step + results.length) % results.length);
        this.syncAria();
        return;
      }
      case 'Enter':
      case 'Tab': {
        const option = results[this.active()];
        if (!option || option.disabled) {
          if (results.length === 0) {
            this.close();
          }
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.pick(option);
        return;
      }
      case 'Escape': {
        event.preventDefault();
        event.stopPropagation();
        this.close();
        return;
      }
      default:
        return;
    }
  };

  private evaluate(): void {
    const field = this.field;
    if (!field || field.selectionStart !== field.selectionEnd) {
      this.close();
      return;
    }
    const match = findMentionQuery(
      field.value,
      field.selectionStart ?? field.value.length,
      this.triggers(),
    );
    if (!match) {
      this.close();
      return;
    }
    this.match.set(match);
    this.position.set(this.caretPosition(field, match.start));
    const search = this.search();
    const limit = this.limit();
    if (!search) {
      this.setResults(filterMentionOptions(this.options(), match.trigger, match.query, limit));
      return;
    }
    const request = ++this.request;
    const found = search(match.query, match.trigger);
    if (found instanceof Promise) {
      found
        .then((list) => {
          if (request === this.request && this.match()) {
            this.setResults(list.slice(0, limit));
          }
        })
        .catch(() => {
          if (request === this.request) {
            this.setResults([]);
          }
        });
      return;
    }
    this.setResults(found.slice(0, limit));
  }

  private setResults(list: readonly ElMentionOption[]): void {
    this.results.set(list);
    const first = list.findIndex((option) => !option.disabled);
    this.active.set(Math.max(0, first));
    this.syncAria();
  }

  private close(): void {
    this.request++;
    this.match.set(null);
    this.results.set([]);
    this.active.set(0);
    this.syncAria();
  }

  private syncAria(): void {
    const field = this.field;
    if (!field) {
      return;
    }
    const open = this.open();
    field.setAttribute('aria-expanded', String(open));
    if (open && this.results().length > 0) {
      field.setAttribute('aria-activedescendant', this.optionId(this.active()));
    } else {
      field.removeAttribute('aria-activedescendant');
    }
  }

  /** Drops ids whose inserted text is no longer in the field. */
  private syncMentions(): void {
    const value = this.field?.value ?? '';
    const kept = [...this.inserted].filter(([, text]) => value.includes(text));
    this.inserted = new Map(kept);
    const ids = kept.map(([id]) => id);
    const current = this.mentions();
    if (ids.length !== current.length || ids.some((id, i) => id !== current[i])) {
      this.mentions.set(ids);
    }
  }

  /** Where the trigger sits, relative to this element, measured with a mirror of the field. */
  private caretPosition(
    field: HTMLTextAreaElement | HTMLInputElement,
    index: number,
  ): ListPosition {
    const view = field.ownerDocument.defaultView;
    if (!view) {
      return { top: 0, left: 0 };
    }
    const style = view.getComputedStyle(field);
    const mirror = field.ownerDocument.createElement('div');
    for (const prop of MIRROR_PROPS) {
      mirror.style[prop] = style[prop];
    }
    mirror.style.position = 'absolute';
    mirror.style.visibility = 'hidden';
    mirror.style.whiteSpace = field instanceof HTMLTextAreaElement ? 'pre-wrap' : 'pre';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.top = '0';
    mirror.style.left = '-9999px';
    mirror.textContent = field.value.slice(0, index);
    const marker = field.ownerDocument.createElement('span');
    marker.textContent = field.value.slice(index) || '.';
    mirror.appendChild(marker);
    field.ownerDocument.body.appendChild(mirror);
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.4;
    const markerTop = marker.offsetTop;
    const markerLeft = marker.offsetLeft;
    mirror.remove();

    const hostRect = this.host.nativeElement.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    const top = fieldRect.top - hostRect.top + markerTop - field.scrollTop + lineHeight;
    const maxLeft = Math.max(0, hostRect.width - 256);
    const left = Math.min(
      Math.max(0, fieldRect.left - hostRect.left + markerLeft - field.scrollLeft),
      maxLeft,
    );
    return { top: Math.min(top, fieldRect.bottom - hostRect.top), left };
  }
}
