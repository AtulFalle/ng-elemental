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
import { ElSpotlightLayer } from './spotlight-layer';

/** Colour roles the light can take; each maps to `--el-color-<role>`. */
export type ElSpotlightColor =
  'primary' | 'info' | 'success' | 'warning' | 'error';

/**
 * Tracks the pointer once for a grid of `[elSpotlight]` surfaces, so every
 * card near the pointer lights up, including the borders of its neighbours.
 * Put it on the container (`el-grid`, `el-masonry`, or any element).
 */
@Directive({
  selector: '[elSpotlightGroup]',
  host: { class: 'el-spotlight-group' },
})
export class ElSpotlightGroup {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly items = new Set<ElSpotlight>();
  private frame = 0;
  private pointerX = 0;
  private pointerY = 0;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const view = this.element.ownerDocument.defaultView;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || this.motion.reduced()) {
        return;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      if (!this.frame) {
        this.frame = view?.requestAnimationFrame(() => this.flush()) ?? 0;
      }
    };
    const onLeave = () => {
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
      for (const item of this.items) {
        item.follow(null);
      }
    };
    this.element.addEventListener('pointermove', onMove, { passive: true });
    this.element.addEventListener('pointerleave', onLeave);

    inject(DestroyRef).onDestroy(() => {
      this.element.removeEventListener('pointermove', onMove);
      this.element.removeEventListener('pointerleave', onLeave);
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
      }
    });
  }

  /** @internal */
  add(item: ElSpotlight): void {
    this.items.add(item);
  }

  /** @internal */
  remove(item: ElSpotlight): void {
    this.items.delete(item);
  }

  private flush(): void {
    this.frame = 0;
    // Read every box first, then write, so layout is computed once per frame.
    const boxes = Array.from(this.items, (item) => [item, item.box()] as const);
    for (const [item, box] of boxes) {
      item.follow({ x: this.pointerX - box.left, y: this.pointerY - box.top });
    }
  }
}

/**
 * Paints a soft light under the pointer and lights the nearby border of the
 * host. Inside `[elSpotlightGroup]` the group feeds the pointer position, so
 * neighbouring cards glow too. Keyboard focus centres the light on the host.
 *
 * Decoration only: the layer is `aria-hidden`, does not take pointer events,
 * and nothing runs until the pointer is over the host or group. Under reduced
 * motion the light does not follow the pointer; hover and focus show an even
 * border ring instead. Nothing is rendered on the server.
 */
@Directive({
  selector: '[elSpotlight]',
  host: { class: 'el-spotlight-host' },
})
export class ElSpotlight {
  /** Colour role of the light. */
  readonly spotlightColor = input<ElSpotlightColor>('primary');
  /** Diameter of the light, in px. */
  readonly spotlightSize = input(320);
  /** Light up the border near the pointer as well as the surface. */
  readonly spotlightBorder = input(true, { transform: booleanAttribute });
  readonly spotlightDisabled = input(false, { transform: booleanAttribute });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly group = inject(ElSpotlightGroup, { optional: true });
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly layer = signal<HTMLElement | null>(null);

  private layerRef: ComponentRef<ElSpotlightLayer> | null = null;
  private restoredPosition: string | null = null;
  private hovered = false;
  private focused = false;
  /** The group reports the pointer somewhere over it. */
  private tracked = false;
  private frame = 0;
  private pointerX = 0;
  private pointerY = 0;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const host = this.element;
    const view = host.ownerDocument.defaultView;

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      this.hovered = true;
      this.render();
    };
    const onLeave = () => {
      this.hovered = false;
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
      if (this.focused && !this.tracked) {
        this.centre();
      }
      this.render();
    };
    // Without a group the host tracks the pointer itself.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || this.motion.reduced()) {
        return;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      if (!this.frame) {
        this.frame =
          view?.requestAnimationFrame(() => {
            this.frame = 0;
            const box = this.box();
            this.place(this.pointerX - box.left, this.pointerY - box.top);
          }) ?? 0;
      }
    };
    const onFocusIn = () => {
      this.focused = true;
      if (!this.hovered && !this.tracked) {
        this.centre();
      }
      this.render();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (
        event.relatedTarget instanceof Node &&
        host.contains(event.relatedTarget)
      ) {
        return;
      }
      this.focused = false;
      this.render();
    };

    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('focusin', onFocusIn);
    host.addEventListener('focusout', onFocusOut);
    if (!this.group) {
      host.addEventListener('pointermove', onMove, { passive: true });
    }
    this.group?.add(this);

    afterNextRender(() => this.mount());

    effect(() => {
      const layer = this.layer();
      const color = this.spotlightColor();
      const size = Math.max(this.spotlightSize(), 0);
      const border = this.spotlightBorder();
      this.motion.reduced();
      this.spotlightDisabled();
      if (!layer) {
        return;
      }
      untracked(() => {
        layer.style.setProperty('--el-spot-color', `var(--el-color-${color})`);
        layer.style.setProperty('--el-spot-size', `${size}px`);
        layer.classList.toggle('el-spotlight--borderless', !border);
        this.render();
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.group?.remove(this);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('focusin', onFocusIn);
      host.removeEventListener('focusout', onFocusOut);
      if (this.frame) {
        view?.cancelAnimationFrame(this.frame);
      }
      this.unmount();
    });
  }

  /** @internal Viewport box of the host. */
  box(): DOMRect {
    return this.element.getBoundingClientRect();
  }

  /** @internal Pointer position inside the host, from the group; `null` when it left the group. */
  follow(point: { x: number; y: number } | null): void {
    if (point) {
      this.tracked = true;
      this.place(point.x, point.y);
      return;
    }
    this.tracked = false;
    if (this.focused && !this.hovered) {
      this.centre();
    }
    this.render();
  }

  private place(x: number, y: number): void {
    const layer = this.layer();
    if (layer && !this.motion.reduced()) {
      layer.style.setProperty('--el-spot-x', `${x.toFixed(1)}px`);
      layer.style.setProperty('--el-spot-y', `${y.toFixed(1)}px`);
    }
    this.render();
  }

  private centre(): void {
    const layer = this.layer();
    if (!layer) {
      return;
    }
    const box = this.box();
    layer.style.setProperty('--el-spot-x', `${(box.width / 2).toFixed(1)}px`);
    layer.style.setProperty('--el-spot-y', `${(box.height / 2).toFixed(1)}px`);
  }

  private render(): void {
    const layer = this.layer();
    if (!layer) {
      return;
    }
    const reduced = this.motion.reduced();
    const on =
      !this.spotlightDisabled() &&
      (this.hovered || this.focused || (!reduced && this.tracked));
    layer.classList.toggle('el-spotlight--static', reduced);
    layer.classList.toggle('el-spotlight--on', on);
  }

  private mount(): void {
    const host = this.element;
    const view = host.ownerDocument.defaultView;
    const ref = createComponent(ElSpotlightLayer, {
      environmentInjector: this.environmentInjector,
    });
    const layer = ref.location.nativeElement as HTMLElement;
    if (view?.getComputedStyle(host).position === 'static') {
      this.restoredPosition = host.style.position;
      host.style.position = 'relative';
    }
    layer.style.borderRadius = this.radius();
    host.appendChild(layer);
    this.appRef.attachView(ref.hostView);
    this.layerRef = ref;
    this.layer.set(layer);
    if (this.focused) {
      this.centre();
    }
  }

  private unmount(): void {
    if (this.restoredPosition !== null) {
      this.element.style.position = this.restoredPosition;
      this.restoredPosition = null;
    }
    const ref = this.layerRef;
    if (!ref) {
      return;
    }
    this.appRef.detachView(ref.hostView);
    (ref.location.nativeElement as HTMLElement).remove();
    ref.destroy();
    this.layerRef = null;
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
