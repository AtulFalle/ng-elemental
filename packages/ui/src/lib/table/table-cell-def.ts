import { Directive, inject, TemplateRef } from '@angular/core';

export interface ElTableCellContext {
  $implicit: object;
}

@Directive({
  selector: 'ng-template[elTableCell]',
})
export class ElTableCell {
  readonly template = inject(TemplateRef<ElTableCellContext>);
}

/** What a custom cell editor (`ng-template elTableEditor`) gets. */
export interface ElTableEditorContext {
  /** The row being edited. */
  $implicit: object;
  /** The value being edited: the row's value at first, then whatever `update` set. */
  value: unknown;
  /** The message from the column's `validate`, or an empty string. */
  error: string;
  /** Id of the error message, for `aria-describedby`. */
  errorId: string;
  /** Sets the value without saving, for example on each input event. */
  update: (value: unknown) => void;
  /** Saves: runs `validate` and fires `cellEdit` if the value changed. Pass a value to set it first. */
  save: (value?: unknown) => void;
  cancel: () => void;
}

/** A custom editor for an `editable` column. Enter, Escape and Tab work inside it as in the built-in ones. */
@Directive({
  selector: 'ng-template[elTableEditor]',
})
export class ElTableEditor {
  readonly template = inject(TemplateRef<ElTableEditorContext>);
}
