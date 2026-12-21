import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  createComponent,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { elInViewport, ElMotion } from '../motion/motion';

/**
 * `beam` is a short light with a fading tail that travels around the border.
 * `conic` turns a full gradient ring through `beamColors`. `pulse` keeps the
 * ring in place and fades it in and out.
 */
export type ElBorderBeamVariant = 'beam' | 'conic' | 'pulse';

/** Colour roles the beam can take; each maps to `--el-color-<role>`. */
export type ElBorderBeamColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

const ROLE = /^[a-z][a-z-]*$/;

/**
 * Decorative ring that `[elBorderBeam]` appends to its host. The gradient is
 * masked to a band `--el-beam-width` wide, so the host's content is never
 * covered. The directive writes the colours, width and state to this element.
 */
@Component({
  selector: 'el-border-beam',
  template: '',
  styleUrl: './border-beam.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-border-beam',
    'aria-hidden': 'true',
  },
})
export class ElBorderBeamLayer {}

/**
 * Light that travels around the host's rounded border, for a recommended plan,
 * an upload in progress or the prompt box that has focus. CSS only: a
 * registered `--el-beam-angle` turns a `conic-gradient`, so no script runs per
 * frame.
 *
 * Decoration only: the ring is `aria-hidden` and ignores the pointer. It
 * pauses while the host is off-screen. Under reduced motion it is a still
 * gradient border. Nothing is rendered on the server.
 */
@Directive({
  selector: '[elBorderBeam]',
  exportAs: 'elBorderBeam',
  host: { class: 'el-border-beam-host' },
})
export class ElBorderBeam {
  readonly beamVariant = input<ElBorderBeamVariant>('beam');
  /** Seconds for one lap (`beam`, `conic`) or one fade in and out (`pulse`). */
  readonly beamDuration = input(6, { transform: numberAttribute });
  /**
   * Colour roles. `beam` uses the first for the light and the second, if
   * given, for its tail; `conic` cycles through all of them; `pulse` uses the
   * first.
   */
  readonly beamColors = input<readonly ElBorderBeamColor[]>(['primary']);
  /** Width of the ring, in px. */
  readonly beamWidth = input(1.5, { transform: numberAttribute });
  /** `false` removes the ring. */
  readonly beamActive = input(true, { transform: booleanAttribute });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly visible = elInViewport(this.element);
  private readonly rendered = signal(false);
  private readonly layer = signal<HTMLElement | null>(null);

  private layerRef: ComponentRef<ElBorderBeamLayer> | null = null;
  private restoredPosition: string | null = null;
  private restoredDisplay: string | null = null;

  constructor() {
    if (!this.browser) {
      return;
    }
    afterNextRender(() => this.rendered.set(true));

    // Add or remove the ring.
    effect(() => {
      const wanted = this.rendered() && this.beamActive();
      untracked(() => {
        if (wanted && !this.layerRef) {
          this.mount();
        } else if (!wanted && this.layerRef) {
          this.unmount();
        }
      });
    });

    // Write the inputs and state to the ring.
    effect(() => {
      const layer = this.layer();
      const variant = this.beamVariant();
      const duration = Math.max(this.beamDuration() || 0, 0.1);
      const width = Math.max(this.beamWidth() || 0, 0);
      const colors = this.beamColors().filter((role) => ROLE.test(role));
      const reduced = this.motion.reduced();
      const visible = this.visible();
      if (!layer) {
        return;
      }
      untracked(() => {
        const roles = colors.length ? colors : ['primary'];
        const tokens = roles.map((role) => `var(--el-color-${role})`);
        const style = layer.style;
        style.setProperty('--el-beam-duration', `${duration}s`);
        style.setProperty('--el-beam-width', `${width}px`);
        style.setProperty('--el-beam-color', tokens[0]);
        style.setProperty('--el-beam-tail', tokens[1] ?? tokens[0]);
        style.setProperty(
          '--el-beam-stops',
          tokens.length > 1
            ? [...tokens, tokens[0]].join(', ')
            : `${tokens[0]}, color-mix(in srgb, ${tokens[0]} 15%, transparent), ${tokens[0]}`,
        );
        const classes = layer.classList;
        for (const name of ['beam', 'conic', 'pulse'] as const) {
          classes.toggle(`el-border-beam--${name}`, variant === name);
        }
        classes.toggle('el-border-beam--static', reduced);
        classes.toggle('el-border-beam--paused', !visible);
      });
    });

    inject(DestroyRef).onDestroy(() => this.unmount());
  }

  private mount(): void {
    const host = this.element;
    const view = host.ownerDocument.defaultView;
    const computed = view?.getComputedStyle(host);
    const ref = createComponent(ElBorderBeamLayer, {
      environmentInjector: this.environmentInjector,
    });
    const layer = ref.location.nativeElement as HTMLElement;

    if (computed?.position === 'static') {
      this.restoredPosition = host.style.position;
      host.style.position = 'relative';
    }
    // An inline host's box is its line box, not its content: `el-button`.
    if (computed?.display === 'inline') {
      this.restoredDisplay = host.style.display;
      host.style.display = 'inline-block';
    }

    // Sit on the host's own border, unless overflow would clip it there.
    const border = parseFloat(computed?.borderTopWidth ?? '') || 0;
    const clips =
      computed?.overflowX !== 'visible' || computed?.overflowY !== 'visible';
    if (border > 0 && !clips) {
      layer.style.inset = `${-border}px`;
    }
    layer.style.borderRadius = this.radius(border > 0);

    host.appendChild(layer);
    this.appRef.attachView(ref.hostView);
    this.layerRef = ref;
    this.layer.set(layer);
  }

  private unmount(): void {
    const host = this.element;
    if (this.restoredPosition !== null) {
      host.style.position = this.restoredPosition;
      this.restoredPosition = null;
    }
    if (this.restoredDisplay !== null) {
      host.style.display = this.restoredDisplay;
      this.restoredDisplay = null;
    }
    const ref = this.layerRef;
    if (!ref) {
      return;
    }
    this.layer.set(null);
    this.appRef.detachView(ref.hostView);
    (ref.location.nativeElement as HTMLElement).remove();
    ref.destroy();
    this.layerRef = null;
  }

  /**
   * Corner radius of the host, or of its first child for wrappers such as
   * `el-card` and `el-button`, whose inner element draws the border.
   */
  private radius(ownBorder: boolean): string {
    const view = this.element.ownerDocument.defaultView;
    const own = view?.getComputedStyle(this.element).borderRadius;
    if (ownBorder || (own && own !== '0px')) {
      return own || '0px';
    }
    const child = this.element.firstElementChild;
    const nested = child ? view?.getComputedStyle(child).borderRadius : null;
    return nested || '0px';
  }
}
