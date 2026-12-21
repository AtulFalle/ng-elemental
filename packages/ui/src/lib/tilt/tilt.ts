import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  booleanAttribute,
  type ComponentRef,
  createComponent,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion } from '../motion/motion';
import { ElTiltGlare } from './tilt-glare';

/** Largest rotation `tiltMax` accepts, in degrees, so content stays readable. */
export const EL_TILT_MAX_ANGLE = 20;

const TRANSFORM =
  'perspective(var(--el-tilt-perspective, 800px)) rotateX(var(--el-tilt-x, 0deg)) rotateY(var(--el-tilt-y, 0deg)) scale(var(--el-tilt-scale, 1))';
const FOLLOW =
  'transform calc(var(--el-duration-fast) * var(--el-motion-scale, 1)) var(--el-ease-decelerate)';
const RELEASE =
  'transform calc(var(--el-duration-slow) * var(--el-motion-scale, 1)) var(--el-ease-spring)';

/**
 * Rotates the host in 3D toward the pointer, with optional scale while hovered
 * and an optional glare sheen whose bright side faces the pointer.
 *
 * Writes `--el-tilt-x` / `--el-tilt-y` on the host and an inline `transform`
 * that reads them, so it replaces any `transform` the host had while it is
 * tilted. Mouse and trackpad only: nothing happens for touch and pen input,
 * on coarse pointers, under reduced motion, or on the server. Pointer moves are
 * read only while the pointer is over the host, at most once per frame, without
 * change detection.
 */
@Directive({
  selector: '[elTilt]',
  host: { class: 'el-tilt' },
})
export class ElTilt {
  /** Largest rotation on each axis, in degrees (capped at 20). */
  readonly tiltMax = input(8);
  /** Scale while the pointer is over the host; 1 keeps the size. */
  readonly tiltScale = input(1);
  /** Add a sheen that follows the pointer. */
  readonly tiltGlare = input(false, { transform: booleanAttribute });
  /** Distance of the viewer, in px. Smaller values exaggerate the depth. */
  readonly tiltPerspective = input(800);
  /** Return to rest when the pointer leaves. Off keeps the last tilt. */
  readonly tiltReset = input(true, { transform: booleanAttribute });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  /** Browser with a fine pointer, after the first render. */
  private readonly armed = signal(false);

  private glareRef: ComponentRef<ElTiltGlare> | null = null;
  private restoredPosition: string | null = null;
  private baseTransition = '';
  private frame = 0;
  private pointerX = 0;
  private pointerY = 0;
  private tilted = false;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const host = this.element;
    const view = host.ownerDocument.defaultView;

    const allowed = (event: PointerEvent) =>
      this.armed() &&
      !this.motion.reduced() &&
      (!event.pointerType || event.pointerType === 'mouse');

    const onMove = (event: PointerEvent) => {
      if (!allowed(event)) {
        return;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      if (!this.frame) {
        this.frame = view?.requestAnimationFrame(() => this.update()) ?? 0;
      }
    };
    const onLeave = () => {
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
      if (this.tiltReset()) {
        this.rest();
      }
      this.glare()?.classList.remove('el-tilt-glare--on');
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    afterNextRender(() => {
      const computed = view?.getComputedStyle(host);
      if (computed?.display === 'inline') {
        // transform has no effect on inline boxes such as a custom element host.
        host.style.display = 'inline-block';
      }
      const own =
        computed &&
        !(
          computed.transitionProperty === 'all' &&
          computed.transitionDuration === '0s'
        )
          ? computed.transition
          : '';
      this.baseTransition = own ? `${own}, ` : '';
      this.armed.set(view?.matchMedia?.('(pointer: fine)').matches ?? false);
    });

    // Glare layer: created when asked for, removed when turned off.
    effect(() => {
      const wanted = this.armed() && this.tiltGlare() && !this.motion.reduced();
      untracked(() => (wanted ? this.mountGlare() : this.unmountGlare()));
    });

    // Reduced motion switched on mid-tilt, or the tilt was turned off.
    effect(() => {
      if (this.motion.reduced()) {
        untracked(() => this.rest(true));
      }
    });

    inject(DestroyRef).onDestroy(() => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
      }
      this.unmountGlare();
    });
  }

  private update(): void {
    this.frame = 0;
    const host = this.element;
    // The box of a tilted element is skewed; its centre and its layout size are not.
    const rect = host.getBoundingClientRect();
    const halfWidth = Math.max(host.offsetWidth, 1) / 2;
    const halfHeight = Math.max(host.offsetHeight, 1) / 2;
    const nx = clamp(
      (this.pointerX - (rect.left + rect.width / 2)) / halfWidth,
      -1,
      1,
    );
    const ny = clamp(
      (this.pointerY - (rect.top + rect.height / 2)) / halfHeight,
      -1,
      1,
    );
    const max = clamp(this.tiltMax(), 0, EL_TILT_MAX_ANGLE);

    const style = host.style;
    if (!this.tilted) {
      this.tilted = true;
      style.transform = TRANSFORM;
      style.transition = this.baseTransition + FOLLOW;
      style.willChange = 'transform';
    }
    style.setProperty(
      '--el-tilt-perspective',
      `${Math.max(this.tiltPerspective(), 100)}px`,
    );
    style.setProperty('--el-tilt-scale', String(Math.max(this.tiltScale(), 0)));
    // The edge under the pointer moves away from the viewer, as if pressed.
    style.setProperty('--el-tilt-x', `${(-ny * max).toFixed(2)}deg`);
    style.setProperty('--el-tilt-y', `${(nx * max).toFixed(2)}deg`);

    const glare = this.glare();
    if (glare) {
      const angle = (Math.atan2(-nx, ny) * 180) / Math.PI;
      glare.style.setProperty(
        '--el-tilt-glare-angle',
        `${angle.toFixed(1)}deg`,
      );
      glare.style.setProperty(
        '--el-tilt-glare-opacity',
        Math.min(Math.hypot(nx, ny), 1).toFixed(3),
      );
      glare.classList.add('el-tilt-glare--on');
    }
  }

  /** Back to the resting state; `immediate` drops the spring. */
  private rest(immediate = false): void {
    if (!this.tilted) {
      return;
    }
    this.tilted = false;
    const style = this.element.style;
    style.transition = immediate ? '' : this.baseTransition + RELEASE;
    style.setProperty('--el-tilt-x', '0deg');
    style.setProperty('--el-tilt-y', '0deg');
    style.setProperty('--el-tilt-scale', '1');
    style.removeProperty('will-change');
    if (immediate) {
      style.removeProperty('transform');
    }
  }

  private glare(): HTMLElement | null {
    return (this.glareRef?.location.nativeElement as HTMLElement) ?? null;
  }

  private mountGlare(): void {
    if (this.glareRef) {
      return;
    }
    const host = this.element;
    const view = host.ownerDocument.defaultView;
    const ref = createComponent(ElTiltGlare, {
      environmentInjector: this.environmentInjector,
    });
    const glare = ref.location.nativeElement as HTMLElement;
    if (view?.getComputedStyle(host).position === 'static') {
      this.restoredPosition = host.style.position;
      host.style.position = 'relative';
    }
    glare.style.borderRadius = this.radius();
    host.appendChild(glare);
    this.appRef.attachView(ref.hostView);
    this.glareRef = ref;
  }

  private unmountGlare(): void {
    if (this.restoredPosition !== null) {
      this.element.style.position = this.restoredPosition;
      this.restoredPosition = null;
    }
    const ref = this.glareRef;
    if (!ref) {
      return;
    }
    this.appRef.detachView(ref.hostView);
    (ref.location.nativeElement as HTMLElement).remove();
    ref.destroy();
    this.glareRef = null;
  }

  /** Corner radius of the host, or of its first child for wrappers such as `el-card`. */
  private radius(): string {
    const view = this.element.ownerDocument.defaultView;
    const own = view?.getComputedStyle(this.element).borderRadius;
    if (own && own !== '0px') {
      return own;
    }
    const child = this.element.firstElementChild;
    const nested = child ? view?.getComputedStyle(child).borderRadius : null;
    return nested && nested !== '0px' ? nested : 'inherit';
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
