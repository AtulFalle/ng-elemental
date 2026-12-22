import { InjectionToken, inject, type Provider } from '@angular/core';

/** One shape of an icon: its outline, unless `fill` and `stroke` say otherwise. */
export type ElIconShape = {
  /** Paint the inside. */
  readonly fill?: boolean;
  /** Draw the outline. On by default. */
  readonly stroke?: boolean;
  /** Paint the inside with the `evenodd` rule, so overlapping parts are holes. */
  readonly evenOdd?: boolean;
} & (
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
  /** Grid of an icon from another set: x, y, width and height. 0, 0, 24, 24 by default. */
  readonly viewBox?: readonly [
    x: number,
    y: number,
    width: number,
    height: number,
  ];
  /** Line width on the grid of the icon. 1.75 by default. */
  readonly strokeWidth?: number;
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

/** The icon with this name, or the one of the resolver, or one with it as an alias. */
export function findElIcon(
  sets: readonly ElIconSet[] | null,
  resolve: ElIconResolver | null,
  name: string,
): ElIconData | null {
  if (!name) {
    return null;
  }
  return (
    search(sets, name, 'icons') ??
    resolve?.(name) ??
    search(sets, name, 'aliases')
  );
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

/** Returns the icon for a name, or `null` when there is none. */
export type ElIconResolver = (name: string) => ElIconData | null | undefined;

export const EL_ICON_RESOLVER = new InjectionToken<ElIconResolver>(
  'EL_ICON_RESOLVER',
);

/**
 * Look up names that are not registered in a whole set, one at a time. `resolve` is
 * called once for each name. Everything it can return ends up in the bundle.
 */
export function provideElIconResolver(resolve: ElIconResolver): Provider {
  return {
    provide: EL_ICON_RESOLVER,
    useFactory: (): ElIconResolver => {
      const known = new Map<string, ElIconData | null>();
      return (name) => {
        let icon = known.get(name);
        if (icon === undefined) {
          icon = resolve(name) ?? null;
          known.set(name, icon);
        }
        return icon;
      };
    },
  };
}

type ElIconOverrides = ReadonlyMap<string, ElIconData>;

export const EL_ICON_OVERRIDES = new InjectionToken<ElIconOverrides>(
  'EL_ICON_OVERRIDES',
);

/**
 * Replace icons by name, also those that components draw themselves:
 * `provideElIconOverrides({ check: myCheck })` changes the check mark everywhere.
 * On a route or a component it changes them there, on top of those of the app.
 */
export function provideElIconOverrides(
  icons: Readonly<Record<string, ElIconData>>,
): Provider {
  return {
    provide: EL_ICON_OVERRIDES,
    useFactory: (): ElIconOverrides =>
      new Map([
        ...(inject(EL_ICON_OVERRIDES, { skipSelf: true, optional: true }) ??
          []),
        ...Object.entries(icons),
      ]),
  };
}
