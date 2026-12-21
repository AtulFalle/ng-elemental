import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-shiny-text-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElShinyText,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './shiny-text-doc.html',
  styleUrl: './page.scss',
})
export class ShinyTextDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add shiny-text`;

  protected readonly manualFilesCode = `ui/motion/*.ts               (the motion base)
ui/shiny-text/shiny-text.ts
ui/shiny-text/shiny-text.scss`;

  protected readonly importSnippet = `import { ElShinyText } from './ui/shiny-text/shiny-text';`;

  protected readonly usageSnippet = `<el-shiny-text>New in 1.3</el-shiny-text>`;

  protected readonly heroCode = `<a href="/changelog" class="announcement">
  <el-shiny-text>New in 1.3: Motion components</el-shiny-text>
  <span aria-hidden="true">→</span>
</a>`;

  protected readonly loadingCode = `<p class="assistant-status">
  <el-shiny-text [speed]="2">Generating summary…</el-shiny-text>
</p>`;

  protected readonly gradientCode = `<h2>
  <el-shiny-text variant="gradient" [speed]="6">Theme anything</el-shiny-text>
</h2>

<el-shiny-text variant="gradient" [colors]="['success', 'info']">
  All 24 checks passed
</el-shiny-text>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'variant',
      type: "'shine' | 'gradient'",
      default: "'shine'",
      description:
        'shine sweeps a full-contrast band across muted text; gradient animates a fill made from colours.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '3',
      description: 'Seconds per cycle.',
    },
    {
      name: 'colors',
      type: 'readonly string[]',
      default: "['info', 'success', 'warning']",
      description:
        'Colour roles for gradient, each mapped to --el-color-<role>. Needs at least two; unknown names are skipped.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Shows the static colours without animation.',
    },
  ];

  protected readonly tokens = [
    [
      '--el-shiny-text-base',
      'var(--el-color-on-surface-variant)',
      'Text colour under the shine band.',
    ],
    [
      '--el-shiny-text-highlight',
      'var(--el-color-on-surface)',
      'Colour of the band.',
    ],
  ];
}
