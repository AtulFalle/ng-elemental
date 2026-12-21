import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconImage } from '../icon/icons';

export type ElImageFit = 'cover' | 'contain';
export type ElImageRadius = 'none' | 'sm' | 'md' | 'lg';
export type ElImageLoading = 'lazy' | 'eager';
export type ElImageStatus = 'loading' | 'loaded' | 'error';

/**
 * Picks the source to show: `src`, then `fallbackSrc` once `src` has failed,
 * then nothing once both have failed.
 */
export function resolveImageSource(
  src: string,
  fallbackSrc: string,
  failed: ReadonlySet<string>,
): string | null {
  for (const candidate of [src.trim(), fallbackSrc.trim()]) {
    if (candidate && !failed.has(candidate)) {
      return candidate;
    }
  }
  return null;
}

@Component({
  selector: 'el-image',
  imports: [ElIcon],
  templateUrl: './image.html',
  styleUrl: './image.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-image',
    '[class.el-image--ratio]': '!!ratio()',
    '[class.el-image--loading]': 'status() === "loading"',
    '[class.el-image--loaded]': 'status() === "loaded"',
    '[class.el-image--error]': 'status() === "error"',
    '[class.el-image--contain]': 'fit() === "contain"',
    '[class.el-image--radius-none]': 'radius() === "none"',
    '[class.el-image--radius-sm]': 'radius() === "sm"',
    '[class.el-image--radius-lg]': 'radius() === "lg"',
    '[style.aspect-ratio]': 'ratio() || null',
    '[attr.aria-busy]': 'status() === "loading" ? "true" : null',
  },
})
export class ElImage {
  protected readonly imageIcon = elIconImage;

  readonly src = input.required<string>();
  /** Describes the image. Use an empty string for decorative images. */
  readonly alt = input.required<string>();
  /** Shown when `src` fails to load. */
  readonly fallbackSrc = input('');
  /** CSS aspect ratio such as `16/9` or `1`. Empty keeps the image's own shape. */
  readonly ratio = input('');
  /** How the image fills a fixed ratio box. */
  readonly fit = input<ElImageFit>('cover');
  readonly radius = input<ElImageRadius>('md');
  /** Native loading hint. `lazy` defers offscreen images. */
  readonly loading = input<ElImageLoading>('lazy');
  /** Intrinsic width in px. With `height`, reserves space before load. */
  readonly width = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  readonly height = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  readonly srcset = input('');
  readonly sizes = input('');

  /** Emits the source that finished loading. */
  readonly loaded = output<string>();
  /** Emits when neither `src` nor `fallbackSrc` could be loaded. */
  readonly failed = output<void>();

  private readonly failedSources = signal<ReadonlySet<string>>(new Set());
  private readonly loadedSource = signal<string | null>(null);

  protected readonly currentSrc = computed(() =>
    resolveImageSource(this.src(), this.fallbackSrc(), this.failedSources()),
  );

  /** `srcset` only applies to the primary source. */
  protected readonly currentSrcset = computed(() =>
    this.currentSrc() === this.src().trim() ? this.srcset() || null : null,
  );

  readonly status = computed<ElImageStatus>(() => {
    const current = this.currentSrc();
    if (current === null) {
      return 'error';
    }
    return this.loadedSource() === current ? 'loaded' : 'loading';
  });

  protected readonly hasAlt = computed(() => this.alt().trim().length > 0);

  protected onLoad(): void {
    const current = this.currentSrc();
    if (current === null) {
      return;
    }
    this.loadedSource.set(current);
    this.loaded.emit(current);
  }

  protected onError(): void {
    const current = this.currentSrc();
    if (current === null) {
      return;
    }
    const next = new Set(this.failedSources());
    next.add(current);
    this.failedSources.set(next);
    if (this.currentSrc() === null) {
      this.failed.emit();
    }
  }
}

function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const n = numberAttribute(value);
  return Number.isFinite(n) ? n : undefined;
}
