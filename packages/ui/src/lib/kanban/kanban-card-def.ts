import { Directive, inject, TemplateRef } from '@angular/core';

export interface ElKanbanCardContext<T = unknown> {
  $implicit: T;
  index: number;
  /** `id` of the column the card is in. */
  column: string;
  /** `id` of the lane the card is in, when the board has swimlanes. */
  lane?: string;
}

/** Card template for `el-kanban`. The drag handle is rendered for you. */
@Directive({
  selector: 'ng-template[elKanbanCard]',
})
export class ElKanbanCard {
  readonly template = inject(TemplateRef<ElKanbanCardContext>);
}
