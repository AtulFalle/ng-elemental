import { InjectionToken } from '@angular/core';

export type ElDialogSize = 'sm' | 'md' | 'lg';

/** `alertdialog` for a question that needs an answer, such as "Delete this file?". */
export type ElDialogRole = 'dialog' | 'alertdialog';

export interface ElDialogOpenOptions<D = unknown> {
  data?: D;
  title?: string;
  size?: ElDialogSize;
  closable?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  /** Slide or fade in and out. Default true. */
  animated?: boolean;
  /** `alertdialog` for a question that needs an answer. Default `dialog`. */
  role?: ElDialogRole;
}

export interface ElDialogContext {
  open(): boolean;
  close(): void;
}

export const EL_DIALOG = new InjectionToken<ElDialogContext>('ElDialog');
export const EL_DIALOG_DATA = new InjectionToken<unknown>('ElDialogData');
