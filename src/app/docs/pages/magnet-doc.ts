import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElMagnet } from '@ng-elemental/ui/magnet/magnet';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-magnet-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElMagnet,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './magnet-doc.html',
  styleUrl: './page.scss',
})
export class MagnetDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add magnet`;

  protected readonly manualFilesCode = `ui/motion/*.ts            (the motion base)
ui/magnet/magnet.ts`;

  protected readonly importSnippet = `import { ElMagnet } from './ui/magnet/magnet';`;

  protected readonly usageSnippet = `<el-button elMagnet>Start free trial</el-button>`;

  protected readonly heroCode = `<el-button elMagnet size="lg">Start free trial</el-button>
<el-button elMagnet size="lg" variant="outline">Book a demo</el-button>`;

  protected readonly strengthCode = `<el-button elMagnet [magnetStrength]="0.1" variant="outline">0.1</el-button>
<el-button elMagnet variant="outline">0.25 (default)</el-button>
<el-button elMagnet [magnetStrength]="0.5" [magnetRadius]="100" variant="outline">0.5, 100px</el-button>`;

  protected readonly toolbarCode = `<div role="toolbar" aria-label="Formatting">
  <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="24" variant="icon" iconStart="bold" ariaLabel="Bold" />
  <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="24" variant="icon" iconStart="italic" ariaLabel="Italic" />
  <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="24" variant="icon" iconStart="underline" ariaLabel="Underline" />
  <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="24" variant="icon" iconStart="link" ariaLabel="Insert link" />
</div>`;

  protected readonly linkCode = `<a elMagnet class="pill-link" href="#pricing">See pricing</a>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'magnetStrength',
      type: 'number',
      default: '0.25',
      description:
        'Share of the distance between the pointer and the centre of the host that the host moves, from 0 to 1.',
    },
    {
      name: 'magnetRadius',
      type: 'number',
      default: '60',
      description:
        'How far outside its box the pointer still pulls the host, in px. Further away it springs back.',
    },
    {
      name: 'magnetDisabled',
      type: 'boolean',
      default: 'false',
      description:
        'Stop following the pointer and return to rest, for example while a button is loading.',
    },
  ];
}
