import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTimeline } from '@ng-elemental/ui/timeline/timeline';
import { ElTimelineItem, ElTimelineMarker } from '@ng-elemental/ui/timeline/timeline-item';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-timeline-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElTabs,
    ElTab,
    ElTabContent,
    ElTimeline,
    ElTimelineItem,
    ElTimelineMarker,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './timeline-doc.html',
  styleUrl: './page.scss',
})
export class TimelineDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon timeline`;

  protected readonly manualFilesCode = `ui/timeline/timeline.ts
ui/timeline/timeline.scss
ui/timeline/timeline-item.ts
ui/timeline/timeline-item.html
ui/timeline/timeline-item.scss`;

  protected readonly importSnippet = `import { ElTimeline } from './ui/timeline/timeline';
import { ElTimelineItem } from './ui/timeline/timeline-item';`;

  protected readonly usageSnippet = `<el-timeline ariaLabel="Order history">
  <el-timeline-item title="Order placed" time="12 Dec, 14:05" datetime="2026-12-12T14:05" />
</el-timeline>`;

  protected readonly heroCode = `<el-timeline ariaLabel="Order #10482 history">
  <el-timeline-item title="Order placed" time="12 Dec, 14:05" datetime="2026-12-12T14:05">
    Paid with Visa ending 4242.
  </el-timeline-item>
  <el-timeline-item title="Packed" time="13 Dec, 09:40" datetime="2026-12-13T09:40">
    2 items from the Leeds warehouse.
  </el-timeline-item>
  <el-timeline-item title="Shipped" time="13 Dec, 16:22" datetime="2026-12-13T16:22">
    Royal Mail Tracked 48.
  </el-timeline-item>
</el-timeline>`;

  protected readonly iconsCode = `<el-timeline ariaLabel="Deployment log">
  <el-timeline-item icon="code-branch" title="Build started" time="09:12">
    Commit a41c9e2 on main.
  </el-timeline-item>
  <el-timeline-item icon="check" tone="success" title="Tests passed" time="09:15">
    412 tests in 2m 48s.
  </el-timeline-item>
  <el-timeline-item icon="triangle-exclamation" tone="warning" title="Bundle over budget" time="09:16">
    Initial bundle is 812 kB against a 500 kB budget.
  </el-timeline-item>
  <el-timeline-item icon="xmark" tone="error" title="Deploy failed" time="09:18">
    Health check on /api/status timed out after 30 s.
  </el-timeline-item>
  <el-timeline-item icon="rotate-left" tone="primary" title="Rolled back to v1.1.0" time="09:19" />
</el-timeline>`;

  protected readonly avatarCode = `<el-timeline ariaLabel="Ticket activity">
  <el-timeline-item title="Priya Shah opened the ticket" time="2 h ago">
    <el-avatar elTimelineMarker initials="PS" size="sm" />
    Checkout fails on Safari 17 with a blank payment form.
  </el-timeline-item>
  <el-timeline-item title="Tom Weber changed priority to High" time="1 h ago">
    <el-avatar elTimelineMarker initials="TW" size="sm" />
  </el-timeline-item>
  <el-timeline-item title="Status set to Resolved" time="12 min ago" icon="check" tone="success" />
</el-timeline>`;

  protected readonly loopCode = `<el-timeline ariaLabel="Audit log">
  @for (event of events(); track event.id) {
    <el-timeline-item
      [title]="event.summary"
      [time]="event.at | date: 'd MMM, HH:mm'"
      [datetime]="event.at"
    />
  }
</el-timeline>`;

  protected readonly scopedTokensCode = `.audit-log {
  --el-color-outline-variant: #d4d4d8; /* connecting line */
  --el-color-on-surface-variant: #52525b; /* time and description */
}`;

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Event name, e.g. "Order shipped". Put the status here.',
    },
    {
      name: 'time',
      type: 'string',
      default: "''",
      description:
        'Display time, e.g. "Today, 09:12". Rendered inside a <time> element.',
    },
    {
      name: 'datetime',
      type: 'string',
      default: "''",
      description: 'ISO 8601 value for the datetime attribute of <time>.',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: "''",
      description:
        'Icon object or name, in a larger marker. Without it the marker is a dot.',
    },
    {
      name: 'tone',
      type: "'neutral' | 'primary' | 'success' | 'warning' | 'error'",
      default: "'neutral'",
      description: 'Marker colour. Decorative; screen readers do not hear it.',
    },
  ];

  protected readonly timelineProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Accessible name of the list, e.g. "Order #10482 history".',
    },
  ];
}
