import { InjectionToken, type Signal } from '@angular/core';

export type ElSidebarSide = 'start' | 'end';
export type ElSidebarVariant = 'docked' | 'floating';
/** What is left of the sidebar when it is closed on a wide screen. */
export type ElSidebarCollapsible = 'icon' | 'offcanvas' | 'none';

/** What the parts of a sidebar need from the layout around them. */
export interface ElSidebarContext {
  /** Narrow screen: the sidebar is a modal sheet. */
  readonly mobile: Signal<boolean>;
  /** Wide screen, closed to a strip of icons. */
  readonly collapsed: Signal<boolean>;
  /** The sidebar is on screen with its labels, in either form. */
  readonly expanded: Signal<boolean>;
  /** Id of the sidebar, for `aria-controls`. Null while it is not in the page. */
  readonly controls: Signal<string | null>;
  readonly collapsible: Signal<ElSidebarCollapsible>;
  toggle(): void;
  expand(): void;
  /** A link was followed: the sheet on a narrow screen closes. */
  followed(): void;
  register(sidebar: ElSidebarPanel): () => void;
}

/** What the layout needs from its sidebar. */
export interface ElSidebarPanel {
  readonly id: string;
  readonly collapsible: Signal<ElSidebarCollapsible>;
  contains(node: Node | null): boolean;
}

export const EL_SIDEBAR = new InjectionToken<ElSidebarContext>('EL_SIDEBAR');

/** Provided by a section, so its items know they are nested. */
export const EL_SIDEBAR_SECTION = new InjectionToken<object>(
  'EL_SIDEBAR_SECTION',
);
