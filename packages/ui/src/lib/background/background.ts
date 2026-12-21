import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { elInViewport, ElMotion, elRafLoop } from '../motion/motion';
import {
  type ElBackgroundPointer,
  ElParticleField,
} from './background-particles';

export type ElBackgroundPreset = 'dots' | 'grid' | 'aurora' | 'particles';
export type ElBackgroundFade = 'none' | 'radial' | 'bottom';
/** Colour roles; each maps to `--el-color-<role>`. */
export type ElBackgroundColor =
  'primary' | 'info' | 'success' | 'warning' | 'error';

/** Space between dots or lines at density 1, in px. */
const GAP = 24;

/**
 * Decorative backdrop that fills its parent and sits behind the parent's
 * content. `dots`, `grid` and `aurora` are CSS gradients; `particles` is a
 * Canvas 2D drawing.
 *
 * Always `aria-hidden` and never takes the pointer. Motion stops off-screen, in
 * hidden tabs, with `paused`, and under reduced motion, where the pattern is
 * drawn once and stays still.
 */
@Component({
  selector: 'el-background',
  templateUrl: './background.html',
  styleUrl: './background.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-background',
    'aria-hidden': 'true',
    '[class.el-background--fade-radial]': 'fade() === "radial"',
    '[class.el-background--fade-bottom]': 'fade() === "bottom"',
    '[class.el-background--moving]': 'moving()',
    '[class.el-background--halted]': 'paused() || !onScreen()',
    '[class.el-background--lit]': 'lit()',
    '[style.--el-background-color]': '"var(--el-color-" + color() + ")"',
    '[style.--el-background-gap]': 'gap() + "px"',
    '[style.--el-background-speed]': 'speed()',
  },
})
export class ElBackground {
  readonly preset = input<ElBackgroundPreset>('dots');
  readonly color = input<ElBackgroundColor>('primary');
  /** 2 is twice as many dots, lines or particles; 0.5 is half. No effect on `aurora`. */
  readonly density = input(1, { transform: numberAttribute });
  /** 2 is twice as fast. 0 keeps the pattern still. */
  readonly speed = input(1, { transform: numberAttribute });
  /** Dots and grid light up around the pointer; particles move away from it. */
  readonly interactive = input(false, { transform: booleanAttribute });
  /** Fade the pattern out toward the edges, or toward the bottom. */
  readonly fade = input<ElBackgroundFade>('none');
  /** Join nearby particles with lines. */
  readonly links = input(true, { transform: booleanAttribute });
  readonly paused = input(false, { transform: booleanAttribute });

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly onScreen = elInViewport(this.host);
  protected readonly lit = signal(false);

  protected readonly gap = computed(
    () => GAP / Math.min(Math.max(this.density(), 0.25), 4),
  );
  protected readonly moving = computed(
    () => !this.motion.reduced() && this.speed() > 0,
  );

  private readonly field = new ElParticleField();
  private readonly loop = elRafLoop((dt) => this.tick(dt), {
    host: this.host,
    autoStart: false,
  });
  private context: CanvasRenderingContext2D | null = null;
  private pointer: ElBackgroundPointer | null = null;
  private frame = 0;
  private ink = '';

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const mounted = signal(false);
    afterNextRender(() => {
      this.anchor();
      mounted.set(true);
    });

    effect((onCleanup) => {
      const canvas = this.canvas()?.nativeElement;
      // Wait for anchor(): before it, the host may fill some other ancestor.
      if (!mounted() || !canvas) {
        return;
      }
      const density = this.density();
      untracked(() => {
        this.context = canvas.getContext('2d');
        this.fit(canvas, density);
      });
      const observer =
        typeof ResizeObserver === 'undefined'
          ? null
          : new ResizeObserver(() => this.fit(canvas, density));
      observer?.observe(this.host);
      onCleanup(() => {
        observer?.disconnect();
        this.context = null;
      });
    });

    effect(() => {
      const on = !!this.canvas() && this.moving() && !this.paused();
      untracked(() => (on ? this.loop.start() : this.loop.stop()));
    });
    effect(() => {
      this.links();
      untracked(() => this.draw());
    });

    // The host does not take the pointer, so listen on the element it fills.
    effect((onCleanup) => {
      const area = this.host.parentElement;
      if (
        !mounted() ||
        !area ||
        !this.interactive() ||
        this.preset() === 'aurora' ||
        this.motion.reduced()
      ) {
        return;
      }
      const onMove = (event: PointerEvent) => this.follow(event);
      const onLeave = () => {
        this.pointer = null;
        this.lit.set(false);
      };
      area.addEventListener('pointermove', onMove, { passive: true });
      area.addEventListener('pointerleave', onLeave);
      onCleanup(() => {
        area.removeEventListener('pointermove', onMove);
        area.removeEventListener('pointerleave', onLeave);
        onLeave();
      });
    });
    inject(DestroyRef).onDestroy(() =>
      this.host.ownerDocument.defaultView?.cancelAnimationFrame(this.frame),
    );
  }

  /**
   * The host is `z-index: -1`, so it paints behind plain content. That needs a
   * positioned parent with its own stacking context; add what is missing.
   */
  private anchor(): void {
    const parent = this.host.parentElement;
    if (!parent) {
      return;
    }
    const style = getComputedStyle(parent);
    if (style.position === 'static') {
      parent.style.position = 'relative';
    }
    if (style.isolation !== 'isolate') {
      parent.style.isolation = 'isolate';
    }
  }

  private follow(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return;
    }
    const { clientX, clientY } = event;
    const view = this.host.ownerDocument.defaultView;
    this.frame ||=
      view?.requestAnimationFrame(() => {
        this.frame = 0;
        const box = this.host.getBoundingClientRect();
        this.pointer = { x: clientX - box.left, y: clientY - box.top };
        this.host.style.setProperty(
          '--el-background-x',
          `${this.pointer.x.toFixed(1)}px`,
        );
        this.host.style.setProperty(
          '--el-background-y',
          `${this.pointer.y.toFixed(1)}px`,
        );
        this.lit.set(true);
      }) ?? 0;
  }

  private fit(canvas: HTMLCanvasElement, density: number): void {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    this.context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.field.resize(width, height, density);
    this.recolor();
  }

  /** Canvas cannot read `var()`. Runs again when the theme changes the colour. */
  protected recolor(): void {
    const canvas = this.canvas()?.nativeElement;
    if (canvas) {
      this.ink = getComputedStyle(canvas).color;
      this.draw();
    }
  }

  private tick(dt: number): void {
    this.field.step(dt, this.speed(), this.pointer);
    this.draw();
  }

  private draw(): void {
    if (this.context) {
      this.field.draw(this.context, this.ink, this.links());
    }
  }
}
