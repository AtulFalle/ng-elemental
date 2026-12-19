import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Decorative layer that `[elSpotlight]` appends to its host. The fill and the
 * border ring are its `::before` and `::after`; the directive writes the
 * pointer position and state straight to this element.
 */
@Component({
  selector: 'el-spotlight-layer',
  template: '',
  styleUrl: './spotlight-layer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-spotlight',
    'aria-hidden': 'true',
  },
})
export class ElSpotlightLayer {}
