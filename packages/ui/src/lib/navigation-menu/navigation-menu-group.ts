import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextGroupId = 0;

/** A titled group of links inside a navigation menu panel. */
@Component({
  selector: 'el-navigation-menu-group',
  templateUrl: './navigation-menu-group.html',
  styleUrl: './navigation-menu-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-navigation-menu-group',
    role: 'group',
    '[attr.aria-labelledby]': 'heading() ? titleId : null',
  },
})
export class ElNavigationMenuGroup {
  /** Short title above the links, such as "Track". */
  readonly heading = input('');

  protected readonly titleId = `el-navigation-menu-group-${nextGroupId++}`;
}
