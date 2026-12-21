import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElSheet, ElSheetClose } from '@ng-elemental/ui/sheet/sheet';
import { ElSheetRef } from '@ng-elemental/ui/sheet/sheet-ref';
import { ElSheetService } from '@ng-elemental/ui/sheet/sheet.service';
import { EL_SHEET_DATA } from '@ng-elemental/ui/sheet/sheet.token';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface EditFiltersData {
  userId: number;
}

@Component({
  selector: 'app-edit-filters-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElSheetClose],
  template: `
    <p>Filters for user {{ data.userId }}.</p>
    <div
      style="display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1rem"
    >
      <el-button elSheetClose variant="ghost">Cancel</el-button>
      <el-button (click)="sheetRef.close(true)">Apply</el-button>
    </div>
  `,
})
export class EditFiltersSheet {
  readonly data = inject<EditFiltersData>(EL_SHEET_DATA);
  readonly sheetRef = inject(ElSheetRef);
}

@Component({
  selector: 'app-sheet-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElSheet,
    ElSheetClose,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './sheet-doc.html',
  styleUrl: './page.scss',
})
export class SheetDocPage {
  private readonly sheet = inject(ElSheetService);

  protected readonly installTab = signal('cli');
  protected readonly open = signal(false);
  protected readonly sideOpen = signal(false);
  protected readonly serviceResult = signal<string | null>(null);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button
npx @ng-elemental/cli add sheet`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the enter and leave animation)
ui/sheet/sheet.ts
ui/sheet/sheet.html
ui/sheet/sheet.scss
ui/sheet/sheet-close.ts
ui/sheet/sheet.token.ts
ui/sheet/sheet-ref.ts
ui/sheet/sheet.service.ts
ui/sheet/sheet-outlet.ts`;

  protected readonly importSnippet = `import { ElSheet, ElSheetClose } from './ui/sheet/sheet';
import { ElButton } from './ui/button/button';`;

  protected readonly usageSnippet = `<el-sheet [(open)]="open" title="Filters" side="bottom" size="md">
  <div elSheetContent>Any HTML or components.</div>
  <div elSheetFooter>
    <el-button elSheetClose variant="ghost">Cancel</el-button>
    <el-button>Apply</el-button>
  </div>
</el-sheet>`;

  protected readonly sideCode = `<el-sheet [(open)]="open" title="Details" side="left" size="sm">
  <div elSheetContent>A left sheet uses width sizes instead of height.</div>
  <div elSheetFooter>
    <el-button elSheetClose variant="ghost">Close</el-button>
  </div>
</el-sheet>`;

  protected readonly serviceCode = `import { ElSheetService, ElSheetRef, EL_SHEET_DATA } from './ui/sheet/sheet.service';

const ref = this.sheet.open(EditFiltersSheet, {
  data: { userId: 1 },
  title: 'Filters',
  side: 'bottom',
  size: 'sm',
});
const applied = await ref.afterClosed;`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly sheetProps: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Open state. Bind [(open)] to control it.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description:
        'Header text when elSheetHeader is omitted. Sets aria-labelledby.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      default: "'bottom'",
      description: 'Edge the panel attaches to.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description:
        'Max-height for top/bottom, width for left/right. Content scrolls.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Shows a close button in the header.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Dismiss when the backdrop is clicked.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Dismiss on Escape.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Accessible name when there is no title.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Slide in from its side and back out. false shows and hides at once.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'unknown',
      default: 'undefined',
      description: 'Injected as EL_SHEET_DATA in the opened component.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Shell title for service-opened sheets.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      default: "'bottom'",
      description: 'Same sides as el-sheet.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Same sizes as el-sheet.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Header close button.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Dismiss when the backdrop is clicked.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Dismiss on Escape. Only the top stacked sheet responds.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Same as the animated input.',
    },
  ];

  protected async openService(): Promise<void> {
    const ref = this.sheet.open(EditFiltersSheet, {
      data: { userId: 42 },
      title: 'Filters',
      size: 'sm',
      side: 'bottom',
    });
    const saved = await ref.afterClosed;
    this.serviceResult.set(saved ? 'applied' : 'dismissed');
  }
}
