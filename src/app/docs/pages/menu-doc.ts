import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElMenu,
  ElMenuItem,
  ElMenuLabel,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

type InvoiceSort = 'due-date' | 'amount' | 'customer';

@Component({
  selector: 'app-menu-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElMenu,
    ElMenuItem,
    ElMenuLabel,
    ElMenuPanel,
    ElMenuSeparator,
    ElMenuTrigger,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './menu-doc.html',
  styleUrl: './page.scss',
})
export class MenuDocPage {
  protected readonly installTab = signal('cli');

  protected readonly lastAction = signal('none');
  protected readonly showPaid = signal(true);
  protected readonly showDrafts = signal(false);
  protected readonly sortBy = signal<InvoiceSort>('due-date');

  protected readonly sortOptions: readonly {
    value: InvoiceSort;
    label: string;
  }[] = [
    { value: 'due-date', label: 'Due date' },
    { value: 'amount', label: 'Amount' },
    { value: 'customer', label: 'Customer' },
  ];

  protected readonly heroCode = `<el-menu ariaLabel="Invoice INV-2041">
  <el-button elMenuTrigger variant="secondary" iconEnd="chevron-down">
    Invoice actions
  </el-button>
  <el-menu-panel>
    <el-menu-item icon="file-arrow-down" (selected)="downloadPdf()">Download PDF</el-menu-item>
    <el-menu-item icon="copy" (selected)="duplicate()">Duplicate</el-menu-item>
    <el-menu-item icon="envelope" (selected)="sendReminder()">Send reminder</el-menu-item>
    <el-menu-separator />
    <el-menu-item variant="danger" icon="ban" (selected)="voidInvoice()">
      Void invoice
    </el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly addCode = `npx @ng-elemental/cli add menu`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the exit animation)
ui/menu/menu.ts
ui/menu/menu.html
ui/menu/menu.scss
ui/menu/menu-trigger.ts
ui/menu/menu-panel.ts
ui/menu/menu-panel.html
ui/menu/menu-panel.scss
ui/menu/menu-item.ts
ui/menu/menu-item.html
ui/menu/menu-item.scss
ui/menu/menu-separator.ts
ui/menu/menu-label.ts
ui/menu/menu-position.ts
ui/menu/menu.token.ts`;

  protected readonly importSnippet = `import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
} from './ui/menu/menu';`;

  protected readonly usageSnippet = `<el-menu ariaLabel="Invoice actions">
  <button elMenuTrigger type="button">Actions</button>
  <el-menu-panel>
    <el-menu-item (selected)="downloadPdf()">Download PDF</el-menu-item>
    <el-menu-item (selected)="duplicate()">Duplicate</el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly submenuCode = `<el-menu ariaLabel="Ticket #4127">
  <el-button elMenuTrigger variant="secondary" iconEnd="chevron-down">
    Ticket actions
  </el-button>
  <el-menu-panel>
    <el-menu-item icon="user">Assign to me</el-menu-item>
    <el-menu ariaLabel="Queues">
      <el-menu-item elMenuTrigger icon="inbox">Move to queue</el-menu-item>
      <el-menu-panel>
        <el-menu-item>Billing</el-menu-item>
        <el-menu-item>Technical support</el-menu-item>
        <el-menu-item>Sales</el-menu-item>
      </el-menu-panel>
    </el-menu>
    <el-menu-item icon="code-merge">Merge into another ticket</el-menu-item>
    <el-menu-separator />
    <el-menu-item variant="danger" icon="trash">Mark as spam</el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly checkableCode = `<el-menu-panel>
  <el-menu-label>Show</el-menu-label>
  <el-menu-item type="checkbox" [checked]="showPaid()" (selected)="showPaid.set(!showPaid())">
    Paid invoices
  </el-menu-item>
  <el-menu-item type="checkbox" [checked]="showDrafts()" (selected)="showDrafts.set(!showDrafts())">
    Drafts
  </el-menu-item>
  <el-menu-separator />
  <el-menu-label>Sort by</el-menu-label>
  @for (option of sortOptions; track option.value) {
    <el-menu-item
      type="radio"
      [checked]="sortBy() === option.value"
      (selected)="sortBy.set(option.value)"
    >
      {{ option.label }}
    </el-menu-item>
  }
</el-menu-panel>`;

  protected readonly disabledCode = `<el-menu ariaLabel="Account">
  <el-button elMenuTrigger variant="ghost" iconStart="circle-user">Dana Kim</el-button>
  <el-menu-panel>
    <el-menu-item icon="user">Profile</el-menu-item>
    <el-menu-item icon="credit-card">Billing</el-menu-item>
    <el-menu-item icon="users">Team members</el-menu-item>
    <el-menu-item icon="right-left" [disabled]="true">
      Transfer ownership (owner only)
    </el-menu-item>
    <el-menu-separator />
    <el-menu-item icon="right-from-bracket">Sign out</el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly contextCode = `<el-menu trigger="contextmenu" ariaLabel="Checklist step">
  <div elMenuTrigger class="checklist-step">
    Run database migrations (right-click for actions)
  </div>
  <el-menu-panel>
    <el-menu-item icon="check" shortcut="Ctrl+Enter">Mark as done</el-menu-item>
    <el-menu-item icon="user-plus">Assign</el-menu-item>
    <el-menu-item icon="link" shortcut="Ctrl+L">Copy link</el-menu-item>
    <el-menu-separator />
    <el-menu-item variant="danger" icon="trash">Remove step</el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly scopedTokensCode = `.invoice-table {
  --el-color-hover: var(--el-color-surface-container-high);
  --el-shadow-3: var(--el-shadow-1);
}`;

  protected readonly menuProps: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description:
        'Whether the panel is shown. Bind with [(open)]. Setting it to true shows the panel without moving focus. Inside el-menubar the menubar owns this state.',
    },
    {
      name: 'trigger',
      type: "'click' | 'contextmenu'",
      default: "'click'",
      description:
        "'click' toggles from the trigger. 'contextmenu' opens on right-click at the pointer.",
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description:
        'Blocks opening and disables every item. The trigger gets aria-disabled but stays focusable.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'aria-label of the role="menu" panel.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'type',
      type: "'item' | 'checkbox' | 'radio'",
      default: "'item'",
      description:
        'Sets the role to menuitem, menuitemcheckbox or menuitemradio. Checkbox and radio items keep the menu open.',
    },
    {
      name: 'checked',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the check mark and sets aria-checked on checkbox and radio items. Update it from (selected).',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: "''",
      description:
        'Icon object or name at the start. Ignored on checkbox and radio items, which show the check mark there.',
    },
    {
      name: 'shortcut',
      type: 'string',
      default: "''",
      description:
        'Shortcut hint drawn at the end of the row. Does not register a key.',
    },
    {
      name: 'variant',
      type: "'default' | 'danger'",
      default: "'default'",
      description:
        "'danger' draws the item in the error colour, for destructive actions.",
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description:
        'Sets aria-disabled, removes the item from arrow-key and typeahead navigation, and blocks (selected).',
    },
  ];
}
