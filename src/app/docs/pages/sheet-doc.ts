import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElSheet, ElSheetClose, type ElSheetSide } from '@ng-elemental/ui/sheet/sheet';
import { ElSheetRef } from '@ng-elemental/ui/sheet/sheet-ref';
import { ElSheetService } from '@ng-elemental/ui/sheet/sheet.service';
import { EL_SHEET_DATA } from '@ng-elemental/ui/sheet/sheet.token';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTextarea } from '@ng-elemental/ui/textarea/textarea';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface NoteData {
  invoice: string;
}

@Component({
  selector: 'app-note-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElLabel, ElSheetClose, ElTextarea],
  template: `
    <el-label htmlFor="note-text">Note on {{ data.invoice }}</el-label>
    <el-textarea [(value)]="text" inputId="note-text" [rows]="3" />
    <div class="actions">
      <el-button elSheetClose variant="ghost">Cancel</el-button>
      <el-button [disabled]="!text().trim()" (click)="sheetRef.close(text().trim())">
        Save note
      </el-button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-3);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--el-space-3);
    }
  `,
})
export class NoteSheet {
  protected readonly data = inject<NoteData>(EL_SHEET_DATA);
  protected readonly sheetRef = inject<ElSheetRef<string>>(ElSheetRef);
  protected readonly text = signal('');
}

@Component({
  selector: 'app-sheet-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCheckbox,
    ElInput,
    ElLabel,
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
  styles: `
    .docs-page__history {
      display: grid;
      gap: var(--el-space-3);
      margin: 0;
      padding-inline-start: var(--el-space-5);
    }
  `,
})
export class SheetDocPage {
  private readonly sheet = inject(ElSheetService);

  protected readonly installTab = signal('cli');
  protected readonly filtersOpen = signal(false);
  protected readonly customer = signal('');
  protected readonly overdueOnly = signal(true);
  protected readonly withDrafts = signal(false);
  protected readonly filterText = computed(() =>
    [
      this.customer().trim() || 'All customers',
      this.overdueOnly() ? 'overdue only' : 'any status',
      this.withDrafts() ? 'with drafts' : 'no drafts',
    ].join(', '),
  );

  protected readonly sides: ElSheetSide[] = ['bottom', 'right', 'left', 'top'];
  protected readonly side = signal<ElSheetSide>('bottom');
  protected readonly sideOpen = signal(false);

  protected readonly historyOpen = signal(false);
  protected readonly history = [
    '5 Nov, 09:12. Draft created by Priya Nair.',
    '5 Nov, 09:40. Data export added, €500.00.',
    '5 Nov, 10:05. Approved by Tomás Ortega.',
    '5 Nov, 10:06. Sent to accounts@harbourpike.example.',
    '7 Nov, 14:31. Opened by the customer.',
    '7 Nov, 14:33. PDF downloaded.',
    '14 Nov, 11:20. Customer asked for a purchase order number.',
    '14 Nov, 13:02. PO-7731 added by Priya Nair.',
    '14 Nov, 13:03. Sent again.',
    '20 Nov, 08:00. Automatic reminder: due in 15 days.',
    '28 Nov, 08:00. Automatic reminder: due in 7 days.',
    '5 Dec, 00:00. Due date.',
    '6 Dec, 08:00. Marked as overdue.',
    '8 Dec, 16:45. Call with Marta Lindqvist. Payment is planned for this week.',
    '12 Dec, 09:15. Payment of €1,000.00 received.',
    '12 Dec, 09:16. Remaining amount: €3,250.00.',
  ];

  protected readonly note = signal('No note yet');

  protected readonly addCode = `npx @ng-elemental/cli add sheet`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button icon motion`;

  protected readonly manualFilesCode = `ui/sheet/sheet.ts
ui/sheet/sheet.html
ui/sheet/sheet.scss
ui/sheet/sheet-close.ts
ui/sheet/sheet-ref.ts
ui/sheet/sheet-outlet.ts
ui/sheet/sheet.service.ts
ui/sheet/sheet.token.ts`;

  protected readonly importSnippet = `import { ElSheet, ElSheetClose } from './ui/sheet/sheet';`;

  protected readonly usageSnippet = `<el-button (click)="open.set(true)">Filter</el-button>
<el-sheet [(open)]="open" title="Filter invoices" side="right">
  <div elSheetContent>…</div>
  <div elSheetFooter>
    <el-button elSheetClose>Show invoices</el-button>
  </div>
</el-sheet>

// component
open = signal(false);`;

  protected readonly heroCode = `<el-button variant="secondary" iconStart="filter" (click)="open.set(true)">
  Filter invoices
</el-button>

<el-sheet [(open)]="open" title="Filter invoices" side="right" size="sm">
  <div elSheetContent>
    <el-label htmlFor="customer">Customer</el-label>
    <el-input [(value)]="customer" inputId="customer" placeholder="Any customer" />
    <el-checkbox [(checked)]="overdueOnly">Overdue only</el-checkbox>
    <el-checkbox [(checked)]="withDrafts">Include drafts</el-checkbox>
  </div>
  <div elSheetFooter>
    <el-button variant="ghost" (click)="reset()">Reset</el-button>
    <el-button elSheetClose>Show invoices</el-button>
  </div>
</el-sheet>`;

  protected readonly sideCode = `<el-sheet [(open)]="open" title="Invoice INV-2041" side="bottom" size="sm">
  <div elSheetContent>…</div>
  <div elSheetFooter>
    <el-button elSheetClose>Close</el-button>
  </div>
</el-sheet>`;

  protected readonly scrollCode = `<el-sheet [(open)]="open" title="History of INV-2041" side="right">
  <div elSheetContent>
    <ul>
      @for (entry of history; track entry) {
        <li>{{ entry }}</li>
      }
    </ul>
  </div>
  <div elSheetFooter>
    <el-button elSheetClose variant="ghost">Close</el-button>
    <el-button (click)="remind()">Send a reminder</el-button>
  </div>
</el-sheet>`;

  protected readonly serviceCode = `import { inject } from '@angular/core';
import { ElSheetRef } from './ui/sheet/sheet-ref';
import { ElSheetService } from './ui/sheet/sheet.service';
import { EL_SHEET_DATA } from './ui/sheet/sheet.token';

// The page
private readonly sheet = inject(ElSheetService);

async addNote(): Promise<void> {
  const ref = this.sheet.open<NoteSheet, NoteData, string>(NoteSheet, {
    title: 'Add a note',
    data: { invoice: 'INV-2041' },
  });
  const note = await ref.afterClosed; // undefined when dismissed
  if (note) this.save(note);
}

// The content of the sheet
@Component({
  selector: 'app-note-sheet',
  imports: [ElButton, ElLabel, ElSheetClose, ElTextarea],
  template: \`
    <el-label htmlFor="note-text">Note on {{ data.invoice }}</el-label>
    <el-textarea [(value)]="text" inputId="note-text" [rows]="3" />
    <el-button elSheetClose variant="ghost">Cancel</el-button>
    <el-button (click)="sheetRef.close(text())">Save note</el-button>
  \`,
})
export class NoteSheet {
  readonly data = inject<NoteData>(EL_SHEET_DATA);
  readonly sheetRef = inject<ElSheetRef<string>>(ElSheetRef);
  readonly text = signal('');
}`;

  protected readonly scopedTokensCode = `:root {
  --el-sheet-padding: var(--el-space-6);
  --el-sheet-max-width: calc(100vw - 3rem); // keeps a strip of the page in view
}`;

  protected readonly sheetProps: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Shows the sheet. Bind [(open)].',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description:
        'Heading in the header. Names the sheet.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      default: "'bottom'",
      description: 'Edge the panel slides in from.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description:
        'Width for left and right, largest height for top and bottom.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Closes on a click outside the panel.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Closes on Escape.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name when there is no title.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the sheet.',
    },
    {
      name: 'zIndex',
      type: 'number',
      default: '1100',
      description: 'Stacking order of the backdrop. The panel is one above it.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Slides in and out. false shows and hides at once.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'D',
      default: '—',
      description: 'Injected as EL_SHEET_DATA in the opened component.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Heading text.',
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
      description: 'Shows the close button.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Closes on a click outside the panel.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Closes on Escape. Only the top sheet reacts.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name when there is no title.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the sheet.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Same as the animated input.',
    },
  ];

  protected resetFilters(): void {
    this.customer.set('');
    this.overdueOnly.set(false);
    this.withDrafts.set(false);
  }

  protected openSide(side: ElSheetSide): void {
    this.side.set(side);
    this.sideOpen.set(true);
  }

  protected async addNote(): Promise<void> {
    const ref = this.sheet.open<NoteSheet, NoteData, string>(NoteSheet, {
      title: 'Add a note',
      data: { invoice: 'INV-2041' },
    });
    const note = await ref.afterClosed;
    this.note.set(note ? `Saved: ${note}` : 'Dismissed, nothing saved');
  }
}
