import { Directive } from '@angular/core';

/**
 * Marks an `<a>` in `el-navigation-menu`: a top-level link in the bar, or a link in a
 * panel. Use `href` or `routerLink` as on any link.
 */
@Directive({
  selector: 'a[elNavigationMenuLink]',
  host: { class: 'el-navigation-menu-link' },
})
export class ElNavigationMenuLink {}

/** One line under a panel link that says what is behind it. */
@Directive({
  selector: '[elNavigationMenuDescription]',
  host: { class: 'el-navigation-menu-link__description' },
})
export class ElNavigationMenuDescription {}
