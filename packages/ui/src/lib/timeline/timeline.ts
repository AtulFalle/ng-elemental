import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Vertical list of events in order (order history, audit log, release notes).
 * Put `el-timeline-item` elements inside.
 */
@Component({
  selector: 'el-timeline',
  template: '<ng-content />',
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'list',
    class: 'el-timeline',
    '[attr.aria-label]': 'ariaLabel() || null',
  },
})
export class ElTimeline {
  readonly ariaLabel = input('');
}
