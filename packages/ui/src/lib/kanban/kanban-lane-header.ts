import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

/**
 * The header of one `el-kanban` swimlane: collapse toggle, title and count.
 * Used only by `ElKanban`, which owns the state and handles the toggle.
 */
@Component({
  selector: 'el-kanban-lane-header',
  templateUrl: './kanban-lane-header.html',
  styleUrl: './kanban-lane-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElKanbanLaneHeader {
  readonly title = input.required<string>();
  /** Id of the title heading. */
  readonly headingId = input.required<string>();
  /** Id of the lane body the toggle controls. */
  readonly controls = input.required<string>();
  readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(3);
  readonly count = input(0);
  readonly countLabel = input('');
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly collapsed = input(false, { transform: booleanAttribute });

  readonly toggleClick = output<void>();
}
