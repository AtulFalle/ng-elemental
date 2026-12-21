import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElDialog, ElDialogClose } from '@ng-elemental/ui/dialog/dialog';
import { ElDialogRef } from '@ng-elemental/ui/dialog/dialog-ref';
import { ElDialogService } from '@ng-elemental/ui/dialog/dialog.service';
import { EL_DIALOG_DATA } from '@ng-elemental/ui/dialog/dialog.token';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElStep, ElStepContent, ElStepper } from '@ng-elemental/ui/stepper/stepper';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface AssignTicketData {
  ticketId: string;
  subject: string;
}

const AGENTS = ['Priya Nair', 'Tomás Ortega', 'Hannah Becker'];

@Component({
  selector: 'app-assign-ticket-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElDialogClose],
  template: `
    <p>{{ data.ticketId }}: {{ data.subject }}</p>
    <div class="docs-assign-dialog__agents">
      @for (agent of agents; track agent) {
        <el-button variant="outline" (click)="dialogRef.close(agent)">{{ agent }}</el-button>
      }
    </div>
    <div class="docs-assign-dialog__footer">
      <el-button elDialogClose variant="ghost">Cancel</el-button>
    </div>
  `,
  styles: `
    p {
      margin: 0 0 var(--el-space-3);
    }

    .docs-assign-dialog__agents {
      display: flex;
      flex-wrap: wrap;
      gap: var(--el-space-2);
    }

    .docs-assign-dialog__footer {
      display: flex;
      justify-content: flex-end;
      margin-top: var(--el-space-4);
    }
  `,
})
export class AssignTicketDialog {
  readonly data = inject<AssignTicketData>(EL_DIALOG_DATA);
  readonly dialogRef = inject<ElDialogRef<string>>(ElDialogRef);
  protected readonly agents = AGENTS;
}

@Component({
  selector: 'app-dialog-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElDialog,
    ElDialogClose,
    ElInput,
    ElLabel,
    ElStepper,
    ElStep,
    ElStepContent,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './dialog-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-dialog-notes {
      display: grid;
      gap: var(--el-space-2);
      margin: 0;
      padding-inline-start: var(--el-space-5);
    }

    .docs-dialog-body {
      margin: 0;
    }
  `,
})
export class DialogDocPage {
  private readonly dialog = inject(ElDialogService);
  private readonly wizardStepper = viewChild('wizardStepper', {
    read: ElStepper,
  });

  protected readonly installTab = signal('cli');
  protected readonly contactOpen = signal(false);
  protected readonly contactName = signal('Marta Lindqvist');
  protected readonly contactEmail = signal('ap@northfield.co');
  protected readonly deleteOpen = signal(false);
  protected readonly deleteResult = signal('3 drafts selected');
  protected readonly notesOpen = signal(false);
  protected readonly termsOpen = signal(false);
  protected readonly termsResult = signal('No answer yet');
  protected readonly assignResult = signal('Unassigned');
  protected readonly wizardOpen = signal(false);
  protected readonly wizardStep = signal('bank');

  protected readonly releaseNotes = [
    'Column Selector: a popover checklist bound to [(hidden)] for showing and hiding table columns. Locked columns stay on, and the last visible column cannot be hidden.',
    'Table: hiddenColumns leaves columns out of the header and the rows by name.',
    'Filter Bar: applied filters as removable chips with Clear all, and a live region that reads the summary.',
    'Key-Value: labelled values in a row or stacked, with dividers, monospace values and a copy button per item.',
    'User Profile recipe: a profile card, a team list and a loading state built from card, avatar and key-value.',
    'Command: the Ctrl/Cmd+K palette from these docs as a component, with groups, keywords, shortcuts and server-side search.',
    'Hover Card: opens after a hover delay or on keyboard focus, stays open while the pointer is over it, closes on Escape.',
    'Image: native lazy loading, ratio and fit, a loading placeholder, fallbackSrc and an icon when every source fails.',
    'Timeline: a vertical event list with a <time datetime> per item, dot or icon markers in five tones, and a marker slot.',
    'Stat: one metric with a signed delta, invertTrend for lower-is-better numbers, loading placeholders and a chart slot.',
    'Textarea: autosize between rows and maxRows, a maxLength counter, resize, sizes and error, disabled and read-only states.',
    'Sortable List: drag handles, keyboard pick-up, move and drop, live-region announcements and a reorder event.',
  ];

  protected readonly heroCode = `<el-button (click)="open.set(true)">Edit billing contact</el-button>
<el-dialog [(open)]="open" title="Billing contact" size="sm">
  <div elDialogContent>
    <el-label htmlFor="contact-name">Name</el-label>
    <el-input [(value)]="name" autocomplete="name" inputId="contact-name" />
    <el-label htmlFor="contact-email">Invoice email</el-label>
    <el-input [(value)]="email" type="email" autocomplete="email" inputId="contact-email" />
  </div>
  <div elDialogFooter>
    <el-button elDialogClose variant="ghost">Cancel</el-button>
    <el-button (click)="save()">Save contact</el-button>
  </div>
</el-dialog>`;

  protected readonly addCode = `npx @ng-elemental/cli add dialog`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the enter and leave animation)
ui/dialog/dialog.ts
ui/dialog/dialog.html
ui/dialog/dialog.scss
ui/dialog/dialog-close.ts
ui/dialog/dialog-ref.ts
ui/dialog/dialog-outlet.ts
ui/dialog/dialog.service.ts
ui/dialog/dialog.token.ts`;

  protected readonly importSnippet = `import { ElDialog, ElDialogClose } from './ui/dialog/dialog';`;

  protected readonly usageSnippet = `<el-button (click)="open.set(true)">Rename</el-button>
<el-dialog [(open)]="open" title="Rename project">
  <div elDialogContent>…</div>
  <div elDialogFooter>
    <el-button elDialogClose variant="ghost">Cancel</el-button>
    <el-button (click)="rename()">Rename</el-button>
  </div>
</el-dialog>

// component
open = signal(false);`;

  protected readonly confirmCode = `<el-button variant="destructive" (click)="open.set(true)">Delete 3 drafts</el-button>
<el-dialog [(open)]="open" title="Delete 3 draft invoices?" size="sm">
  <div elDialogContent>
    <p>
      INV-2041, INV-2042 and INV-2045 will be removed. Drafts are not sent to customers,
      so nobody is notified. This cannot be undone.
    </p>
  </div>
  <div elDialogFooter>
    <el-button elDialogClose variant="ghost">Keep drafts</el-button>
    <el-button variant="destructive" (click)="deleteDrafts()">Delete 3 invoices</el-button>
  </div>
</el-dialog>`;

  protected readonly scrollCode = `<el-dialog [(open)]="open" title="Release 1.2.0" size="md">
  <div elDialogContent>
    <ul>
      @for (note of releaseNotes; track note) {
        <li>{{ note }}</li>
      }
    </ul>
  </div>
  <div elDialogFooter>
    <el-button elDialogClose>Got it</el-button>
  </div>
</el-dialog>`;

  protected readonly requiredCode = `<el-dialog
  [(open)]="open"
  title="Updated data processing terms"
  size="sm"
  [closable]="false"
  [closeOnBackdrop]="false"
  [closeOnEscape]="false"
>
  <div elDialogContent>
    <p>From 1 February, support tickets are stored in the EU region only. …</p>
  </div>
  <div elDialogFooter>
    <el-button variant="ghost" (click)="signOut()">Sign out</el-button>
    <el-button (click)="accept()">Accept terms</el-button>
  </div>
</el-dialog>`;

  protected readonly serviceCode = `import { inject } from '@angular/core';
import { EL_DIALOG_DATA, ElDialogRef, ElDialogService } from './ui/dialog/dialog.service';

// The page
private readonly dialog = inject(ElDialogService);

async assign(): Promise<void> {
  const ref = this.dialog.open<AssignTicketDialog, AssignTicketData, string>(AssignTicketDialog, {
    title: 'Assign ticket',
    size: 'sm',
    data: { ticketId: 'SUP-1042', subject: 'Card charged twice for March' },
  });
  const agent = await ref.afterClosed; // undefined when dismissed
  if (agent) this.assignee.set(agent);
}

// The dialog body
@Component({
  selector: 'app-assign-ticket-dialog',
  imports: [ElButton, ElDialogClose],
  template: \`
    <p>{{ data.ticketId }}: {{ data.subject }}</p>
    @for (agent of agents; track agent) {
      <el-button variant="outline" (click)="dialogRef.close(agent)">{{ agent }}</el-button>
    }
    <el-button elDialogClose variant="ghost">Cancel</el-button>
  \`,
})
export class AssignTicketDialog {
  readonly data = inject<AssignTicketData>(EL_DIALOG_DATA);
  readonly dialogRef = inject<ElDialogRef<string>>(ElDialogRef);
  readonly agents = ['Priya Nair', 'Tomás Ortega', 'Hannah Becker'];
}`;

  protected readonly wizardCode = `<el-dialog [(open)]="open" title="Connect a bank account" size="lg">
  <div elDialogContent>
    <el-stepper #stepper [(value)]="step" ariaLabel="Connect a bank account">
      <el-step value="bank" label="Bank" description="Where the money goes">…</el-step>
      <el-step value="account" label="Account" description="IBAN and holder">…</el-step>
      <el-step value="confirm" label="Confirm">…</el-step>
    </el-stepper>
  </div>
  <div elDialogFooter>
    <el-button variant="ghost" [disabled]="stepper.isFirst()" (click)="stepper.previous()">
      Back
    </el-button>
    @if (stepper.isLast()) {
      <el-button (click)="connect()">Connect account</el-button>
    } @else {
      <el-button (click)="stepper.next()">Next</el-button>
    }
  </div>
</el-dialog>`;

  protected readonly scopedTokensCode = `// Only dialogs declared inside .billing-settings.
// Service dialogs mount on <body>, so theme those on :root.
.billing-settings {
  --el-radius-md: 0.25rem;
  --el-color-outline: var(--el-color-outline-variant);
}`;

  protected readonly dialogProps: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Shows the dialog. Bind [(open)].',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Text of the h2 heading that names the dialog.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Width: 24rem, 32rem or 42rem, never wider than the viewport minus 2rem.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button in the header.',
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
      description: 'Accessible name when there is no visible title. Replaces aria-labelledby.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the dialog.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Scale and fade in and out. false shows and hides at once.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'D',
      default: '—',
      description: 'Injected as EL_DIALOG_DATA in the opened component.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Heading text.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Same widths as el-dialog.',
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
      description: 'Closes on a click outside. Off while another dialog is stacked on top.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Closes on Escape. Off while another dialog is stacked on top.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name when there is no title.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the dialog.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Same as the animated input.',
    },
  ];

  protected confirmDelete(): void {
    this.deleteResult.set('Deleted INV-2041, INV-2042, INV-2045');
    this.deleteOpen.set(false);
  }

  protected answerTerms(answer: string): void {
    this.termsResult.set(`Terms ${answer}`);
    this.termsOpen.set(false);
  }

  protected async openAssign(): Promise<void> {
    const ref = this.dialog.open<AssignTicketDialog, AssignTicketData, string>(
      AssignTicketDialog,
      {
        title: 'Assign ticket',
        size: 'sm',
        data: { ticketId: 'SUP-1042', subject: 'Card charged twice for March' },
      },
    );
    const agent = await ref.afterClosed;
    this.assignResult.set(agent ? `Assigned to ${agent}` : 'Dismissed, still unassigned');
  }

  protected wizardBack(): void {
    this.wizardStepper()?.previous();
  }

  protected wizardNext(): void {
    this.wizardStepper()?.next();
  }

  protected wizardIsFirst(): boolean {
    return this.wizardStepper()?.isFirst() ?? true;
  }

  protected wizardIsLast(): boolean {
    return this.wizardStepper()?.isLast() ?? false;
  }
}
