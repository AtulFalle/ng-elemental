import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion, elInViewport } from '../motion/motion';

/** Furthest the host moves from its place, in px, so clicks still land. */
export const EL_MAGNET_MAX_OFFSET = 12;

const FOLLOW =
  'translate calc(var(--el-duration-fast) * var(--el-motion-scale, 1)) var(--el-ease-decelerate)';
const RELEASE =
  'translate calc(var(--el-duration-slow) * var(--el-motion-scale, 1)) var(--el-ease-spring)';

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * Pulls the host a few pixels toward the pointer while the pointer is within
 * `magnetRadius` px of it, and springs it back when the pointer leaves.
 *
 * Writes the CSS `translate` property, so it composes with any `transform` the
 * host already has. The offset is capped at 12px, so the hit area stays under
 * the pointer. Only for fine pointers (mouse, trackpad); nothing happens on
 * touch, under reduced motion, or on the server. Pointer moves are read on the
 * document only while the host is on screen, at most once per frame, and do not
 * run change detection.
 */
@Directive({
  selector: '[elMagnet]',
  host: { class: 'el-magnet' },
})
export class ElMagnet {
  /** Share of the pointer's distance from the centre that the host follows, 0–1. */
  readonly magnetStrength = input(0.25);
  /** How far outside its box the pointer still pulls the host, in px. */
  readonly magnetRadius = input(60);
  readonly magnetDisabled = input(false, { transform: booleanAttribute });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly onScreen = elInViewport(this.element);
  /** Browser with a fine pointer, after the first render. */
  private readonly armed = signal(false);

  private box: Box | null = null;
  private pointerX = 0;
  private pointerY = 0;
  private frame = 0;
  private active = false;
  private offsetX = 0;
  private offsetY = 0;
  /** The host's own transitions, kept alongside ours. */
  private baseTransition = '';

  constructor() {
    if (!this.browser) {
      return;
    }
    const doc = this.element.ownerDocument;
    const view = doc.defaultView;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      if (!this.frame) {
        this.frame = view?.requestAnimationFrame(() => this.update()) ?? 0;
      }
    };
    const invalidate = () => {
      this.box = null;
    };
    const onLeaveWindow = () => this.release();

    let listening = false;
    const listen = (on: boolean) => {
      if (on === listening) {
        return;
      }
      listening = on;
      const method = on ? 'addEventListener' : 'removeEventListener';
      doc[method]('pointermove', onMove as EventListener, { passive: true });
      doc.documentElement[method]('pointerleave', onLeaveWindow);
      view?.[method]('scroll', invalidate, { passive: true, capture: true });
      view?.[method]('resize', invalidate, { passive: true });
      if (!on) {
        this.release();
      }
    };

    afterNextRender(() => {
      const finePointer =
        view?.matchMedia?.('(pointer: fine)').matches ?? false;
      if (view?.getComputedStyle(this.element).display === 'inline') {
        // translate has no effect on inline boxes such as a custom element host.
        this.element.style.display = 'inline-block';
      }
      const computed = view?.getComputedStyle(this.element);
      const ownTransition =
        computed &&
        !(
          computed.transitionProperty === 'all' &&
          computed.transitionDuration === '0s'
        )
          ? computed.transition
          : '';
      this.baseTransition = ownTransition ? `${ownTransition}, ` : '';
      this.armed.set(finePointer);
    });

    effect(() => {
      const on =
        this.armed() &&
        this.onScreen() &&
        !this.motion.reduced() &&
        !this.magnetDisabled();
      untracked(() => listen(on));
    });

    inject(DestroyRef).onDestroy(() => {
      listen(false);
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
      }
    });
  }

  private update(): void {
    this.frame = 0;
    const box = (this.box ??= this.measure());
    const radius = Math.max(this.magnetRadius(), 0);
    const inside =
      this.pointerX >= box.left - radius &&
      this.pointerX <= box.right + radius &&
      this.pointerY >= box.top - radius &&
      this.pointerY <= box.bottom + radius;
    if (!inside) {
      this.release();
      return;
    }
    const strength = Math.min(Math.max(this.magnetStrength(), 0), 1);
    let x = (this.pointerX - (box.left + box.right) / 2) * strength;
    let y = (this.pointerY - (box.top + box.bottom) / 2) * strength;
    const length = Math.hypot(x, y);
    if (length > EL_MAGNET_MAX_OFFSET) {
      x = (x / length) * EL_MAGNET_MAX_OFFSET;
      y = (y / length) * EL_MAGNET_MAX_OFFSET;
    }
    this.write(x, y, FOLLOW);
    this.active = true;
  }

  /** Box of the host at rest: the measured box minus the current translate. */
  private measure(): Box {
    const rect = this.element.getBoundingClientRect();
    const current = this.element.ownerDocument.defaultView
      ?.getComputedStyle(this.element)
      .translate.split(' ')
      .map((part) => parseFloat(part) || 0) ?? [0, 0];
    const dx = current[0] ?? 0;
    const dy = current[1] ?? 0;
    return {
      left: rect.left - dx,
      top: rect.top - dy,
      right: rect.right - dx,
      bottom: rect.bottom - dy,
    };
  }

  private release(): void {
    if (!this.active) {
      return;
    }
    this.active = false;
    this.write(0, 0, RELEASE);
  }

  private write(x: number, y: number, transition: string): void {
    if (x === this.offsetX && y === this.offsetY) {
      return;
    }
    this.offsetX = x;
    this.offsetY = y;
    const style = this.element.style;
    style.transition = this.baseTransition + transition;
    if (x === 0 && y === 0) {
      style.removeProperty('translate');
    } else {
      style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    }
  }
}
