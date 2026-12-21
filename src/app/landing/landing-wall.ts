import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElMarquee, ElMarqueeItem } from '@ng-elemental/ui/marquee/marquee';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';

/** Two rows of small components that drift past each other under the hero. */
@Component({
  selector: 'app-landing-wall',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElAvatar,
    ElBadge,
    ElButton,
    ElCheckbox,
    ElChip,
    ElIcon,
    ElMarquee,
    ElMarqueeItem,
    ElProgress,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSlideToggle,
  ],
  templateUrl: './landing-wall.html',
  styleUrl: './landing-wall.scss',
})
export class LandingWall {
  /** One switch for both rows. */
  protected readonly paused = signal(false);
}
