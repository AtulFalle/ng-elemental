import { InjectionToken, type Signal } from '@angular/core';

/** What `el-toggle` needs from the `el-toggle-group` around it. */
export interface ElToggleGroupApi {
  readonly disabled: Signal<boolean>;
  isPressed(value: string): boolean;
  toggle(value: string): void;
}

export const EL_TOGGLE_GROUP = new InjectionToken<ElToggleGroupApi>(
  'EL_TOGGLE_GROUP',
);
