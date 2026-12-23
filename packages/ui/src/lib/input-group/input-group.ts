import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import {
  EL_INPUT_GROUP,
  type ElInputGroupContext,
  type ElInputGroupControl,
} from '../input/input';

/** Elements that act on their own. Text and icons are everything else. */
const INTERACTIVE =
  'a, button, input, select, textarea, [tabindex], el-button, el-select, el-input';

let nextAddonId = 0;

/**
 * Text, an icon or a control beside the input. Put `elInputGroupStart` or `elInputGroupEnd`
 * on it. Text is added to the input's accessible description.
 */
@Directive({
  selector: '[elInputGroupStart], [elInputGroupEnd]',
  host: { '[attr.id]': 'elementId' },
})
export class ElInputGroupAddon {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The element's own id, or a generated one. */
  readonly elementId =
    this.host.nativeElement.id || `el-input-group-addon-${nextAddonId++}`;

  /** The addon holds text and no control, so the input is described by it. */
  readonly describes = signal(false);

  constructor() {
    afterNextRender(() => {
      const element = this.host.nativeElement;
      this.describes.set(
        !element.matches(INTERACTIVE) &&
          !element.querySelector(INTERACTIVE) &&
          !!element.textContent?.trim(),
      );
    });
  }
}

/**
 * One border around an `el-input` and the text, icons, buttons or select beside it. The
 * group takes its size, error and disabled state from the input.
 */
@Component({
  selector: 'el-input-group',
  templateUrl: './input-group.html',
  styleUrl: './input-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: EL_INPUT_GROUP, useExisting: forwardRef(() => ElInputGroup) },
  ],
  host: {
    class: 'el-input-group',
    '[class.el-input-group--sm]': 'size() === "sm"',
    '[class.el-input-group--md]': 'size() === "md"',
    '[class.el-input-group--lg]': 'size() === "lg"',
    '[class.el-input-group--disabled]': 'disabled()',
    '[class.el-input-group--error]': 'showError()',
    '(click)': 'onClick($event)',
  },
})
export class ElInputGroup implements ElInputGroupContext {
  private readonly addons = contentChildren(ElInputGroupAddon, {
    descendants: true,
  });
  private readonly control = signal<ElInputGroupControl | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly size = computed(() => this.control()?.size() ?? 'md');
  protected readonly disabled = computed(
    () => this.control()?.disabled() ?? false,
  );
  protected readonly showError = computed(
    () => this.control()?.showError() ?? false,
  );

  readonly describedBy = computed(() =>
    this.addons()
      .filter((addon) => addon.describes())
      .map((addon) => addon.elementId)
      .join(' '),
  );

  register(control: ElInputGroupControl): () => void {
    this.control.set(control);
    return () => {
      if (this.control() === control) {
        this.control.set(null);
      }
    };
  }

  /** A click on text or an icon focuses the input, like a click on its label. */
  protected onClick(event: Event): void {
    const control = this.control();
    if (!control || control.disabled()) {
      return;
    }
    const own = (event.target as HTMLElement).closest(INTERACTIVE);
    if (own && this.host.nativeElement.contains(own)) {
      return;
    }
    control.focus();
  }
}
