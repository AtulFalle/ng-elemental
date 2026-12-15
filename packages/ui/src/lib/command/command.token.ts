import { InjectionToken, type Signal } from '@angular/core';

export interface ElCommandOption {
  readonly value: Signal<string>;
  readonly disabled: Signal<boolean>;
  readonly optionId: string;
  readonly element: HTMLElement;
  searchText(): string;
  emitSelected(): void;
}

export interface ElCommandContext {
  isActive(optionId: string): boolean;
  isVisible(option: ElCommandOption): boolean;
  setActive(optionId: string): void;
  select(option: ElCommandOption): void;
}

export const EL_COMMAND = new InjectionToken<ElCommandContext>('ElCommand');
