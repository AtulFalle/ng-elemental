import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElPopover,
  ElPopoverClose,
  ElPopoverPanel,
  ElPopoverTrigger,
} from '@ng-elemental/ui/popover/popover';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-popover-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCheckbox,
    ElInput,
    ElPopover,
    ElPopoverClose,
    ElPopoverPanel,
    ElPopoverTrigger,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './popover-doc.html',
  styleUrl: './page.scss',
})
export class PopoverDocPage {
  protected readonly installTab = signal('cli');

  protected readonly invoiceLink = 'https://billing.example.com/i/INV-2048';
  protected readonly copied = signal(false);

  protected readonly statusPaid = signal(false);
  protected readonly statusOverdue = signal(true);
  protected readonly statusDraft = signal(false);
  protected readonly statusCount = computed(
    () =>
      [this.statusPaid(), this.statusOverdue(), this.statusDraft()].filter(
        Boolean,
      ).length,
  );

  protected readonly renameOpen = signal(false);
  protected readonly checklistName = signal('Release 4.2');
  protected readonly draftName = signal('Release 4.2');
  protected readonly nameError = signal(false);

  protected async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.invoiceLink);
    } catch {
      // Clipboard access can be blocked; the link stays selectable in the field.
    }
    this.copied.set(true);
  }

  protected clearStatus(): void {
    this.statusPaid.set(false);
    this.statusOverdue.set(false);
    this.statusDraft.set(false);
  }

  protected saveName(): void {
    const name = this.draftName().trim();
    if (!name) {
      this.nameError.set(true);
      return;
    }
    this.nameError.set(false);
    this.checklistName.set(name);
    this.renameOpen.set(false);
  }

  protected readonly heroCode = `<el-popover (openChange)="copied.set(false)">
  <el-button elPopoverTrigger variant="secondary">Share invoice</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Share INV-2048</span>
    <span>Anyone with the link can view and pay this invoice.</span>
    <el-input
      [value]="invoiceLink"
      [readOnly]="true"
      size="sm"
      ariaLabel="Invoice link"
      inputId="share-invoice-link"
    />
    <el-button variant="primary" size="sm" (click)="copyLink()">
      {{ copied() ? 'Copied' : 'Copy link' }}
    </el-button>
    <el-button elPopoverClose variant="ghost" size="sm">Done</el-button>
  </el-popover-panel>
</el-popover>`;

  protected readonly addCode = `npx @ng-elemental/cli add popover`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the exit animation)
ui/popover/popover.ts
ui/popover/popover.html
ui/popover/popover.scss
ui/popover/popover-trigger.ts
ui/popover/popover-panel.ts
ui/popover/popover-panel.html
ui/popover/popover-panel.scss
ui/popover/popover-close.ts
ui/popover/popover-position.ts
ui/popover/popover.token.ts`;

  protected readonly importSnippet = `import {
  ElPopover,
  ElPopoverClose,
  ElPopoverPanel,
  ElPopoverTrigger,
} from './ui/popover/popover';`;

  protected readonly usageSnippet = `<el-popover ariaLabel="Invoice details">
  <button type="button" elPopoverTrigger>Details</button>
  <el-popover-panel>
    <span elPopoverTitle>INV-2048</span>
    Due 31 January. Sent to accounts@example.com.
  </el-popover-panel>
</el-popover>`;

  protected readonly filterCode = `<el-popover position="bottom" ariaLabel="Filter by status">
  <el-button elPopoverTrigger variant="outline" size="sm">
    Status ({{ statusCount() }})
  </el-button>
  <el-popover-panel>
    <span elPopoverTitle>Invoice status</span>
    <el-checkbox [(checked)]="statusPaid" inputId="filter-status-paid">Paid</el-checkbox>
    <el-checkbox [(checked)]="statusOverdue" inputId="filter-status-overdue">Overdue</el-checkbox>
    <el-checkbox [(checked)]="statusDraft" inputId="filter-status-draft">Draft</el-checkbox>
    <el-button variant="ghost" size="sm" (click)="clearStatus()">Clear</el-button>
    <el-button elPopoverClose variant="primary" size="sm">Apply</el-button>
  </el-popover-panel>
</el-popover>`;

  protected readonly renameCode = `<el-popover [(open)]="renameOpen" ariaLabel="Rename checklist">
  <el-button elPopoverTrigger variant="secondary">Rename</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Checklist name</span>
    <el-input
      [(value)]="draftName"
      [error]="nameError()"
      size="sm"
      ariaLabel="Checklist name"
      inputId="rename-checklist"
    />
    <el-button variant="primary" size="sm" (click)="saveName()">Save</el-button>
    <el-button elPopoverClose variant="ghost" size="sm">Cancel</el-button>
  </el-popover-panel>
</el-popover>

// component
saveName() {
  const name = this.draftName().trim();
  this.nameError.set(!name);
  if (name) {
    this.checklistName.set(name);
    this.renameOpen.set(false);
  }
}`;

  protected readonly positionsCode = `<el-popover position="top">
  <el-button elPopoverTrigger variant="secondary" size="sm">Top</el-button>
  <el-popover-panel>Due 31 January. Sent to accounts@example.com.</el-popover-panel>
</el-popover>
<el-popover position="bottom">…</el-popover>
<el-popover position="start">…</el-popover>
<el-popover position="end">…</el-popover>`;

  protected readonly modalCode = `<el-popover modal ariaLabel="Delete checklist">
  <el-button elPopoverTrigger variant="destructive">Delete checklist</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Delete "Release 4.2"?</span>
    <span>The 14 completed items are deleted too. This can't be undone.</span>
    <el-button elPopoverClose variant="ghost" size="sm">Cancel</el-button>
    <el-button elPopoverClose variant="destructive" size="sm">Delete</el-button>
  </el-popover-panel>
</el-popover>`;

  protected readonly hoverCode = `<el-popover trigger="hover" position="top" ariaLabel="Response time">
  <el-button elPopoverTrigger variant="ghost" size="sm">SLA: 3 h left</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Ticket #4471</span>
    First response due at 14:30. Priority high, Enterprise plan.
  </el-popover-panel>
</el-popover>`;

  protected readonly scopedTokensCode = `.invoice-toolbar {
  --el-color-surface: #f8fafc;
  --el-color-outline-variant: #cbd5e1;
  --el-radius-sm: 0.5rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Whether the panel is shown. Bind with [(open)].',
    },
    {
      name: 'position',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'bottom'",
      description:
        'Preferred side. start and end follow text direction. Flips to the opposite side when the panel does not fit.',
    },
    {
      name: 'trigger',
      type: "'click' | 'hover'",
      default: "'click'",
      description:
        'click toggles on click. hover opens on pointer enter and closes when the pointer leaves the trigger and panel.',
    },
    {
      name: 'modal',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a backdrop, focuses the panel, keeps Tab inside it and sets aria-modal="true".',
    },
    {
      name: 'arrow',
      type: 'boolean',
      default: 'true',
      description: 'Draws an arrow pointing at the trigger.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description:
        'The trigger no longer opens the panel and gets aria-disabled="true".',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'aria-label of the panel. The dialog has no other name.',
    },
  ];
}
