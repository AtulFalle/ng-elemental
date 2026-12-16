import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-badge-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElBadge,
    ElButton,
    ElIcon,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './badge-doc.html',
  styleUrl: './page.scss',
})
export class BadgeDocPage {
  protected readonly installTab = signal('cli');

  protected readonly unread = signal(8);

  protected toggleRead(): void {
    this.unread.update((count) => (count ? 0 : 8));
  }

  protected readonly heroCode = `<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-button variant="outline">
  Open tickets
  <el-badge [count]="12" />
</el-button>`;

  protected readonly addCode = `npx @ng-elemental/cli add badge`;

  protected readonly manualFilesCode = `ui/badge/badge.ts
ui/badge/badge.html
ui/badge/badge.scss`;

  protected readonly importSnippet = `import { ElBadge } from './ui/badge/badge';`;

  protected readonly usageSnippet = `<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>`;

  protected readonly overlayCode = `<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-badge [count]="24">
  <el-button variant="icon" iconStart="inbox" ariaLabel="Support inbox, 24 unread" />
</el-badge>
<el-badge [count]="3">
  <el-avatar initials="PS" alt="Priya Shah, 3 new messages" />
</el-badge>`;

  protected readonly pillCode = `<el-button variant="outline">
  Filters
  <el-badge [count]="3" />
</el-button>
<span>Assigned to me <el-badge [count]="7" /></span>
<span>Waiting on customer <el-badge [count]="15" /></span>`;

  protected readonly contentCode = `<el-badge content="New">
  <el-button variant="icon" iconStart="chart-line" ariaLabel="Reports, new" />
</el-badge>
<span>Assignees <el-badge content="12 more" /></span>
<span>Release checklist <el-badge content="Due Friday" color="neutral" /></span>`;

  protected readonly overflowCode = `<el-badge [count]="unread()">
  <el-button
    variant="icon"
    iconStart="envelope"
    [ariaLabel]="'Inbox, ' + unread() + ' unread'"
  />
</el-badge>
<el-button variant="ghost" size="sm" (click)="toggleRead()">
  {{ unread() ? 'Mark all as read' : 'Restore unread' }}
</el-button>
<span>Open tickets <el-badge [count]="1240" [max]="999" /></span>
<span>Failed payments <el-badge [count]="0" showZero color="neutral" /></span>

// component
unread = signal(8);

toggleRead() {
  this.unread.update((count) => (count ? 0 : 8));
}`;

  protected readonly dotCode = `<el-badge dot ariaLabel="Unread replies">
  <el-icon name="comments" />
</el-badge>
<el-badge dot [count]="unread()" ariaLabel="Unread email">
  <el-icon name="envelope" />
</el-badge>
<el-badge dot ariaLabel="New activity">
  <el-avatar initials="MO" alt="Marco Oliveira" />
</el-badge>`;

  protected readonly colorsCode = `<span>Failed checks <el-badge [count]="2" color="error" /></span>
<span>Warnings <el-badge [count]="3" color="warning" /></span>
<span>Passed <el-badge [count]="41" color="success" /></span>
<span>Notes <el-badge [count]="1" color="info" /></span>
<span>Assigned to me <el-badge [count]="5" color="primary" /></span>
<span>Skipped <el-badge [count]="4" color="neutral" /></span>`;

  protected readonly sizeCode = `<el-badge [count]="8" size="sm">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-button variant="outline" size="sm">
  Filters
  <el-badge [count]="3" size="sm" />
</el-button>
<el-button variant="outline">
  Filters
  <el-badge [count]="3" />
</el-button>`;

  protected readonly placementCode = `<el-badge [count]="3" placement="top-end">
  <el-avatar initials="PS" alt="Priya Shah, 3 new messages" />
</el-badge>
<el-badge [count]="1" placement="top-start">
  <el-avatar initials="MO" alt="Marco Oliveira, 1 new message" />
</el-badge>
<el-badge [count]="5" placement="bottom-end">
  <el-avatar initials="AK" alt="Aiko Kato, 5 new messages" />
</el-badge>
<el-badge [count]="2" placement="bottom-start">
  <el-avatar initials="JB" alt="Jonas Berg, 2 new messages" />
</el-badge>`;

  protected readonly scopedTokensCode = `.support-inbox {
  --el-color-error: #b91c1c;
  --el-color-on-error: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'count',
      type: 'number | null',
      default: 'null',
      description:
        'Number to show. null shows nothing. 0 is hidden unless showZero. Above max it shows {max}+.',
    },
    {
      name: 'max',
      type: 'number',
      default: '99',
      description:
        'Highest count shown as a number. Higher counts show as {max}+.',
    },
    {
      name: 'content',
      type: 'string',
      default: "''",
      description:
        'Text to show instead of count. Used when it is not empty after trimming.',
    },
    {
      name: 'dot',
      type: 'boolean',
      default: 'false',
      description:
        'A small circle with no text. Hidden when count is 0 or less, unless showZero. Needs ariaLabel to be announced.',
    },
    {
      name: 'showZero',
      type: 'boolean',
      default: 'false',
      description: 'Shows the indicator when count is 0.',
    },
    {
      name: 'variant',
      type: "'auto' | 'overlay' | 'pill'",
      default: "'auto'",
      description:
        'auto overlays the indicator when an element is projected and renders a pill otherwise. pill keeps projected content in the text flow.',
    },
    {
      name: 'color',
      type: "'error' | 'primary' | 'success' | 'warning' | 'info' | 'neutral' | ''",
      default: "''",
      description:
        'Fill colour. Empty uses error for the overlay and primary for the pill.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: 'Indicator size, for both layouts.',
    },
    {
      name: 'placement',
      type: "'top-end' | 'top-start' | 'bottom-end' | 'bottom-start'",
      default: "'top-end'",
      description:
        'Overlay corner, in logical directions. The pill ignores it.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Sets role="img" and aria-label on the indicator, replacing the visible text for screen readers.',
    },
  ];
}
