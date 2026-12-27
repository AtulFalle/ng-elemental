import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElMotion, elRafLoop } from '../motion/motion';

/** One dot of the halftone grid, in cell units: the grid is `cells` wide. */
export interface ElHalftoneDot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Below this share of the largest radius a dot is left out. */
const MIN_SHARE = 0.12;

// x speed, y speed (radians per second), phase, base radius.
const BODIES: readonly (readonly [number, number, number, number])[] = [
  [0.9, 1.3, 0, 0.42],
  [1.4, 0.8, 2.1, 0.34],
  [0.7, 1.1, 4.2, 0.3],
];

/**
 * Darkness of the blob at (x, y), both from -1 to 1, after `t` seconds: three
 * soft bodies drifting on slow, different paths, faded out towards the edge
 * so the shape never touches the box. Returns 0 to 1.
 */
export function halftoneField(x: number, y: number, t: number): number {
  let sum = 0;
  for (const [ax, ay, phase, size] of BODIES) {
    const cx = 0.32 * Math.cos(ax * t + phase);
    const cy = 0.32 * Math.sin(ay * t + phase * 1.7);
    const r = size + 0.08 * Math.sin(0.9 * t + phase);
    sum += Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
  }
  const distance = Math.hypot(x, y);
  const edge = Math.min(Math.max((1.02 - distance) / 0.42, 0), 1);
  return Math.min(sum * 0.62, 1) * edge;
}

/** The dots of a `cells` × `cells` grid at time `t`. */
export function halftoneDots(cells: number, t: number): ElHalftoneDot[] {
  const dots: ElHalftoneDot[] = [];
  const largest = 0.46;
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const x = column + 0.5;
      const y = row + 0.5;
      const value = halftoneField((x / cells) * 2 - 1, (y / cells) * 2 - 1, t);
      if (value >= MIN_SHARE) {
        dots.push({ x, y, r: Math.round(largest * value * 1000) / 1000 });
      }
    }
  }
  return dots;
}

/**
 * The `halftone` look of ElLoader: a grid of dots whose size follows a blob
 * that drifts and changes outline.
 *
 * Drawn on a canvas, because CSS cannot size round dots from a moving shape:
 * a moving mask over a dot pattern changes how opaque the dots are, not how
 * large, and the blur-and-contrast trick only works in black on white, which
 * breaks `currentColor` and dark themes. The server and reduced motion get the
 * same picture as an SVG still frame, so the box is never empty.
 *
 * @internal Used by ElLoader only.
 */
@Component({
  selector: 'el-loader-halftone',
  template: `
    <svg
      class="el-loader-halftone__still"
      [class.el-loader-halftone__still--covered]="drawn()"
      [attr.viewBox]="viewBox()"
      focusable="false"
    >
      @for (dot of stillDots(); track $index) {
        <circle [attr.cx]="dot.x" [attr.cy]="dot.y" [attr.r]="dot.r" />
      }
    </svg>
    @if (moving()) {
      <canvas
        #canvas
        class="el-loader-halftone__canvas"
        (transitionend)="recolor()"
      ></canvas>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
    }

    .el-loader-halftone__still,
    .el-loader-halftone__canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .el-loader-halftone__still {
      fill: currentcolor;
    }

    .el-loader-halftone__still--covered {
      visibility: hidden;
    }

    /* A colour change from the theme fires transitionend, which redraws. */
    .el-loader-halftone__canvas {
      color: inherit;
      transition: color 1ms;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElLoaderHalftone {
  /** Dots across and down. */
  readonly cells = input(8);
  /** Multiplies how fast the blob drifts. */
  readonly speed = input(1);
  /** Off stops drawing, e.g. while the loader shows a result. */
  readonly running = input(true);

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly moving = computed(
    () => this.browser && !this.motion.reduced(),
  );
  /** The canvas has drawn a frame, so the still frame under it can hide. */
  protected readonly drawn = signal(false);
  protected readonly viewBox = computed(
    () => `0 0 ${this.cells()} ${this.cells()}`,
  );
  protected readonly stillDots = computed(() => halftoneDots(this.cells(), 0));

  private context: CanvasRenderingContext2D | null = null;
  private ink = 'currentcolor';
  private scale = 1;
  private time = 0;

  constructor() {
    const loop = elRafLoop(
      (dt) => {
        this.time += (dt / 1000) * this.speed();
        this.draw();
      },
      { host: this.host },
    );
    effect(() => (this.running() ? loop.start() : loop.stop()));

    effect((onCleanup) => {
      const canvas = this.canvas()?.nativeElement;
      const cells = this.cells();
      if (!canvas) {
        this.drawn.set(false);
        return;
      }
      untracked(() => this.fit(canvas, cells));
      onCleanup(() => (this.context = null));
    });
  }

  private fit(canvas: HTMLCanvasElement, cells: number): void {
    const size = canvas.clientWidth || this.host.clientWidth;
    const ratio = Math.min(globalThis.devicePixelRatio || 1, 3);
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
    this.context = canvas.getContext('2d');
    this.scale = (size * ratio) / cells;
    this.recolor();
  }

  /** Canvas cannot read `currentColor`; read the computed colour instead. */
  protected recolor(): void {
    const canvas = this.canvas()?.nativeElement;
    if (canvas) {
      this.ink = getComputedStyle(canvas).color;
      this.draw();
    }
  }

  private draw(): void {
    const context = this.context;
    if (!context) {
      return;
    }
    const { width, height } = context.canvas;
    context.clearRect(0, 0, width, height);
    context.fillStyle = this.ink;
    context.beginPath();
    for (const dot of halftoneDots(this.cells(), this.time)) {
      const x = dot.x * this.scale;
      const y = dot.y * this.scale;
      context.moveTo(x + dot.r * this.scale, y);
      context.arc(x, y, dot.r * this.scale, 0, Math.PI * 2);
    }
    context.fill();
    if (!this.drawn()) {
      this.drawn.set(true);
    }
  }
}
