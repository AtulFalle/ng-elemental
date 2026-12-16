import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAspectRatio } from '@ng-elemental/ui/aspect-ratio/aspect-ratio';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElStack } from '@ng-elemental/ui/stack/stack';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-card-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAspectRatio,
    ElAvatar,
    ElButton,
    ElCard,
    ElGrid,
    ElIcon,
    ElSlideToggle,
    ElStack,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './card-doc.html',
  styleUrl: './page.scss',
})
export class CardDocPage {
  protected readonly installTab = signal('cli');
  protected readonly paidEmails = signal(true);
  protected readonly overdueSummary = signal(false);

  protected readonly heroCode = `<el-card>
  <div elCardHeader>
    <div elCardTitle>Invoice INV-2041</div>
    <div elCardDescription>Northwind Traders · due 15 January</div>
  </div>
  <div elCardContent>$4,280.00 for 3 line items. Sent 2 December, not yet viewed.</div>
  <div elCardFooter>
    <el-button size="sm" variant="secondary" iconStart="download">Download PDF</el-button>
    <el-button size="sm">Send reminder</el-button>
  </div>
</el-card>`;

  protected readonly addCode = `npx @ng-elemental/cli add card`;

  protected readonly manualFilesCode = `ui/card/card.ts
ui/card/card.html
ui/card/card.scss`;

  protected readonly importSnippet = `import { ElCard } from './ui/card/card';`;

  protected readonly usageSnippet = `<el-card>
  <div elCardHeader>Release 4.2 checklist</div>
  <div elCardContent>6 of 9 steps done.</div>
</el-card>`;

  protected readonly appearanceCode = `<el-grid minItemWidth="14rem" gap="4">
  <el-card appearance="outlined">
    <div elCardHeader>
      <div elCardTitle>Release 4.2 checklist</div>
      <div elCardDescription>Outlined</div>
    </div>
    <div elCardContent>6 of 9 steps done. Changelog review is next.</div>
  </el-card>
  <el-card appearance="elevated">
    <div elCardHeader>
      <div elCardTitle>Release 4.3 checklist</div>
      <div elCardDescription>Elevated</div>
    </div>
    <div elCardContent>2 of 9 steps done. Feature freeze on 8 January.</div>
  </el-card>
</el-grid>`;

  protected readonly mediaCode = `<el-card>
  <el-aspect-ratio elCardMedia ratio="16/9">
    <img
      style="width: 100%; height: 100%; object-fit: cover"
      src="/images/offsite.jpg"
      alt=""
    />
  </el-aspect-ratio>
  <div elCardHeader>
    <div elCardTitle>Team offsite, Lake District</div>
    <div elCardDescription>14–16 May · 22 attending</div>
  </div>
  <div elCardContent>Travel requests close on 30 April.</div>
  <div elCardFooter>
    <el-button size="sm" variant="secondary">Agenda</el-button>
    <el-button size="sm">Request travel</el-button>
  </div>
</el-card>`;

  protected readonly gridCode = `<el-grid minItemWidth="12rem" gap="4">
  <el-card>
    <div elCardHeader>
      <div elCardTitle>Outstanding</div>
      <div elCardDescription>14 invoices</div>
    </div>
    <div elCardContent>
      <div class="el-text-h3">$38,410</div>
    </div>
  </el-card>
  <el-card>
    <div elCardHeader>
      <div elCardTitle>Overdue</div>
      <div elCardDescription>3 invoices, oldest 41 days</div>
    </div>
    <div elCardContent>
      <div class="el-text-h3">$9,120</div>
    </div>
  </el-card>
  <el-card>
    <div elCardHeader>
      <div elCardTitle>Paid in December</div>
      <div elCardDescription>22 invoices</div>
    </div>
    <div elCardContent>
      <div class="el-text-h3">$51,900</div>
    </div>
  </el-card>
</el-grid>`;

  protected readonly personCode = `<el-card>
  <div elCardHeader>
    <el-stack direction="row" gap="3" align="center">
      <el-avatar initials="PN" alt="" />
      <el-stack gap="1" style="min-width: 0">
        <div elCardTitle>Priya Natarajan</div>
        <div elCardDescription>Support lead · on call this week</div>
      </el-stack>
    </el-stack>
  </div>
  <div elCardContent>Handles escalated tickets for the EU region until 21 December.</div>
  <div elCardFooter>
    <el-button size="sm" variant="secondary">Message</el-button>
    <el-button size="sm">Assign ticket</el-button>
  </div>
</el-card>`;

  protected readonly settingsCode = `<el-card>
  <div elCardHeader>
    <div elCardTitle>Invoice emails</div>
    <div elCardDescription>Sent to billing@northwind.example</div>
  </div>
  <div elCardContent>
    <el-stack gap="4">
      <el-slide-toggle [(checked)]="paidEmails" inputId="paid-emails">
        Email me when an invoice is paid
      </el-slide-toggle>
      <el-slide-toggle [(checked)]="overdueSummary" inputId="overdue-summary">
        Weekly summary of overdue invoices
      </el-slide-toggle>
    </el-stack>
  </div>
  <div elCardFooter>
    <el-button size="sm" variant="secondary">Cancel</el-button>
    <el-button size="sm">Save</el-button>
  </div>
</el-card>`;

  protected readonly compactCode = `<el-card size="compact">
  <el-icon elCardMedia name="file-lines" />
  <div elCardHeader>INV-2041.pdf</div>
  <div elCardContent>184 KB</div>
  <div elCardFooter>
    <el-button
      variant="ghost"
      size="sm"
      iconStart="xmark"
      ariaLabel="Remove INV-2041.pdf"
    />
  </div>
</el-card>
<el-card size="compact">
  <el-icon elCardMedia name="file-lines" />
  <div elCardHeader>northwind-traders-statement-q4-2026-signed.pdf</div>
  <div elCardContent>2.4 MB</div>
  <div elCardFooter>
    <el-button size="sm" variant="ghost">Replace</el-button>
    <el-button
      variant="ghost"
      size="sm"
      iconStart="xmark"
      ariaLabel="Remove northwind-traders-statement-q4-2026-signed.pdf"
    />
  </div>
</el-card>`;

  protected readonly scopedTokensCode = `.billing-overview {
  --el-color-outline: var(--el-color-outline-variant);
  --el-radius-md: 0.75rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'appearance',
      type: "'outlined' | 'elevated'",
      default: "'outlined'",
      description:
        'outlined draws a border in --el-color-outline. elevated uses --el-shadow-1 and a transparent border.',
    },
    {
      name: 'size',
      type: "'default' | 'compact'",
      default: "'default'",
      description:
        'default stacks media, body and footer. compact puts them in one row with single-line, truncated text.',
    },
  ];

  protected readonly slots: PropDefinition[] = [
    {
      name: 'elCardMedia',
      type: 'attribute',
      default: '—',
      description:
        'Full-width image above the body. In compact, a 2rem leading icon or thumbnail.',
    },
    {
      name: 'elCardHeader',
      type: 'attribute',
      default: '—',
      description:
        'Title area. Plain text gets title styling. A header with elCardTitle, el-avatar or el-stack inherits instead.',
    },
    {
      name: 'elCardTitle',
      type: 'attribute',
      default: '—',
      description:
        'Inside the header: semibold title text in --el-color-on-surface.',
    },
    {
      name: 'elCardDescription',
      type: 'attribute',
      default: '—',
      description:
        'Inside the header: muted text in --el-color-on-surface-variant under the title.',
    },
    {
      name: 'elCardContent',
      type: 'attribute',
      default: '—',
      description: 'Body text and controls, at 0.875rem.',
    },
    {
      name: 'elCardFooter',
      type: 'attribute',
      default: '—',
      description:
        'Actions, aligned to the end. Pinned to the bottom when the card is taller than its content.',
    },
  ];
}
