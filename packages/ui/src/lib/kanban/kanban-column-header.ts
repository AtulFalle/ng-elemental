import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

/**
 * The header of one `el-kanban` column: grip, collapse toggle, title, count
 * and the rename, move and remove buttons. Used only by `ElKanban`, which
 * owns the state and handles every event.
 */
@Component({
  selector: 'el-kanban-column-header',
  templateUrl: './kanban-column-header.html',
  styleUrl: './kanban-column-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElKanbanColumnHeader {
  readonly title = input.required<string>();
  /** Id of the title heading. Control ids are `<idBase>-<control>`. */
  readonly idBase = input.required<string>();
  /** Id of the column body the toggle controls, or null when there is none. */
  readonly controls = input<string | null>(null);
  readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(3);
  readonly countText = input('');
  readonly countLabel = input('');
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly collapsed = input(false, { transform: booleanAttribute });
  readonly editing = input(false, { transform: booleanAttribute });
  readonly renamable = input(false, { transform: booleanAttribute });
  readonly reorderable = input(false, { transform: booleanAttribute });
  readonly removable = input(false, { transform: booleanAttribute });
  readonly first = input(false, { transform: booleanAttribute });
  readonly last = input(false, { transform: booleanAttribute });

  readonly gripPointerdown = output<PointerEvent>();
  readonly toggleClick = output<void>();
  readonly renameClick = output<void>();
  readonly titleKeydown = output<KeyboardEvent>();
  readonly renameCommit = output<string>();
  readonly moveClick = output<-1 | 1>();
  readonly removeClick = output<void>();
}
