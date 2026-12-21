import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Decorative sheen that `[elTilt]` appends to its host when `tiltGlare` is on.
 * The directive writes the angle and strength straight to this element.
 */
@Component({
  selector: 'el-tilt-glare',
  template: '',
  styleUrl: './tilt-glare.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-tilt-glare',
    'aria-hidden': 'true',
  },
})
export class ElTiltGlare {}
