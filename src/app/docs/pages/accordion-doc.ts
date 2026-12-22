import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAccordionSubtitle,
  ElAccordionTitle,
  type ElAccordionValue,
} from '@ng-elemental/ui/accordion/accordion';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-accordion-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAccordion,
    ElAccordionContent,
    ElAccordionItem,
    ElAccordionSubtitle,
    ElAccordionTitle,
    ElBadge,
    ElButton,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSlideToggle,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './accordion-doc.html',
  styleUrl: './page.scss',
})
export class AccordionDocPage {
  protected readonly installTab = signal('cli');

  protected readonly open = signal<ElAccordionValue>('invoice');
  protected readonly openSections = signal<ElAccordionValue>(['billing']);
  protected readonly plan = signal('Team');
  protected readonly alerts = signal(true);
  protected readonly reminded = signal('No reminder sent');

  protected readonly addCode = `npx @ng-elemental/cli add accordion`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/accordion/accordion.ts
ui/accordion/accordion.html
ui/accordion/accordion.scss
ui/accordion/accordion-item.ts
ui/accordion/accordion-item.html
ui/accordion/accordion-item.scss
ui/accordion/accordion-content.ts
ui/accordion/accordion-title.ts
ui/accordion/accordion-subtitle.ts
ui/accordion/accordion.token.ts`;

  protected readonly importSnippet = `import { ElAccordion, ElAccordionContent, ElAccordionItem } from './ui/accordion/accordion';`;

  protected readonly usageSnippet = `<el-accordion [(value)]="open" ariaLabel="Questions">
  <el-accordion-item value="cancel" title="Can I cancel at any time?">
    <ng-template elAccordionContent>Yes. …</ng-template>
  </el-accordion-item>
</el-accordion>`;

  protected readonly heroCode = `<el-accordion [(value)]="open" ariaLabel="Questions about billing" headingLevel="2">
  <el-accordion-item value="invoice" title="When do I get my invoice?">
    <ng-template elAccordionContent>On the first working day of the month, by email.</ng-template>
  </el-accordion-item>
  <el-accordion-item value="cancel" title="Can I cancel at any time?">
    <ng-template elAccordionContent>Yes. The plan runs until the end of the month you paid for.</ng-template>
  </el-accordion-item>
  <el-accordion-item value="seats" title="What happens when I add a seat?">
    <ng-template elAccordionContent>You pay for the days that are left in the month.</ng-template>
  </el-accordion-item>
</el-accordion>`;

  protected readonly multipleCode = `<el-accordion variant="multiple" [(value)]="openSections" ariaLabel="Workspace settings">
  <el-accordion-item value="billing" title="Billing" [subtitle]="plan()">
    <ng-template elAccordionContent>
      <el-segmented-button size="sm" [(value)]="plan" ariaLabel="Plan">
        <el-segmented-button-item value="Starter">Starter</el-segmented-button-item>
        <el-segmented-button-item value="Team">Team</el-segmented-button-item>
      </el-segmented-button>
    </ng-template>
  </el-accordion-item>
  <el-accordion-item value="alerts" title="Notifications" [subtitle]="alerts() ? 'On' : 'Off'">
    <ng-template elAccordionContent>
      <el-slide-toggle [(checked)]="alerts">Email me about overdue invoices</el-slide-toggle>
    </ng-template>
  </el-accordion-item>
  <el-accordion-item value="sso" title="Single sign-on" subtitle="On the Business plan" disabled />
</el-accordion>

// component
openSections = signal<ElAccordionValue>(['billing']);`;

  protected readonly actionCode = `<el-accordion-item value="1284">
  <ng-template elAccordionTitle>
    Order 1284 <el-badge content="Late" color="error" />
  </ng-template>
  <ng-template elAccordionSubtitle>Oak Street Bakery, due on 12 December</ng-template>
  <el-button elAccordionActions size="sm" variant="ghost" (click)="remind()">Remind</el-button>
  <ng-template elAccordionContent>2 boxes of paper cups, 1 label printer.</ng-template>
</el-accordion-item>`;

  protected readonly scopedTokensCode = `.faq {
  --el-radius-md: 0;
  --el-color-surface: transparent;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string | string[]',
      default: "''",
      description: 'The open item, or items with multiple. Bind [(value)].',
    },
    {
      name: 'variant',
      type: "'single' | 'multiple'",
      default: "'single'",
      description: 'Whether opening an item closes the others.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every item.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the group for screen readers.',
    },
    {
      name: 'headingLevel',
      type: '2 | 3 | 4 | 5 | 6',
      default: '3',
      description:
        'Heading level of the item titles. Use 2 when the accordion sits right under the page title, so the page outline has no gap.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Identifies the item in value of the accordion.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Text of the heading.',
    },
    {
      name: 'subtitle',
      type: 'string',
      default: "''",
      description: 'Second line in the heading.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this item.',
    },
  ];
}
