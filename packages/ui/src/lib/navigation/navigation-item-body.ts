import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';

/**
 * The leading icon, label, sublabel and badge of an `el-nav-item` row. Used
 * only by `ElNavItem`, which projects its slots into it.
 */
@Component({
  selector: 'el-nav-item-body',
  imports: [ElIcon],
  templateUrl: './navigation-item-body.html',
  styleUrl: './navigation-item-body.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElNavItemBody {
  /** Fallback icon, shown when no `elNavLeading` content is projected. */
  readonly icon = input<ElIconSource>('');
  /** Label text, shown when no `elNavLabel` or default content is projected. */
  readonly label = input('');
  /** Sublabel text, after any projected `elNavSublabel` content. */
  readonly sublabel = input('');
  /** Renders the sublabel line. */
  readonly hasSublabel = input(false, { transform: booleanAttribute });
}
