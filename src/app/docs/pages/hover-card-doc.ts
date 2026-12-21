import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElHoverCard } from '@ng-elemental/ui/hover-card/hover-card';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-hover-card-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElHoverCard,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './hover-card-doc.html',
  styleUrl: './page.scss',
})
export class HoverCardDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add popover hover-card`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the exit animation)
ui/hover-card/hover-card.ts
ui/hover-card/hover-card-panel.ts
ui/hover-card/hover-card-panel.scss
ui/popover/popover-position.ts   (placement and flip logic)`;

  protected readonly importSnippet = `import { ElHoverCard } from './ui/hover-card/hover-card';`;

  protected readonly usageSnippet = `<a href="/u/priya" [elHoverCard]="profile">@priya</a>
<ng-template #profile>…</ng-template>`;

  protected readonly heroCode = `<p>
  Reviewed by <a href="/u/priya" [elHoverCard]="profile">@priya</a> on 12 Dec.
</p>

<ng-template #profile>
  <div class="profile-card">
    <el-avatar initials="PS" />
    <div>
      <strong>Priya Shah</strong>
      <div class="muted">@priya · Platform team</div>
      <p>Maintains the deploy pipeline and the design tokens. Based in Leeds.</p>
    </div>
  </div>
</ng-template>`;

  protected readonly linkCode = `<a href="https://github.com/AtulFalle/ng-elemental/pull/205"
   [elHoverCard]="pr"
   elHoverCardPlacement="top">#205</a>

<ng-template #pr>
  <strong>feat(textarea): add ElTextarea</strong>
  <p>Merged on 14 Dec · 16 files changed · +1,022 −1</p>
</ng-template>`;

  protected readonly timingCode = `<!-- Open sooner, close later -->
<a href="/u/tom" [elHoverCard]="card" elHoverCardOpenDelay="200" elHoverCardCloseDelay="600">@tom</a>

<!-- Control it from code -->
<a href="/u/tom" [elHoverCard]="card" [(elHoverCardOpen)]="previewOpen">@tom</a>`;

  protected readonly scopedTokensCode = `.comments {
  --el-color-surface: #ffffff; /* card background */
  --el-color-outline-variant: #e4e4e7; /* card border */
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'elHoverCard',
      type: 'TemplateRef | null',
      default: 'required',
      description: 'Template rendered inside the card. null disables it.',
    },
    {
      name: 'elHoverCardPlacement',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'bottom'",
      description:
        'Preferred side. Flips to the opposite side when there is no room; start/end follow RTL.',
    },
    {
      name: 'elHoverCardOpenDelay',
      type: 'number',
      default: '500',
      description:
        'Ms the pointer must rest on the trigger before opening, so a cursor passing over does not open it.',
    },
    {
      name: 'elHoverCardCloseDelay',
      type: 'number',
      default: '300',
      description:
        'Ms after the pointer leaves both trigger and card before closing. Lets the pointer travel to the card.',
    },
    {
      name: 'elHoverCardDisabled',
      type: 'boolean',
      default: 'false',
      description: 'Never opens.',
    },
    {
      name: 'elHoverCardOpen',
      type: 'boolean',
      default: 'false',
      description: 'Two-way open state, [(elHoverCardOpen)].',
    },
  ];
}
