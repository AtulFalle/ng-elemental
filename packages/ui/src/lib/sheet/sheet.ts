import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ElButton } from '../button/button';
import { ElEdgePanel } from '../overlay/overlay';
import type { ElSheetContext, ElSheetSide } from './sheet.token';
import { EL_SHEET } from './sheet.token';

export type { ElSheetOpenOptions, ElSheetSide, ElSheetSize } from './sheet.token';
export { EL_SHEET, EL_SHEET_DATA } from './sheet.token';
export { ElSheetClose } from './sheet-close';
export { ElSheetRef } from './sheet-ref';

@Component({
  selector: 'el-sheet',
  imports: [ElButton],
  templateUrl: './sheet.html',
  styleUrl: './sheet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_SHEET, useExisting: ElSheet }],
  host: {
    class: 'el-sheet-host',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class ElSheet extends ElEdgePanel implements ElSheetContext {
  protected readonly block = 'el-sheet';
  readonly side = input<ElSheetSide>('bottom');
}
