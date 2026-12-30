import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { elIconPlus } from '../icon/icons';
import { ElMotion } from '../motion/motion';

/** Corner of the viewport, or of the positioned parent when `fixed` is false. */
export type ElFabPosition =
  'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';
/** How actions open: a column with labels, or a quarter circle of icons. */
export type ElFabLayout = 'list' | 'fan';

/** Distance of fan actions from the centre of the main button, in pixels. */
export const EL_FAB_FAN_RADIUS = 80;

/**
 * Offsets of `count` fan actions on a quarter circle, from straight up (or down, at the top)
 * to straight towards the inline start (or end), in pixels. `toward` is -1 when the arc
 * opens to the left of the screen and 1 when it opens to the right.
 */
export function fabFanOffsets(
  count: number,
  vertical: 1 | -1,
  toward: 1 | -1,
  radius = EL_FAB_FAN_RADIUS,
): { x: number; y: number }[] {
  return Array.from({ length: count }, (_item, index) => {
    const angle = count === 1 ? 0 : (index / (count - 1)) * (Math.PI / 2);
    const round = (value: number) => Math.round(value * 100) / 100 || 0;
    return {
      x: round(Math.sin(angle) * radius * toward),
      y: round(-Math.cos(angle) * radius * vertical),
    };
  });
}

let nextId = 0;

/** One action of a floating action button: an icon button with a label. */
@Component({
  selector: 'el-fab-action',
  template: `<button
      #button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="el-fab-action__button"
      [attr.aria-label]="label()"
      [disabled]="disabled()"
      (click)="activate()"
    >
      <el-icon [icon]="icon()" />
    </button>
    <span class="el-fab-action__label" aria-hidden="true">{{ label() }}</span>`,
  styleUrl: './fab-action.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElIcon],
  host: {
    class: 'el-fab-action',
    role: 'none',
    '[style.translate]': 'translate()',
    '[style.transition-delay.ms]': 'shown() ? index() * 30 : 0',
  },
})
export class ElFabAction {
  readonly icon = input.required<ElIconSource>();
  /** Accessible name, and the text shown beside the icon in the list layout. */
  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Fires when the action is chosen; the menu then closes. */
  readonly selected = output<void>();

  /** @internal Set by `el-fab`. */
  readonly offset = signal({ x: 0, y: 0 });
  /** @internal Set by `el-fab`. */
  readonly index = signal(0);
  /** @internal Set by `el-fab`: open, in the fan layout. */
  readonly shown = signal(false);
  protected readonly translate = computed(() => {
    const { x, y } = this.offset();
    return this.shown() ? `${x}px ${y}px` : null;
  });
  /** @internal Set by `el-fab`. */
  closeParent: (() => void) | null = null;

  private readonly button =
    viewChild.required<ElementRef<HTMLButtonElement>>('button');

  focus(): void {
    this.button().nativeElement.focus();
  }

  protected activate(): void {
    this.selected.emit();
    this.closeParent?.();
  }
}

/**
 * A floating button for the main action of a screen. With `el-fab-action` children it is a
 * menu button: the actions open as a list with labels or as a fan of icons. It keeps clear
 * of the device's safe-area insets.
 */
@Component({
  selector: 'el-fab',
  templateUrl: './fab.html',
  styleUrl: './fab.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElIcon],
  host: {
    class: 'el-fab',
    '[class.el-fab--contained]': '!fixed()',
    '[class.el-fab--open]': 'open()',
    '[class.el-fab--fan]': 'layout() === "fan"',
    '[class.el-fab--top]': 'position().startsWith("top")',
    '[class.el-fab--start]': 'position().endsWith("start")',
    '[class.el-fab--extended]': 'extended()',
    '[class.el-fab--still]': 'motion.reduced()',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElFab {
  protected readonly motion = inject(ElMotion);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly id = `el-fab-${nextId++}`;

  /** Accessible name; also the visible text when `extended`. */
  readonly label = input.required<string>();
  readonly icon = input<ElIconSource>(elIconPlus);
  /** Shows the label next to the icon (on screens wider than 30rem). */
  readonly extended = input(false, { transform: booleanAttribute });
  readonly position = input<ElFabPosition>('bottom-end');
  /** Fixed to the viewport. False places it in the nearest positioned parent instead. */
  readonly fixed = input(true, { transform: booleanAttribute });
  readonly layout = input<ElFabLayout>('list');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Whether the actions are open. Two-way with `[(open)]`. */
  readonly open = model(false);

  /** Fires on click when there are no actions. */
  readonly action = output<void>();

  protected readonly actions = contentChildren(ElFabAction);
  protected readonly hasActions = computed(() => this.actions().length > 0);
  protected readonly menuId = `${this.id}-menu`;
  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly rtl = signal(false);

  constructor() {
    effect(() => {
      const actions = this.actions();
      const top = this.position().startsWith('top');
      const start = this.position().endsWith('start');
      // At the end edge the arc opens towards the start, and the other way round.
      const towardStart = start ? 1 : -1;
      const toward = (this.rtl() ? -towardStart : towardStart) as 1 | -1;
      const offsets =
        this.layout() === 'fan'
          ? fabFanOffsets(actions.length, top ? -1 : 1, toward)
          : [];
      const fanOpen = this.layout() === 'fan' && this.open();
      actions.forEach((action, index) => {
        action.index.set(index);
        action.shown.set(fanOpen);
        action.offset.set(offsets[index] ?? { x: 0, y: 0 });
        action.closeParent = () => this.close(true);
      });
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const doc = this.host.ownerDocument;
      this.rtl.set(getComputedStyle(this.host).direction === 'rtl');
      const onPointerDown = (event: PointerEvent) => {
        if (this.open() && !this.host.contains(event.target as Node)) {
          this.close(false);
        }
      };
      doc.addEventListener('pointerdown', onPointerDown, true);
      destroyRef.onDestroy(() =>
        doc.removeEventListener('pointerdown', onPointerDown, true),
      );
    });
  }

  protected onTriggerClick(): void {
    if (!this.hasActions()) {
      this.action.emit();
      return;
    }
    if (this.open()) {
      this.close(true);
    } else {
      this.openMenu(0);
    }
  }

  /** Opens the actions and focuses one: 0 for the first, -1 for the last. */
  openMenu(focus: 0 | -1 = 0): void {
    if (this.disabled() || !this.hasActions()) {
      return;
    }
    this.rtl.set(getComputedStyle(this.host).direction === 'rtl');
    this.open.set(true);
    afterNextRender(
      () => this.focusAction(focus === 0 ? 0 : this.enabled().length - 1),
      {
        injector: this.injector,
      },
    );
  }

  /** Closes the actions; with `refocus`, focus goes back to the main button. */
  close(refocus = true): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    if (refocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.hasActions()) {
      return;
    }
    const onTrigger = event.target === this.trigger().nativeElement;
    const enabled = this.enabled();
    const current = enabled.findIndex((action) =>
      this.elementOf(action)?.contains(event.target as Node),
    );
    // Along the stack, the first action is next to the main button.
    const away = this.position().startsWith('top') ? 'ArrowDown' : 'ArrowUp';
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowDown':
        event.preventDefault();
        if (onTrigger) {
          this.openMenu(event.key === away ? 0 : -1);
        } else if (current >= 0) {
          const step = event.key === away ? 1 : -1;
          this.focusAction((current + step + enabled.length) % enabled.length);
        }
        break;
      case 'Home':
        if (!onTrigger && this.open()) {
          event.preventDefault();
          this.focusAction(0);
        }
        break;
      case 'End':
        if (!onTrigger && this.open()) {
          event.preventDefault();
          this.focusAction(enabled.length - 1);
        }
        break;
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          event.stopPropagation();
          this.close(true);
        }
        break;
      case 'Tab':
        if (this.open()) {
          this.close(false);
        }
        break;
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.open() && next && !this.host.contains(next)) {
      this.close(false);
    }
  }

  private enabled(): ElFabAction[] {
    return this.actions().filter((action) => !action.disabled());
  }

  private focusAction(index: number): void {
    this.enabled()[index]?.focus();
  }

  private elementOf(action: ElFabAction): Element | undefined {
    const index = this.actions().indexOf(action);
    return this.host.querySelectorAll('el-fab-action')[index];
  }
}
