import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElList, ElListItem } from '@ng-elemental/ui/list/list';
import { ElSnackbar, type ElSnackbarColor } from '@ng-elemental/ui/snackbar/snackbar';
import { ElSnackbarService } from '@ng-elemental/ui/snackbar/snackbar.service';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const DRAFTS = ['INV-2044 · Northpeak', 'INV-2045 · Halden & Co', 'INV-2046 · Orbitra'];

@Component({
  selector: 'app-snackbar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElList,
    ElListItem,
    ElSnackbar,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './snackbar-doc.html',
  styleUrl: './page.scss',
})
export class SnackbarDocPage {
  private readonly snackbar = inject(ElSnackbarService);

  protected readonly installTab = signal('cli');
  protected readonly archived = signal(false);
  protected readonly archiveOpen = signal(false);
  protected readonly drafts = signal<string[]>([...DRAFTS]);
  protected readonly toneOpen = signal(false);
  protected readonly tone = signal<{ color: ElSnackbarColor; message: string }>({
    color: 'success',
    message: '',
  });
  protected readonly selected = signal<string[]>([]);
  protected readonly paid = signal<string[]>([]);

  protected readonly addCode = `npx @ng-elemental/cli add snackbar`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon button`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the enter and leave animation)
ui/snackbar/snackbar.ts
ui/snackbar/snackbar.html
ui/snackbar/snackbar.scss
ui/snackbar/snackbar.service.ts
ui/snackbar/snackbar-ref.ts`;

  protected readonly importSnippet = `import { ElSnackbar } from './ui/snackbar/snackbar';
import { ElSnackbarService } from './ui/snackbar/snackbar.service';`;

  protected readonly usageSnippet = `<el-snackbar [(open)]="archivedOpen" message="INV-2041 archived" action="Undo"
  (actionClick)="restore()" />`;

  protected readonly heroCode = `<el-button (click)="archive()">Archive INV-2041</el-button>

<el-snackbar
  [(open)]="archivedOpen"
  message="INV-2041 archived"
  action="Undo"
  [duration]="8000"
  (actionClick)="restore()"
/>`;

  protected readonly serviceCode = `<el-list ariaLabel="Draft invoices">
  @for (draft of drafts(); track draft) {
    <el-list-item>
      <span elListTitle>{{ draft }}</span>
      <el-button elListTrailing variant="ghost" size="sm" (click)="deleteDraft(draft)">
        Delete
      </el-button>
    </el-list-item>
  }
</el-list>

private readonly snackbar = inject(ElSnackbarService);

deleteDraft(draft: string): void {
  const index = this.drafts().indexOf(draft);
  this.drafts.update((list) => list.filter((d) => d !== draft));

  const ref = this.snackbar.open(\`Deleted \${draft}\`, { action: 'Undo', duration: 8000 });
  ref.actionClick.then(() =>
    this.drafts.update((list) => [...list.slice(0, index), draft, ...list.slice(index)]),
  );
}`;

  protected readonly colorsCode = `<el-snackbar [(open)]="open" color="success" message="Payment of €1,240.00 recorded." />
<el-snackbar [(open)]="open" color="error" message="Couldn't reach the bank. Try again in a minute." />`;

  protected readonly selectionCode = `<el-snackbar
  [open]="selected().length > 0"
  [message]="selected().length + ' invoices selected'"
  [duration]="0"
  [dismissible]="false"
>
  <div elSnackbarActions>
    <el-button variant="ghost" size="sm" (click)="markPaid()">Mark paid</el-button>
    <el-button variant="ghost" size="sm" (click)="clearSelection()">Clear</el-button>
  </div>
</el-snackbar>`;

  protected readonly scopedTokensCode = `.invoice-list {
  --el-color-inverse-surface: #1f2430;
  --el-color-inverse-on-surface: #f4f5f7;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Shows the bar. Two-way: the timer, the action and the close button set it to false.',
    },
    {
      name: 'message',
      type: 'string',
      default: "''",
      description: 'Text in the bar. Projected content is added after it.',
    },
    {
      name: 'action',
      type: 'string',
      default: "''",
      description: 'Label of the built-in text button. Clicking it emits actionClick, then closes the bar.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Background. error also switches the live region to role="alert".',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Milliseconds before the bar closes. Restarts each time open becomes true. 0 keeps it open.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
    {
      name: 'position',
      type: "'bottom' | 'top'",
      default: "'bottom'",
      description: 'Viewport edge, centred horizontally, 1rem from the edge.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Slide and fade in and out. false shows and hides at once.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'action',
      type: 'string',
      default: "''",
      description: 'Label of the built-in text button.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Same as the color input.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Milliseconds before it closes. 0 keeps it open until ref.close().',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
    {
      name: 'position',
      type: "'bottom' | 'top'",
      default: "'bottom'",
      description: 'Viewport edge.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Same as the animated input.',
    },
  ];

  protected archive(): void {
    this.archived.set(true);
    this.archiveOpen.set(true);
  }

  protected restore(): void {
    this.archived.set(false);
  }

  protected deleteDraft(draft: string): void {
    const index = this.drafts().indexOf(draft);
    this.drafts.update((list) => list.filter((d) => d !== draft));
    const ref = this.snackbar.open(`Deleted ${draft}`, { action: 'Undo', duration: 8000 });
    void ref.actionClick.then(() =>
      this.drafts.update((list) => [...list.slice(0, index), draft, ...list.slice(index)]),
    );
  }

  protected selectInvoices(): void {
    this.selected.set(['INV-2036', 'INV-2037', 'INV-2038']);
  }

  protected markPaid(): void {
    this.paid.set(this.selected());
    this.selected.set([]);
  }

  protected clearSelection(): void {
    this.selected.set([]);
  }

  protected resetDrafts(): void {
    this.drafts.set([...DRAFTS]);
  }

  protected showTone(color: ElSnackbarColor): void {
    const messages: Record<ElSnackbarColor, string> = {
      success: 'Payment of €1,240.00 recorded.',
      error: "Couldn't reach the bank. Try again in a minute.",
      warning: 'INV-2039 is 14 days overdue.',
      info: 'Reminders go out at 09:00 your time.',
      neutral: 'Link to INV-2041 copied.',
    };
    this.tone.set({ color, message: messages[color] });
    this.toneOpen.set(true);
  }
}
