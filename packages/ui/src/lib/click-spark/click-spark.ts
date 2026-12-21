import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  untracked,
} from '@angular/core';
import { ElMotion, elRafLoop } from '../motion/motion';

/**
 * Colour role for the sparks, read from `--el-color-<role>`. `current` uses the
 * host's text colour.
 */
export type ElClickSparkColor =
  | 'current'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

interface Burst {
  readonly x: number;
  readonly y: number;
  /** Loop time of the first frame, set on that frame. */
  start: number;
  /** Small turn per burst so repeated clicks do not draw the same star. */
  readonly turn: number;
}

/** Line width of each spark, in CSS px. */
const LINE_WIDTH = 2;

/**
 * Draws a short burst of lines where the host is clicked: a copy button, a
 * favourite toggle, a "saved" action.
 *
 * A canvas is added inside the host on the first click and removed as soon as
 * the last burst ends, so nothing stays in the DOM while idle. Keyboard
 * activation (Enter or Space on a button) bursts from the host's centre. The
 * canvas is `aria-hidden` and ignores the pointer. A static host becomes
 * `position: relative` while a burst plays, and an inline host becomes
 * `inline-block`. Sparks outside the host are clipped by an ancestor with
 * `overflow: hidden`. Nothing is drawn under reduced motion or on the server.
 */
@Directive({
  selector: '[elClickSpark]',
  host: { class: 'el-click-spark' },
})
export class ElClickSpark {
  /** Lines in each burst. */
  readonly sparkCount = input(8);
  /** Length of each line at the start, in px. */
  readonly sparkSize = input(10);
  /** How far the lines travel from the click, in px. */
  readonly sparkRadius = input(18);
  /** Length of one burst, in ms. */
  readonly sparkDuration = input(400);
  readonly sparkColor = input<ElClickSparkColor>('current');

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private bursts: Burst[] = [];
  private strokeStyle = '';
  /** Inline `position` of the host before we made it a containing block. */
  private restorePosition: string | null = null;

  private readonly loop = elRafLoop((_dt, t) => this.draw(t), {
    host: this.element,
    autoStart: false,
  });

  constructor() {
    if (!this.browser) {
      return;
    }
    const onClick = (event: MouseEvent) => this.burst(event);
    afterNextRender(() => {
      const view = this.element.ownerDocument.defaultView;
      if (view?.getComputedStyle(this.element).display === 'inline') {
        // An inline box (a custom element host) has no size to place the canvas in.
        this.element.style.display = 'inline-block';
      }
      this.element.addEventListener('click', onClick);
    });
    // Motion turned off mid-burst: clear what is on screen.
    effect(() => {
      if (this.motion.reduced()) {
        untracked(() => this.teardown());
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.element.removeEventListener('click', onClick);
      this.teardown();
    });
  }

  private burst(event: MouseEvent): void {
    if (this.motion.reduced()) {
      return;
    }
    const canvas = this.ensureCanvas();
    if (!canvas) {
      return;
    }
    const box = canvas.getBoundingClientRect();
    // Keyboard activation fires a click with detail 0 and no pointer position.
    const fromKeyboard = event.detail === 0;
    const host = this.element.getBoundingClientRect();
    const x = fromKeyboard
      ? host.left + host.width / 2 - box.left
      : event.clientX - box.left;
    const y = fromKeyboard
      ? host.top + host.height / 2 - box.top
      : event.clientY - box.top;
    this.bursts.push({ x, y, start: -1, turn: Math.random() * Math.PI });
    this.loop.start();
  }

  /** Creates or re-sizes the canvas to cover the host plus the burst reach. */
  private ensureCanvas(): HTMLCanvasElement | null {
    const host = this.element;
    const view = host.ownerDocument.defaultView;
    if (!view) {
      return null;
    }
    let canvas = this.canvas;
    if (!canvas) {
      const style = view.getComputedStyle(host);
      if (style.position === 'static') {
        this.restorePosition = host.style.position;
        host.style.position = 'relative';
      }
      canvas = host.ownerDocument.createElement('canvas');
      canvas.className = 'el-click-spark__canvas';
      canvas.setAttribute('aria-hidden', 'true');
      Object.assign(canvas.style, {
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: '1',
      });
      host.appendChild(canvas);
      this.canvas = canvas;
      this.context = canvas.getContext('2d');
    }

    const color = this.sparkColor();
    canvas.style.color =
      color === 'current' ? 'inherit' : `var(--el-color-${color})`;
    this.strokeStyle = view.getComputedStyle(canvas).color;

    const reach =
      Math.max(this.sparkRadius(), 0) + Math.max(this.sparkSize(), 0);
    const pad = Math.ceil(reach + LINE_WIDTH);
    const width = host.offsetWidth + pad * 2;
    const height = host.offsetHeight + pad * 2;
    const dpr = view.devicePixelRatio || 1;
    Object.assign(canvas.style, {
      left: `${-pad}px`,
      top: `${-pad}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    this.context?.setTransform(dpr, 0, 0, dpr, 0, 0);
    return canvas;
  }

  private draw(t: number): void {
    const ctx = this.context;
    const canvas = this.canvas;
    if (!ctx || !canvas) {
      this.teardown();
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const duration = Math.max(this.sparkDuration(), 1);
    const count = Math.max(Math.round(this.sparkCount()), 1);
    const radius = Math.max(this.sparkRadius(), 0);
    const size = Math.max(this.sparkSize(), 0);

    ctx.strokeStyle = this.strokeStyle;
    ctx.lineWidth = LINE_WIDTH;
    ctx.lineCap = 'round';
    ctx.beginPath();
    this.bursts = this.bursts.filter((burst) => {
      if (burst.start < 0) {
        burst.start = t;
      }
      const progress = (t - burst.start) / duration;
      if (progress >= 1) {
        return false;
      }
      // Fast out, slow in: the lines shoot out and shrink as they settle.
      const eased = 1 - (1 - progress) ** 3;
      const distance = radius * eased;
      const length = size * (1 - eased);
      for (let i = 0; i < count; i++) {
        const angle = burst.turn + (i * Math.PI * 2) / count;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        ctx.moveTo(burst.x + cos * distance, burst.y + sin * distance);
        ctx.lineTo(
          burst.x + cos * (distance + length),
          burst.y + sin * (distance + length),
        );
      }
      return true;
    });
    ctx.stroke();

    if (!this.bursts.length) {
      this.teardown();
    }
  }

  /** Stops the loop and removes the canvas. */
  private teardown(): void {
    this.loop.stop();
    this.bursts = [];
    this.canvas?.remove();
    this.canvas = null;
    this.context = null;
    if (this.restorePosition !== null) {
      this.element.style.position = this.restorePosition;
      this.restorePosition = null;
    }
  }
}
