import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * Lays its content out at `width` × `height` rem and scales it down to the frame's width,
 * so a whole page block shows as a live preview. The content is inert: it follows the
 * theme and dark mode but takes no focus or clicks.
 */
@Component({
  selector: 'app-landing-scaled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="scaled__inner"
      inert
      aria-hidden="true"
      [style.width.rem]="width()"
      [style.height]="innerHeight() === null ? height() + 'rem' : innerHeight() + 'px'"
      [style.transform]="'scale(' + scale() + ')'"
    >
      <ng-content />
    </div>
  `,
  host: {
    class: 'scaled',
    '[style.aspect-ratio]': 'width() + " / " + height()',
  },
  styles: `
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      background: var(--el-color-surface);
    }

    .scaled__inner {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      transform-origin: 0 0;
      overflow: hidden;
    }

    :host-context([dir='rtl']) .scaled__inner {
      transform-origin: 100% 0;
    }
  `,
})
export class LandingScaled {
  /** Width the content lays out at, in rem. */
  readonly width = input(64);
  /** Height the content lays out at, in rem. */
  readonly height = input(40);

  protected readonly scale = signal(0.25);
  /** The host's height at the content's scale, so a host given a fixed height is filled. */
  protected readonly innerHeight = signal<number | null>(null);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const measure = () => {
        const scale = host.clientWidth / (this.width() * rem) || 0.25;
        this.scale.set(scale);
        this.innerHeight.set(host.clientHeight / scale);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
