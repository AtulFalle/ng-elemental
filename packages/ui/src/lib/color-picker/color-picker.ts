import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';
import { popoverPanelPosition } from '../popover/popover-position';
import { ElColorArea } from './color-area';
import { parseColor, type ElColorFormat } from './color';

export { ElColorArea } from './color-area';
export {
  formatColor,
  hsvToRgb,
  oklchToRgb,
  parseColor,
  rgbToHex,
  rgbToHsv,
  rgbToOklch,
  type ElColorFormat,
  type ElHsv,
  type ElRgb,
} from './color';

/** Eight colours for `swatches`, one per hue family plus near-black. */
export const EL_COLOR_SWATCHES: readonly string[] = [
  '#171717',
  '#dc2626',
  '#ea580c',
  '#16a34a',
  '#0d9488',
  '#2563eb',
  '#7c3aed',
  '#db2777',
];

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElColorPickerError {
  readonly kind: string;
  readonly message?: string;
}

let nextColorPickerId = 0;

/**
 * A button that shows the colour and its value, and opens `el-color-area` in a panel.
 * `value` is a `model()` in hex, `rgb()` or `oklch()`, so Angular forms bind to it.
 */
@Component({
  selector: 'el-color-picker',
  imports: [ElIcon, ElColorArea],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-color-picker',
    '[class.el-color-picker--open]': 'open()',
    '[class.el-color-picker--swatch-only]': 'swatchOnly()',
    '[class.el-color-picker--error]': 'showError()',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElColorPicker {
  /** The colour in `format`, or `null`. Two-way with `[(value)]`; what Angular forms bind. */
  readonly value = model<string | null>(null);
  readonly format = input<ElColorFormat>('hex');
  /** Shows the alpha slider. */
  readonly alpha = input(false, { transform: booleanAttribute });
  readonly swatches = input<readonly string[]>([]);
  readonly eyeDropper = input(true, { transform: booleanAttribute });
  /** Shows only the colour in the button, for tight rows such as a theme editor. */
  readonly swatchOnly = input(false, { transform: booleanAttribute });
  readonly placeholder = input('Pick a colour');
  /** Name of the colour, such as "Brand colour". Inside `el-field` the field's label names it. */
  readonly ariaLabel = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly ElColorPickerError[]>([]);

  /** Fires when the panel closes, or focus leaves the closed picker, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly chevron = elIconChevronDown;
  protected readonly field = inject(EL_FIELD, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly baseId = `el-color-picker-${nextColorPickerId++}`;
  protected readonly panelId = `${this.baseId}-panel`;
  protected readonly valueId = `${this.baseId}-value`;
  protected readonly open = signal(false);
  /** Viewport coordinates of the open panel: it is `position: fixed`, so scroll areas do not clip it. */
  protected readonly panelLeft = signal(0);
  protected readonly panelTop = signal(0);
  private readonly onReposition = () => this.place();
  /** The panel grows after its first render (fields, the eyedropper), so size changes re-place it. */
  private resizeObserver: ResizeObserver | null = null;

  protected readonly swatchColor = computed(() =>
    parseColor(this.value()) ? this.value() : null,
  );
  protected readonly text = computed(() => this.value() || this.placeholder());
  protected readonly name = computed(() => this.ariaLabel() || 'Colour');
  protected readonly controlId = computed(() => this.field?.controlId() ?? null);
  protected readonly labelledBy = computed(() => {
    const labelId = this.field?.labelId();
    return !this.ariaLabel() && labelId ? `${labelId} ${this.valueId}` : null;
  });

  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    const unregister = this.field?.register(this);
    if (unregister) {
      destroyRef.onDestroy(unregister);
    }
    destroyRef.onDestroy(() => this.unlisten());

    afterRenderEffect(() => {
      const open = this.open() && !!this.panelRef();
      untracked(() => {
        this.unlisten();
        const panel = this.panelRef()?.nativeElement;
        if (open && panel) {
          this.place();
          this.resizeObserver = new ResizeObserver(this.onReposition);
          this.resizeObserver.observe(panel);
          window.addEventListener('scroll', this.onReposition, true);
          window.addEventListener('resize', this.onReposition);
        }
      });
    });
  }

  focus(options?: FocusOptions): void {
    this.triggerRef().nativeElement.focus(options);
  }

  protected toggle(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.open()) {
      this.close(true);
      return;
    }
    this.open.set(true);
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>('.el-color-area__area')
          ?.focus(),
      { injector: this.injector },
    );
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }

  onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (this.open() && target && !this.host.nativeElement.contains(target)) {
      this.close();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    if (!next && this.open()) {
      // The eyedropper and the browser chrome take focus without a target; keep the panel.
      return;
    }
    if (this.open()) {
      this.close();
    } else {
      this.touch.emit();
    }
  }

  /** Below the button and lined up with its start edge; above it when there is no room below. */
  private place(): void {
    const panel = this.panelRef()?.nativeElement;
    const trigger = this.triggerRef().nativeElement;
    const view = trigger.ownerDocument.defaultView;
    if (!panel || !view) {
      return;
    }
    const size = panel.getBoundingClientRect();
    const placed = popoverPanelPosition({
      trigger: trigger.getBoundingClientRect(),
      panelWidth: size.width,
      panelHeight: size.height,
      placement: 'bottom',
      align: 'start',
      rtl: view.getComputedStyle(trigger).direction === 'rtl',
      viewWidth: view.innerWidth,
      viewHeight: view.innerHeight,
    });
    this.panelLeft.set(placed.left);
    this.panelTop.set(placed.top);
  }

  private unlisten(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onReposition, true);
      window.removeEventListener('resize', this.onReposition);
    }
  }

  private close(refocus = false): void {
    this.open.set(false);
    this.touch.emit();
    if (refocus) {
      this.focus();
    }
  }
}
