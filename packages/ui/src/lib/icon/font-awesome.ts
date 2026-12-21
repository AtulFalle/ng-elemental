import type { Provider } from '@angular/core';
import { EL_ICON_FONT, type ElIconVariant } from './icon';

const STYLES: Record<ElIconVariant, string> = {
  solid: 'fa-solid',
  regular: 'fa-regular',
  brands: 'fa-brands',
};

/**
 * Draw icon names that are not registered with the Font Awesome 6 font. Needs
 * `@fortawesome/fontawesome-free` and `fontawesome.scss` in the global styles.
 */
export function provideElFontAwesome(): Provider {
  return {
    provide: EL_ICON_FONT,
    useValue: (name: string, variant: ElIconVariant) =>
      `${STYLES[variant]} ${name.startsWith('fa-') ? name : `fa-${name}`}`,
  };
}
