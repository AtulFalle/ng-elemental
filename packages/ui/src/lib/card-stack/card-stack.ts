import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  PLATFORM_ID,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import {
  elIconChevronLeft,
  elIconChevronRight,
  elIconPause,
  elIconPlay,
} from '../icon/icons';
import { ElMotion, elRafLoop } from '../motion/motion';

export type ElCardStackMode = 'cycle' | 'dismiss';
export type ElCardStackDirection = 'left' | 'right';

export interface ElCardStackSwipe {
  /** Index of the card that was thrown. */
  readonly index: number;
  readonly direction: ElCardStackDirection;
}

/** Movement before a press counts as a drag, in px. */
const DRAG_START = 6;
/** Share of the card's width that throws it on release. */
const THROW_DISTANCE = 0.3;
/** Speed that throws it on release, in px per ms, after at least 20px. */
const THROW_SPEED = 0.5;
/** Keys and drags in here belong to the field. */
const EDITABLE = 'input, textarea, select, [contenteditable]';

interface Drag {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly card: HTMLElement;
  active: boolean;
  x: number;
  lastX: number;
  lastTime: number;
  speed: number;
}

/** Marks one card. A template, so only the cards near the top are rendered. */
@Directive({ selector: 'ng-template[elStackCard]' })
export class ElStackCard {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Pile of cards. Drag the top one sideways, use the buttons or the arrow keys
 * to move it out of the way: to the back of the pile (`cycle`) or off it
 * (`dismiss`).
 *
 * Cards settle with CSS transitions on their depth; the throw is a Web
 * Animation. Only the top card can be reached. Under reduced motion cards
 * cross-fade and do not follow the pointer.
 */
@Component({
  selector: 'el-card-stack',
  imports: [NgTemplateOutlet, ElIcon],
  templateUrl: './card-stack.html',
  styleUrl: './card-stack.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-card-stack',
    role: 'region',
    'aria-roledescription': 'card stack',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[class.el-card-stack--reduced]': 'reduced()',
    '[style.--el-card-stack-visible]': 'depth()',
    '[style.--el-card-stack-offset]': 'offset() + "px"',
    '[style.--el-card-stack-rotate]': 'rotate() + "deg"',
    '(keydown)': 'onKeydown($event)',
    '(pointerenter)': 'hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'focused.set(false)',
  },
})
export class ElCardStack {
  protected readonly chevronLeftIcon = elIconChevronLeft;
  protected readonly chevronRightIcon = elIconChevronRight;
  protected readonly playIcon = elIconPlay;
  protected readonly pauseIcon = elIconPause;

  /** `cycle` puts the top card at the back; `dismiss` takes it off the pile. */
  readonly mode = input<ElCardStackMode>('cycle');
  /** Cards that show, including the top one. */
  readonly visible = input(3, { transform: numberAttribute });
  /** How far each card behind sticks out below, in px. */
  readonly offset = input(12, { transform: numberAttribute });
  /** Turn per step back, in degrees. */
  readonly rotate = input(0, { transform: numberAttribute });
  /** Move on by itself after this many ms. 0 is off. */
  readonly autoAdvance = input(0, { transform: numberAttribute });
  /** Index of the top card. In `dismiss` it equals the card count once all are gone. */
  readonly index = model(0);
  /** Set to false to hide the buttons, when you have your own. */
  readonly controls = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly previousLabel = input('Previous card');
  readonly nextLabel = input('Next card');
  readonly pauseLabel = input('Stop moving on');
  readonly playLabel = input('Start moving on');
  /** Text between the buttons, also announced when the card changes. */
  readonly statusText = input((card: number, total: number) =>
    card > total ? 'No cards left' : `Card ${card} of ${total}`,
  );

  /** The top card was thrown: by a drag, a button, a key or `next()`. */
  readonly swiped = output<ElCardStackSwipe>();

  private readonly motion = inject(ElMotion);
  private readonly injector = inject(Injector);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly pile = viewChild.required<ElementRef<HTMLElement>>('pile');
  private readonly nextButton =
    viewChild<ElementRef<HTMLButtonElement>>('nextButton');

  protected readonly cards = contentChildren(ElStackCard);
  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  protected readonly paused = signal(false);
  protected readonly dragging = signal(false);
  /** Card on its way out; stays rendered until its animation ends. */
  private readonly leaving = signal<ElStackCard | null>(null);

  protected readonly depth = computed(() =>
    Math.max(1, Math.min(Math.floor(this.visible()), this.cards().length)),
  );
  /** `index`, safe when the list shrinks or the value is out of range. */
  protected readonly top = computed(() => {
    const count = this.cards().length;
    const index = Math.floor(this.index());
    if (this.mode() === 'dismiss') {
      return Math.min(Math.max(index, 0), count);
    }
    return count ? ((index % count) + count) % count : 0;
  });
  protected readonly empty = computed(() => this.top() >= this.cards().length);
  protected readonly atStart = computed(
    () => this.mode() === 'dismiss' && this.top() === 0,
  );

  /** Rendered cards, from the top down, plus one more that is ready to appear. */
  protected readonly slots = computed(() => {
    const cards = this.cards();
    const count = cards.length;
    const left = this.mode() === 'dismiss' ? count - this.top() : count;
    const slots = Array.from(
      { length: Math.min(this.depth() + 1, left) },
      (_, depth) => ({ card: cards[(this.top() + depth) % count], depth }),
    );
    const leaving = this.leaving();
    return leaving && !slots.some((slot) => slot.card === leaving)
      ? [...slots, { card: leaving, depth: this.depth() }]
      : slots;
  });

  protected readonly autoplay = computed(
    () => this.autoAdvance() > 0 && !this.reduced() && !this.empty(),
  );
  private readonly halted = computed(
    () =>
      !this.autoplay() ||
      this.paused() ||
      this.hovered() ||
      this.focused() ||
      this.dragging() ||
      this.cards().length < 2,
  );
  /** Silent while it moves by itself; polite once a person is in control. */
  protected readonly live = computed(() => (this.halted() ? 'polite' : 'off'));
  protected readonly status = computed(() =>
    this.statusText()(this.top() + 1, this.cards().length),
  );

  private drag: Drag | null = null;
  private blockClick = false;
  private elapsed = 0;
  private readonly timer = elRafLoop(
    (dt) => {
      this.elapsed += dt;
      if (this.elapsed >= this.autoAdvance()) {
        this.elapsed = 0;
        this.next();
      }
    },
    { host: this.host, autoStart: false },
  );

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    effect(() => {
      const halted = this.halted();
      this.top();
      untracked(() => {
        this.elapsed = 0;
        if (halted) {
          this.timer.stop();
        } else {
          this.timer.start();
        }
      });
    });

    // A drag that ends on a link must not follow it. Capture runs first.
    const onClick = (event: Event) => {
      if (this.blockClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    this.host.addEventListener('click', onClick, true);
    inject(DestroyRef).onDestroy(() =>
      this.host.removeEventListener('click', onClick, true),
    );
  }

  /** Throw the top card. */
  next(direction: ElCardStackDirection = 'left'): void {
    this.throwTop(direction);
  }

  /** Bring the last thrown card back. */
  previous(): void {
    if (this.atStart() || this.cards().length < 2) {
      return;
    }
    const count = this.cards().length;
    this.keepFocus();
    this.leaving.set(null);
    this.index.set(
      this.mode() === 'dismiss'
        ? this.top() - 1
        : (this.top() - 1 + count) % count,
    );
    this.afterRender(() => {
      const card = this.topCard();
      if (this.reduced()) {
        this.fade(card, 0, 1);
      } else {
        card?.animate(
          [
            { translate: '-110%', rotate: '-12deg', opacity: 0 },
            { translate: '0', rotate: '0deg', opacity: 1 },
          ],
          this.timing('--el-duration-slow', '--el-ease-decelerate'),
        );
      }
    });
  }

  private throwTop(direction: ElCardStackDirection): void {
    const count = this.cards().length;
    if (this.empty() || (this.mode() === 'cycle' && count < 2)) {
      return;
    }
    const element = this.topCard();
    const card = this.cards()[this.top()];
    const index = this.top();
    this.keepFocus();
    // Move the pile up first, so the next card rises while this one flies.
    this.leaving.set(card);
    this.index.set(this.mode() === 'dismiss' ? index + 1 : (index + 1) % count);
    this.swiped.emit({ index, direction });
    this.afterRender(() => {
      const from = {
        translate: element?.style.translate || '0px',
        rotate: element?.style.rotate || '0deg',
      };
      if (element) {
        element.style.translate = '';
        element.style.rotate = '';
      }
      const side = direction === 'left' ? -1 : 1;
      const out = this.reduced()
        ? this.fade(element, 1, 0)
        : element?.animate(
            [
              { ...from, opacity: 1, zIndex: 100 },
              {
                translate: `${side * 110}%`,
                rotate: `${side * 12}deg`,
                opacity: 0,
                zIndex: 100,
              },
            ],
            this.timing('--el-duration-slow', '--el-ease-standard'),
          );
      void out?.finished.then(
        () => {
          if (this.leaving() === card) {
            this.leaving.set(null);
          }
          // In a short pile the same card is already at the back: fade it in.
          if (element?.isConnected && !this.reduced()) {
            element.animate(
              [{ opacity: 0 }, {}],
              this.timing('--el-duration-fast', '--el-ease-standard'),
            );
          }
        },
        () => undefined,
      );
    });
  }

  private topCard(): HTMLElement | null {
    return this.pile().nativeElement.querySelector<HTMLElement>(
      ':scope > .el-card-stack__card--top',
    );
  }

  private fade(card: HTMLElement | null, from: number, to: number) {
    return card?.animate(
      [
        { opacity: from, zIndex: 100 },
        { opacity: to, zIndex: 100 },
      ],
      { duration: 120, easing: 'linear' },
    );
  }

  private timing(duration: string, easing: string): KeyframeAnimationOptions {
    const style = getComputedStyle(this.host);
    const value = style.getPropertyValue(duration).trim();
    const amount = parseFloat(value) || 0;
    return {
      duration: value.endsWith('ms') ? amount : amount * 1000,
      easing: style.getPropertyValue(easing).trim() || 'ease',
    };
  }

  private afterRender(fn: () => void): void {
    afterNextRender(fn, { injector: this.injector });
  }

  /** The top card is about to become inert; do not lose focus with it. */
  private keepFocus(): void {
    const active = this.host.ownerDocument.activeElement;
    if (active && this.pile().nativeElement.contains(active)) {
      this.nextButton()?.nativeElement.focus({ preventScroll: true });
    }
  }

  protected onFocusIn(event: FocusEvent): void {
    // The pause button itself must not count, or pressing it shows nothing.
    const target = event.target as HTMLElement;
    this.focused.set(!target.closest('.el-card-stack__toggle'));
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      target.closest(EDITABLE)
    ) {
      return;
    }
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      event.preventDefault();
      this.next();
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      event.preventDefault();
      this.previous();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    this.blockClick = false;
    const target = event.target as HTMLElement;
    const card = target.closest<HTMLElement>('.el-card-stack__card--top');
    if (
      !card ||
      this.drag ||
      event.button !== 0 ||
      target.closest(EDITABLE) ||
      (this.mode() === 'cycle' && this.cards().length < 2)
    ) {
      return;
    }
    this.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      card,
      active: false,
      x: 0,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const x = event.clientX - drag.startX;
    if (!drag.active) {
      if (Math.abs(event.clientY - drag.startY) > DRAG_START * 2) {
        this.drag = null;
        return;
      }
      if (Math.abs(x) < DRAG_START) {
        return;
      }
      drag.active = true;
      this.dragging.set(true);
      this.pile().nativeElement.setPointerCapture?.(event.pointerId);
    }
    const dt = event.timeStamp - drag.lastTime;
    if (dt > 0) {
      drag.speed = (event.clientX - drag.lastX) / dt;
    }
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    drag.x = x;
    if (!this.reduced()) {
      drag.card.style.translate = `${x}px`;
      drag.card.style.rotate = `${(x * 0.04).toFixed(2)}deg`;
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    this.drag = null;
    this.dragging.set(false);
    if (!drag.active) {
      return;
    }
    this.blockClick = true;
    const { x, card } = drag;
    // A pause before letting go means the speed no longer counts.
    const speed = event.timeStamp - drag.lastTime > 100 ? 0 : drag.speed;
    const flung =
      Math.abs(speed) > THROW_SPEED && Math.abs(x) > 20 && speed * x > 0;
    if (
      event.type === 'pointerup' &&
      (flung || Math.abs(x) > card.offsetWidth * THROW_DISTANCE)
    ) {
      this.throwTop(x < 0 ? 'left' : 'right');
      return;
    }
    card.style.translate = '';
    card.style.rotate = '';
  }
}
