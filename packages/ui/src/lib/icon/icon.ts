import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  InjectionToken,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';
import { EL_ICONS, findElIcon, type ElIconSource } from './icon-data';

export {
  provideElIcons,
  type ElIconData,
  type ElIconShape,
  type ElIconSource,
} from './icon-data';

export type ElIconVariant = 'solid' | 'regular' | 'brands';
export type ElIconSize = 'sm' | 'md' | 'lg';

/** Classes of an icon font for a name that is not registered. */
export const EL_ICON_FONT = new InjectionToken<
  (name: string, variant: ElIconVariant) => string
>('EL_ICON_FONT');

const warnedNames = new Set<string>();

@Component({
  selector: 'el-icon',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-icon-host',
    '[class.el-icon-host--svg]': '!!data()',
  },
})
export class ElIcon {
  private readonly sets = inject(EL_ICONS, { optional: true });
  private readonly font = inject(EL_ICON_FONT, { optional: true });

  /** Name of an icon registered with `provideElIcons`. */
  readonly name = input('');
  /** The icon itself, or a name. Goes before `name`. */
  readonly icon = input<ElIconSource>();
  /** Style of the icon font. Registered icons have one style and ignore it. */
  readonly variant = input<ElIconVariant>('solid');
  readonly size = input<ElIconSize>('md');
  /** Line width on the 24 × 24 grid. */
  readonly strokeWidth = input(1.75, { transform: numberAttribute });
  readonly label = input('');
  readonly decorative = input(true, { transform: booleanAttribute });

  private readonly trimmedName = computed(() => {
    const icon = this.icon();
    return (typeof icon === 'string' ? icon : this.name()).trim();
  });

  protected readonly data = computed(() => {
    const icon = this.icon();
    return icon && typeof icon !== 'string'
      ? icon
      : findElIcon(this.sets, this.trimmedName());
  });

  protected readonly classes = computed(() => {
    const classes = ['el-icon', `el-icon--${this.size()}`];
    if (this.data()?.mirror) {
      classes.push('el-icon--mirror');
    }
    if (!this.data() && this.trimmedName() && this.font) {
      classes.push(this.font(this.trimmedName(), this.variant()));
    }
    return classes.join(' ');
  });

  constructor() {
    if (isDevMode()) {
      effect(() => {
        const icon = this.icon();
        const name = this.trimmedName();
        if (!name || (icon && typeof icon !== 'string')) {
          return;
        }
        const data = this.data();
        if (data ? data.name === name : this.font) {
          return;
        }
        if (!warnedNames.has(name)) {
          warnedNames.add(name);
          console.warn(
            data
              ? `el-icon: "${name}" is another name of "${data.name}". Use "${data.name}".`
              : `el-icon: there is no icon named "${name}". Register it with provideElIcons(), ` +
                  'or add provideElFontAwesome() to use Font Awesome names.',
          );
        }
      });
    }
  }
}
