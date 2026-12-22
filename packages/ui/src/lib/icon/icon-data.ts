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
  /** Older or other names that also find the icon. They warn in development. */
  readonly aliases?: readonly string[];
  readonly shapes: readonly ElIconShape[];
  /** Flip the icon in right-to-left text, for arrows that mean "back" or "next". */
  readonly mirror?: boolean;
}

/** An icon object, or the name of a registered icon. */
export type ElIconSource = string | ElIconData;

interface ElIconSet {
  readonly icons: ReadonlyMap<string, ElIconData>;
  readonly aliases: ReadonlyMap<string, ElIconData>;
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
      aliases: new Map(
        icons.flatMap((icon) =>
          (icon.aliases ?? []).map((alias) => [alias, icon] as const),
        ),
      ),
      parent: inject(EL_ICONS, { skipSelf: true, optional: true }),
    }),
  };
}

/** The icon with this name, or else the one that has it as an alias. */
export function findElIcon(
  sets: readonly ElIconSet[] | null,
  name: string,
): ElIconData | null {
  return search(sets, name, 'icons') ?? search(sets, name, 'aliases');
}

function search(
  sets: readonly ElIconSet[] | null,
  name: string,
  key: 'icons' | 'aliases',
): ElIconData | null {
  for (let level = sets; level; level = level[0]?.parent ?? null) {
    for (let i = level.length - 1; i >= 0; i--) {
      const icon = level[i][key].get(name);
      if (icon) {
        return icon;
      }
    }
  }
  return null;
}
