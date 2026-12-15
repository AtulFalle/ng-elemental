import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
} from '@angular/core';
import { ElCommandItem } from './command-item';

let nextCommandGroupId = 0;

@Component({
  selector: 'el-command-group',
  templateUrl: './command-group.html',
  styleUrl: './command-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-command-group',
    role: 'presentation',
    '[attr.hidden]': 'hasVisibleItems() ? null : ""',
  },
})
export class ElCommandGroup {
  /** Visible group title; also the group's accessible name. */
  readonly heading = input('');

  private readonly items = contentChildren(ElCommandItem, {
    descendants: true,
  });

  protected readonly headingId = `el-command-group-${nextCommandGroupId++}`;

  protected readonly hasVisibleItems = computed(() =>
    this.items().some((item) => item.visible()),
  );
}
