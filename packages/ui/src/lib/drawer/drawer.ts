import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ElButton } from '../button/button';
import { ElEdgePanel } from '../overlay/overlay';
import type { ElDrawerContext, ElDrawerSide } from './drawer.token';
import { EL_DRAWER } from './drawer.token';

export type { ElDrawerOpenOptions, ElDrawerSide, ElDrawerSize } from './drawer.token';
export { EL_DRAWER, EL_DRAWER_DATA } from './drawer.token';
export { ElDrawerClose } from './drawer-close';
export { ElDrawerRef } from './drawer-ref';

@Component({
  selector: 'el-drawer',
  imports: [ElButton],
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_DRAWER, useExisting: ElDrawer }],
  host: {
    class: 'el-drawer-host',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class ElDrawer extends ElEdgePanel implements ElDrawerContext {
  protected readonly block = 'el-drawer';
  readonly side = input<ElDrawerSide>('left');
}
