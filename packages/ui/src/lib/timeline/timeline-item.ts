import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  input,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';

export type ElTimelineItemTone =
  'neutral' | 'primary' | 'success' | 'warning' | 'error';

/** Marks custom marker content (avatar, image, initials) for a timeline item. */
@Directive({ selector: '[elTimelineMarker]' })
export class ElTimelineMarker {}

@Component({
  selector: 'el-timeline-item',
  imports: [ElIcon],
  templateUrl: './timeline-item.html',
  styleUrl: './timeline-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    class: 'el-timeline-item',
    '[class.el-timeline-item--neutral]': 'tone() === "neutral"',
    '[class.el-timeline-item--primary]': 'tone() === "primary"',
    '[class.el-timeline-item--success]': 'tone() === "success"',
    '[class.el-timeline-item--warning]': 'tone() === "warning"',
    '[class.el-timeline-item--error]': 'tone() === "error"',
    '[class.el-timeline-item--icon]': '!!icon()',
    '[class.el-timeline-item--custom]': '!!customMarker()',
  },
})
export class ElTimelineItem {
  /** Short event name, e.g. "Order shipped". */
  readonly title = input('');
  /** Display time, e.g. "Today, 09:12" or "3 days ago". */
  readonly time = input('');
  /** Machine-readable value for the `<time datetime>` attribute (ISO 8601). */
  readonly datetime = input('');
  /** Icon of the marker. Without it the marker is a dot. */
  readonly icon = input<ElIconSource>('');
  /** Marker colour. Decorative only: say the status in `title` too. */
  readonly tone = input<ElTimelineItemTone>('neutral');

  protected readonly customMarker = contentChild(ElTimelineMarker);
}
