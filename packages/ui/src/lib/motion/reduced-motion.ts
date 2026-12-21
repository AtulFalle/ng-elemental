import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  type EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideEnvironmentInitializer,
  signal,
  untracked,
} from '@angular/core';

/**
 * `system` follows `prefers-reduced-motion`. `always` turns motion off for
 * everyone (a site setting, or tests); `never` keeps it on even when the system
 * asks for less, so use it only behind an explicit user choice.
 */
export type ElReducedMotion = 'system' | 'always' | 'never';

export interface ElMotionOptions {
  readonly reducedMotion?: ElReducedMotion;
  /**
   * Mirror the override to `data-el-motion` on `<html>`. Default true. Set it
   * to false for an `ElMotion` provided on a component (a preview, a settings
   * panel), and set `--el-motion-scale` on that element instead.
   */
  readonly mirrorToDocument?: boolean;
}

export const EL_MOTION_OPTIONS = new InjectionToken<ElMotionOptions>(
  'EL_MOTION_OPTIONS',
);

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Single source of truth for reduced motion. Motion components read
 * `reduced()` and render their final state when it is true.
 *
 * On the server `reduced()` is always true, so server output is the finished,
 * readable state. In the browser it tracks the media query and the override.
 * The override is mirrored to `data-el-motion` on `<html>`, which sets
 * `--el-motion-scale` for CSS-only effects.
 */
@Injectable({ providedIn: 'root' })
export class ElMotion {
  private readonly options = inject(EL_MOTION_OPTIONS, { optional: true });
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly systemReduced = signal(true);

  /** The current override. Change it with `setReducedMotion`. */
  readonly preference = signal<ElReducedMotion>(
    this.options?.reducedMotion ?? 'system',
  );

  /** True when motion should be skipped: final states, no loops. */
  readonly reduced = computed(() => {
    if (!this.browser) {
      return true;
    }
    const preference = this.preference();
    return preference === 'system'
      ? this.systemReduced()
      : preference === 'always';
  });

  constructor() {
    if (!this.browser) {
      return;
    }
    const view = this.document.defaultView;
    const query = view?.matchMedia?.(REDUCE_QUERY);
    this.systemReduced.set(query?.matches ?? false);
    const onChange = (event: MediaQueryListEvent) =>
      this.systemReduced.set(event.matches);
    query?.addEventListener('change', onChange);

    inject(DestroyRef).onDestroy(() =>
      query?.removeEventListener('change', onChange),
    );
    if (this.options?.mirrorToDocument === false) {
      return;
    }

    const root = this.document.documentElement;
    effect(() => {
      const preference = this.preference();
      untracked(() => {
        if (preference === 'system') {
          root.removeAttribute('data-el-motion');
        } else {
          root.setAttribute(
            'data-el-motion',
            preference === 'always' ? 'reduce' : 'full',
          );
        }
      });
    });

    inject(DestroyRef).onDestroy(() => root.removeAttribute('data-el-motion'));
  }

  setReducedMotion(preference: ElReducedMotion): void {
    this.preference.set(preference);
  }
}

export function provideElMotion(
  options?: ElMotionOptions,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: EL_MOTION_OPTIONS, useValue: options ?? {} },
    // Create it now: the override has to reach `<html>` for effects that are
    // CSS only, even when no component on the page injects ElMotion.
    provideEnvironmentInitializer(() => void inject(ElMotion)),
  ]);
}
