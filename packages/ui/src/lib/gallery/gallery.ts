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
  numberAttribute,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ElButton } from '../button/button';
import {
  elIconChevronLeft,
  elIconChevronRight,
  elIconMinus,
  elIconPlus,
  elIconX,
} from '../icon/icons';
import { ElImage } from '../image/image';
import { ElMotion } from '../motion/reduced-motion';
import { elLockScroll, elUnlockScroll } from '../overlay/overlay';

/** One picture of a gallery. */
export interface ElGalleryItem {
  /** Full-size source, shown in the lightbox. */
  readonly src: string;
  /** Describes the picture. Used for the thumbnail and the lightbox image. */
  readonly alt: string;
  /** Smaller source for the thumbnail. Defaults to `src`. */
  readonly thumb?: string;
  /** Visible text under the picture in the lightbox. */
  readonly caption?: string;
}

/**
 * The index `delta` steps from `index` among `count` items. With `loop`, it
 * wraps around the ends; without, it stops at them.
 */
export function elGalleryStep(
  index: number,
  delta: number,
  count: number,
  loop: boolean,
): number {
  if (count <= 0) {
    return 0;
  }
  const next = index + delta;
  if (loop) {
    return ((next % count) + count) % count;
  }
  return Math.min(count - 1, Math.max(0, next));
}

/** Least distance of a swipe, in pixels, before it turns the picture. */
const SWIPE = 40;
/** Most a press may move, in pixels, and still count as a click on the picture. */
const TAP = 6;

/**
 * A grid of thumbnails that opens each picture in a full-screen lightbox,
 * with previous and next, zoom and a strip of thumbnails. The lightbox is a
 * modal dialog: focus stays inside, arrow keys move between pictures, and
 * Escape closes it and puts focus back on the thumbnail.
 */
@Component({
  selector: 'el-gallery',
  imports: [ElButton, ElImage],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-gallery',
    '[class.el-gallery--still]': 'reduced()',
    '[style.--el-gallery-scale]': 'zoomScale()',
  },
})
export class ElGallery {
  protected readonly icons = {
    previous: elIconChevronLeft,
    next: elIconChevronRight,
    zoomIn: elIconPlus,
    zoomOut: elIconMinus,
    close: elIconX,
  };

  /** The pictures, in order. */
  readonly items = input.required<readonly ElGalleryItem[]>();
  /** Names the thumbnail list and the lightbox, e.g. "Photos of the flat". */
  readonly label = input('Gallery');
  /** CSS aspect ratio of the thumbnails, such as `1` or `4 / 3`. */
  readonly ratio = input('1');
  /** Whether the lightbox is open. Two-way. */
  readonly open = model(false);
  /** The picture shown in the lightbox. Two-way. */
  readonly index = model(0);
  /** Next after the last picture goes back to the first, and the other way. */
  readonly loop = input(true, { transform: booleanAttribute });
  /** Offers zoom in the lightbox. */
  readonly zoomable = input(true, { transform: booleanAttribute });
  /** How far zoom enlarges the picture. */
  readonly zoomScale = input(2, { transform: numberAttribute });

  protected readonly reduced = inject(ElMotion).reduced;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly panel = viewChild<ElementRef<HTMLDialogElement>>('panel');
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly thumbs = viewChildren<ElementRef<HTMLButtonElement>>('thumb');
  private readonly stripThumbs = viewChildren<ElementRef<HTMLButtonElement>>('stripThumb');

  protected readonly zoomed = signal(false);
  /** Which way the last move went, so the new picture slides in from that side. */
  protected readonly direction = signal<1 | -1>(1);

  protected readonly count = computed(() => this.items().length);
  protected readonly current = computed(() => {
    const items = this.items();
    if (!items.length) {
      return null;
    }
    return items[Math.min(items.length - 1, Math.max(0, this.index()))];
  });
  /** The current picture in a list of one, keyed by index, so a new picture gets a new element. */
  protected readonly shown = computed(() => {
    const item = this.current();
    return item ? [{ item, key: this.index() }] : [];
  });
  protected readonly position = computed(() =>
    Math.min(this.count(), Math.max(1, this.index() + 1)),
  );
  protected readonly atStart = computed(() => !this.loop() && this.index() <= 0);
  protected readonly atEnd = computed(
    () => !this.loop() && this.index() >= this.count() - 1,
  );
  protected readonly announcement = computed(() => {
    const item = this.current();
    if (!this.open() || !item) {
      return '';
    }
    return `Picture ${this.position()} of ${this.count()}: ${item.caption || item.alt}`;
  });

  private sessionActive = false;
  private pointerStart: { x: number; y: number; id: number } | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.endSession(false));
    afterRenderEffect(() => {
      const isOpen = this.open();
      untracked(() => (isOpen ? this.beginSession() : this.endSession(true)));
    });
    // Keep the strip's current thumbnail in view.
    afterRenderEffect(() => {
      const i = this.index();
      const thumb = this.stripThumbs()[i]?.nativeElement;
      if (this.open() && thumb?.scrollIntoView) {
        thumb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
  }

  /** Opens the lightbox on picture `index`. */
  openAt(index: number): void {
    this.zoomed.set(false);
    this.index.set(elGalleryStep(0, index, this.count(), false));
    this.open.set(true);
  }

  /** Closes the lightbox; focus goes back to the current picture's thumbnail. */
  close(): void {
    this.open.set(false);
  }

  /** Shows the picture `delta` steps away. */
  go(delta: number): void {
    const next = elGalleryStep(this.index(), delta, this.count(), this.loop());
    if (next === this.index()) {
      return;
    }
    this.direction.set(delta < 0 ? -1 : 1);
    this.zoomed.set(false);
    this.index.set(next);
  }

  protected show(index: number): void {
    if (index !== this.index()) {
      this.go(index - this.index());
    }
  }

  /** Turns zoom on or off. From a click on the picture, the clicked point stays in view. */
  protected toggleZoom(point?: { x: number; y: number; image: HTMLElement }): void {
    if (!this.zoomable()) {
      return;
    }
    const rect = point?.image.getBoundingClientRect();
    const fx = point && rect?.width ? (point.x - rect.left) / rect.width : 0.5;
    const fy = point && rect?.height ? (point.y - rect.top) / rect.height : 0.5;
    const zoom = !this.zoomed();
    this.zoomed.set(zoom);
    if (zoom) {
      afterNextRender(
        () => {
          const stage = this.stage()?.nativeElement;
          if (!stage) {
            return;
          }
          stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2;
          stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2;
        },
        { injector: this.injector },
      );
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const rtl = this.panel()?.nativeElement.matches(':dir(rtl)') ?? false;
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let handled = true;
    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === '+' || event.key === '=') {
      if (!this.zoomed()) {
        this.toggleZoom();
      }
    } else if (event.key === '-') {
      if (this.zoomed()) {
        this.toggleZoom();
      }
    } else if (this.zoomed() && event.key.startsWith('Arrow')) {
      // A zoomed picture scrolls with the arrow keys.
      handled = false;
    } else if (event.key === forward) {
      this.go(1);
    } else if (event.key === back) {
      this.go(-1);
    } else if (event.key === 'Home') {
      this.show(0);
    } else if (event.key === 'End') {
      this.show(this.count() - 1);
    } else {
      handled = false;
    }
    if (handled) {
      event.preventDefault();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    this.pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  /**
   * A press and release in one place on the picture zooms in or out (the
   * zoom button and + / - do the same from the keyboard). A sideways swipe
   * by touch or pen turns the picture.
   */
  protected onPointerUp(event: PointerEvent): void {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (!start || start.id !== event.pointerId || event.type === 'pointercancel') {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const image = event.target instanceof HTMLElement ? event.target.closest('img') : null;
    if (Math.abs(dx) < TAP && Math.abs(dy) < TAP) {
      if (image) {
        this.toggleZoom({ x: event.clientX, y: event.clientY, image });
      }
      return;
    }
    if (this.zoomed() || event.pointerType === 'mouse') {
      return;
    }
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) {
      return;
    }
    const rtl = this.panel()?.nativeElement.matches(':dir(rtl)') ?? false;
    this.go((dx < 0) !== rtl ? 1 : -1);
  }

  protected onNativeClose(): void {
    if (this.open()) {
      this.open.set(false);
    }
  }

  private beginSession(): void {
    if (this.sessionActive) {
      return;
    }
    const panel = this.panel()?.nativeElement;
    if (!panel) {
      return;
    }
    this.sessionActive = true;
    elLockScroll();
    if (!panel.open) {
      panel.showModal();
    }
    // Focus starts on Close, not on the first button (Zoom).
    panel.querySelector<HTMLElement>('.el-gallery__close button')?.focus();
  }

  private endSession(restoreFocus: boolean): void {
    if (!this.sessionActive) {
      return;
    }
    this.sessionActive = false;
    this.zoomed.set(false);
    elUnlockScroll();
    if (restoreFocus) {
      const thumb = this.thumbs()[this.index()]?.nativeElement;
      queueMicrotask(() => thumb?.focus());
    }
  }
}
