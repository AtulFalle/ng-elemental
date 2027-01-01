import { InjectionToken, type Signal } from '@angular/core';

/** What an `el-navigation-menu-item` reads from the menu around it. */
export interface ElNavigationMenuContext {
  /** Id of the item whose panel is open, or null. */
  readonly openId: Signal<string | null>;
  /** Below `collapseAt`: items stack and panels open in place. */
  readonly collapsed: Signal<boolean>;
  /** Opens a panel now; a hover through the bar uses `hoverOpen`. */
  open(id: string): void;
  close(id?: string): void;
  /** Opens after the hover delay, unless the pointer leaves first. */
  hoverOpen(id: string): void;
  /** The pointer left a trigger before its delay ran out. */
  hoverCancel(id: string): void;
  /** True right after a hover opened `id`, so the click that follows does not close it. */
  openedByHoverJustNow(id: string): boolean;
  /** The open panel's size, for the background that animates between panels. */
  setPanelSize(id: string, width: number, height: number): void;
}

export const EL_NAVIGATION_MENU = new InjectionToken<ElNavigationMenuContext>(
  'EL_NAVIGATION_MENU',
);
