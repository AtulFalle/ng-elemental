import { Directive, inject, TemplateRef } from '@angular/core';

export interface ElSortableItemContext<T = unknown> {
  $implicit: T;
  index: number;
}

/** Row template for `el-sortable-list`. The handle is rendered for you. */
@Directive({
  selector: 'ng-template[elSortableItem]',
})
export class ElSortableItem {
  readonly template = inject(TemplateRef<ElSortableItemContext>);
}
