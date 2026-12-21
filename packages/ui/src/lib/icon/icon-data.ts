import { InjectionToken, inject, type Provider } from '@angular/core';

/** One shape of an icon. `fill` paints it solid instead of drawing its outline. */
export type ElIconShape = { readonly fill?: boolean } & (
  | {
      /** The `d` of an SVG path. */
      readonly path: string;
      readonly circle?: undefined;
      readonly rect?: undefined;
    }
  | {
      /** Centre x, centre y and radius. */
      readonly circle: readonly [cx: number, cy: number, r: number];
      readonly path?: undefined;
      readonly rect?: undefined;
    }
  | {
      /** x, y, width, height and corner radius. */
      readonly rect: readonly [
        x: number,
        y: number,
        width: number,
        height: number,
        radius?: number,
      ];
      readonly path?: undefined;
      readonly circle?: undefined;
    }
);

/**
 * An icon as data, drawn on a 24 × 24 grid. Keep each one in its own `const`, so
 * the build can leave out the ones an app does not use.
 */
export interface ElIconData {
  readonly name: string;
  readonly shapes: readonly ElIconShape[];
  /** Flip the icon in right-to-left text, for arrows that mean "back" or "next". */
  readonly mirror?: boolean;
}

interface ElIconSet {
  readonly icons: ReadonlyMap<string, ElIconData>;
  /** The sets of the injector above, so a route can add icons to those of the app. */
  readonly parent: readonly ElIconSet[] | null;
}

export const EL_ICONS = new InjectionToken<readonly ElIconSet[]>('EL_ICONS');

/**
 * Register icons, so `<el-icon name="…">` finds them by name. Call it in
 * `app.config.ts`, or in the `providers` of a route or a component to add icons
 * there. When two icons have the same name, the one registered last is used.
 */
export function provideElIcons(...icons: readonly ElIconData[]): Provider {
  return {
    provide: EL_ICONS,
    multi: true,
    useFactory: (): ElIconSet => ({
      icons: new Map(icons.map((icon) => [icon.name, icon])),
      parent: inject(EL_ICONS, { skipSelf: true, optional: true }),
    }),
  };
}

export function findElIcon(
  sets: readonly ElIconSet[] | null,
  name: string,
): ElIconData | null {
  for (let level = sets; level; level = level[0]?.parent ?? null) {
    for (let i = level.length - 1; i >= 0; i--) {
      const icon = level[i].icons.get(name);
      if (icon) {
        return icon;
      }
    }
  }
  return null;
}
