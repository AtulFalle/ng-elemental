import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElList, ElListItem, ElListItemDef } from '@ng-elemental/ui/list/list';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface Payment {
  id: string;
  customer: string;
  amount: string;
}

const CUSTOMERS = ['Northfield Dental', 'Harbour & Pike Legal', 'Oak Street Bakery', 'Lumen Physio'];

@Component({
  selector: 'app-list-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElBadge,
    ElButton,
    ElList,
    ElListItem,
    ElListItemDef,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './list-doc.html',
  styleUrl: './page.scss',
  styles: `
    .list-scroll {
      max-height: 16rem;
    }
  `,
})
export class ListDocPage {
  protected readonly installTab = signal('cli');

  protected readonly people = [
    { id: 1, initials: 'PN', name: 'Priya Nair', role: 'Support lead', status: 'On call' },
    { id: 2, initials: 'TO', name: 'Tomás Ortega', role: 'Onboarding', status: 'Away' },
    { id: 3, initials: 'HB', name: 'Hannah Becker', role: 'Billing', status: 'Online' },
  ];
  protected readonly invoices = [
    { id: 'INV-2039', customer: 'Harbour & Pike Legal', amount: '€4,250', locked: false },
    { id: 'INV-2040', customer: 'Oak Street Bakery', amount: '€290', locked: false },
    { id: 'INV-2042', customer: 'Being edited by Hannah', amount: '€1,500', locked: true },
  ];
  protected readonly current = signal('INV-2039');
  protected readonly apps = signal(['Slack', 'Google Calendar', 'Zapier']);
  protected readonly payments: Payment[] = Array.from({ length: 5000 }, (_, i) => ({
    id: `PAY-${10001 + i}`,
    customer: CUSTOMERS[i % CUSTOMERS.length],
    amount: `€${40 + ((i * 7919) % 3600)}`,
  }));

  protected readonly addCode = `npx @ng-elemental/cli add list`;

  protected readonly manualFilesCode = `ui/list/list.ts
ui/list/list.html
ui/list/list.scss
ui/list/list-item.ts
ui/list/list-item.html
ui/list/list-item.scss
ui/list/list-item-def.ts
ui/list/list-virtual.ts`;

  protected readonly importSnippet = `import { ElList, ElListItem } from './ui/list/list';`;

  protected readonly usageSnippet = `<el-list ariaLabel="Folders">
  <el-list-item>Inbox</el-list-item>
  <el-list-item>Sent</el-list-item>
</el-list>`;

  protected readonly heroCode = `<el-list ariaLabel="Team">
  @for (person of people; track person.id) {
    <el-list-item>
      <el-avatar elListLeading [initials]="person.initials" alt="" />
      <span elListTitle>{{ person.name }}</span>
      <span elListDescription>{{ person.role }}</span>
      <el-badge elListTrailing [content]="person.status" color="neutral" />
    </el-list-item>
  }
</el-list>`;

  protected readonly pickCode = `<el-list ariaLabel="Invoices">
  @for (invoice of invoices; track invoice.id) {
    <el-list-item
      interactive
      [selected]="current() === invoice.id"
      [disabled]="invoice.locked"
      (activated)="current.set(invoice.id)"
    >
      <span elListTitle>{{ invoice.id }}</span>
      <span elListDescription>{{ invoice.customer }}</span>
      <span elListTrailing>{{ invoice.amount }}</span>
    </el-list-item>
  }
</el-list>`;

  protected readonly actionCode = `<el-list ariaLabel="Connected apps" appearance="plain">
  @for (app of apps(); track app) {
    <el-list-item>
      <span elListTitle>{{ app }}</span>
      <el-button
        elListTrailing
        variant="ghost"
        size="sm"
        [ariaLabel]="'Disconnect ' + app"
        (click)="disconnect(app)"
      >
        Disconnect
      </el-button>
    </el-list-item>
  } @empty {
    <el-list-item>No apps connected</el-list-item>
  }
</el-list>`;

  protected readonly virtualCode = `<el-list
  virtual
  size="sm"
  style="max-height: 16rem"
  ariaLabel="Payments"
  [items]="payments"
  [itemHeight]="56"
>
  <ng-template elListItemDef let-payment>
    <el-list-item>
      <span elListTitle>{{ payment.id }}</span>
      <span elListDescription>{{ payment.customer }}</span>
      <span elListTrailing>{{ payment.amount }}</span>
    </el-list-item>
  </ng-template>
</el-list>`;

  protected readonly scopedTokensCode = `.sidebar-panel {
  --el-color-outline-variant: transparent;
  --el-radius-md: 0;
}`;

  protected readonly listProps: PropDefinition[] = [
    {
      name: 'appearance',
      type: "'outlined' | 'plain'",
      default: "'outlined'",
      description: 'plain drops the border and the background.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Padding, text size and size of the leading slot.',
    },
    {
      name: 'divided',
      type: 'boolean',
      default: 'true',
      description: 'A line between the rows.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the list for screen readers.',
    },
    {
      name: 'virtual',
      type: 'boolean',
      default: 'false',
      description: 'Draws only the rows in view. Needs items, a template and a height.',
    },
    {
      name: 'items',
      type: 'readonly object[]',
      default: '[]',
      description: 'The records, with virtual.',
    },
    {
      name: 'track',
      type: 'string',
      default: "'id'",
      description: 'Field that identifies a record, with virtual.',
    },
    {
      name: 'itemHeight',
      type: 'number',
      default: '56',
      description: 'Row height in pixels, with virtual.',
    },
    {
      name: 'overscan',
      type: 'number',
      default: '5',
      description: 'Extra rows above and below the visible ones, with virtual.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'interactive',
      type: 'boolean',
      default: 'false',
      description: 'Reacts to a click, Enter and Space.',
    },
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description: 'Highlights the row and sets aria-current.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Greys the row out and stops it from reacting.',
    },
  ];

  /** Template rows arrive as plain objects. */
  protected asPayment(row: object): Payment {
    return row as Payment;
  }

  protected disconnect(app: string): void {
    this.apps.update((apps) => apps.filter((name) => name !== app));
  }
}
