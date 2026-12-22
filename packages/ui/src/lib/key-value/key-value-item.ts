import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { elIconCheck, elIconCopy } from '../icon/icons';
import { ElKeyValue } from './key-value';

let nextKeyValueItemId = 0;

/** How long the copy button shows its "copied" state, in ms. */
export const EL_KEY_VALUE_COPIED_MS = 2000;

@Component({
  selector: 'el-key-value-item',
  imports: [ElButton],
  templateUrl: './key-value-item.html',
  styleUrl: './key-value-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    class: 'el-key-value-item',
    '[class.el-key-value-item--horizontal]': 'layout() === "horizontal"',
    '[class.el-key-value-item--stacked]': 'layout() === "stacked"',
    '[class.el-key-value-item--sm]': 'size() === "sm"',
    '[class.el-key-value-item--md]': 'size() === "md"',
    '[class.el-key-value-item--lg]': 'size() === "lg"',
    '[class.el-key-value-item--divided]': 'divided()',
    '[class.el-key-value-item--mono]': 'mono()',
  },
})
export class ElKeyValueItem {
  protected readonly checkIcon = elIconCheck;
  protected readonly copyIcon = elIconCopy;

  /** The key text. */
  readonly label = input.required<string>();
  /** Show a copy button next to the value. */
  readonly copyable = input(false, { transform: booleanAttribute });
  /** Text to copy. Defaults to the rendered text of the value. */
  readonly copyText = input('');
  /** Monospace value, for IDs, hashes, and keys. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Emits the copied text after a successful copy. */
  readonly copied = output<string>();

  private readonly parent = inject(ElKeyValue, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly valueEl =
    viewChild.required<ElementRef<HTMLElement>>('valueEl');
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly keyId = `el-key-value-key-${nextKeyValueItemId++}`;
  protected readonly justCopied = signal(false);

  protected readonly layout = computed(
    () => this.parent?.layout() ?? 'horizontal',
  );
  protected readonly size = computed(() => this.parent?.size() ?? 'md');
  protected readonly divided = computed(() => this.parent?.divided() ?? false);

  protected readonly copyAriaLabel = computed(() =>
    this.justCopied() ? `Copied ${this.label()}` : `Copy ${this.label()}`,
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());
  }

  protected async copy(): Promise<void> {
    const text =
      this.copyText() || this.valueEl().nativeElement.innerText.trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    this.clearTimer();
    this.justCopied.set(true);
    this.copied.emit(text);
    this.resetTimer = setTimeout(
      () => this.justCopied.set(false),
      EL_KEY_VALUE_COPIED_MS,
    );
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }
}
