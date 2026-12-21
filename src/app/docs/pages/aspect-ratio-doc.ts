import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAspectRatio } from '@ng-elemental/ui/aspect-ratio/aspect-ratio';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElSkeleton } from '@ng-elemental/ui/skeleton/skeleton';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** A drawn stand-in for a photo, so the page needs no image files. */
function photo(sky: string, ground: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="${sky}"/><circle cx="560" cy="150" r="60" fill="#fde68a"/><path d="M0 500 L220 240 L380 400 L560 260 L800 500 Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-aspect-ratio-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAspectRatio,
    ElButton,
    ElGrid,
    ElSkeleton,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './aspect-ratio-doc.html',
  styleUrl: './page.scss',
  styles: `
    .fill {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    el-aspect-ratio {
      border-radius: var(--el-radius-sm);
    }
  `,
})
export class AspectRatioDocPage {
  protected readonly installTab = signal('cli');

  protected readonly hills = photo('#93c5fd', '#166534');
  protected readonly sea = photo('#e0f2fe', '#0369a1');
  protected readonly shapes = ['16/9', '4/3', '1/1'];
  protected readonly loaded = signal(false);

  protected readonly addCode = `npx @ng-elemental/cli add aspect-ratio`;

  protected readonly manualFilesCode = `ui/aspect-ratio/aspect-ratio.ts
ui/aspect-ratio/aspect-ratio.html
ui/aspect-ratio/aspect-ratio.scss`;

  protected readonly importSnippet = `import { ElAspectRatio } from './ui/aspect-ratio/aspect-ratio';`;

  protected readonly usageSnippet = `<el-aspect-ratio ratio="16/9">
  <iframe class="fill" src="https://player.example/42" title="Product tour"></iframe>
</el-aspect-ratio>

/* styles */
.fill {
  width: 100%;
  height: 100%;
  border: 0;
}`;

  protected readonly heroCode = `<el-aspect-ratio ratio="16/9">
  <img class="fill" src="/img/hills.jpg" alt="Hills under a low sun" />
</el-aspect-ratio>

/* styles */
.fill {
  width: 100%;
  height: 100%;
  object-fit: cover;
}`;

  protected readonly shapesCode = `<el-aspect-ratio ratio="16/9">…</el-aspect-ratio>
<el-aspect-ratio ratio="4/3">…</el-aspect-ratio>
<el-aspect-ratio ratio="1/1">…</el-aspect-ratio>`;

  protected readonly embedCode = `<el-aspect-ratio ratio="2/1">
  <iframe class="fill" [src]="mapUrl" title="Map of the office" (load)="loaded.set(true)"></iframe>
  @if (!loaded()) {
    <el-skeleton class="cover" variant="rectangular" height="100%" />
  }
</el-aspect-ratio>

/* styles */
.cover {
  position: absolute;
  inset: 0;
}`;

  protected readonly scopedTokensCode = `el-aspect-ratio {
  border-radius: var(--el-radius-sm);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'ratio',
      type: 'string',
      default: "'16/9'",
      description: 'Width / height, as in the CSS property aspect-ratio.',
    },
  ];
}
