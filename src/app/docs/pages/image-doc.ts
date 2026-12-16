import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElImage } from '@ng-elemental/ui/image/image';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Self-contained demo pictures so the page has no external image requests. */
function scene(sky: string, ground: string, label: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${sky}"/><circle cx="620" cy="140" r="70" fill="#fde68a"/><path d="M0 500 L260 220 L430 400 L560 280 L800 500 Z" fill="${ground}"/><text x="40" y="470" font-family="sans-serif" font-size="32" fill="#ffffff">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-image-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElImage,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './image-doc.html',
  styleUrl: './page.scss',
})
export class ImageDocPage {
  protected readonly installTab = signal('cli');

  protected readonly lake = scene('#0ea5e9', '#166534', 'lake.jpg, 800×500');
  protected readonly dusk = scene('#7c3aed', '#1e293b', 'dusk.jpg');
  protected readonly noPhoto = scene('#64748b', '#475569', 'no-photo.svg');
  protected readonly broken = 'data:image/png;base64,broken';

  /** Bumping the key re-creates the demo image so the placeholder shows again. */
  protected readonly reloadKey = signal(0);
  protected readonly slowSrc = signal(this.lake);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon image`;

  protected readonly manualFilesCode = `ui/image/image.ts
ui/image/image.html
ui/image/image.scss`;

  protected readonly importSnippet = `import { ElImage } from './ui/image/image';`;

  protected readonly usageSnippet = `<el-image src="/photos/lake.jpg" alt="Lake with hills at sunrise" ratio="16/9" />`;

  protected readonly heroCode = `<el-image
  src="/photos/lake.jpg"
  alt="Lake with hills at sunrise"
  ratio="16/9"
/>`;

  protected readonly ratioCode = `<el-image src="/photos/lake.jpg" alt="…" ratio="1" />
<el-image src="/photos/lake.jpg" alt="…" ratio="1" fit="contain" />
<el-image src="/photos/lake.jpg" alt="…" ratio="4/5" radius="lg" />`;

  protected readonly fallbackCode = `<!-- fallbackSrc is tried after src fails -->
<el-image
  [src]="product.photoUrl"
  fallbackSrc="/img/no-photo.svg"
  alt="Product photo"
  ratio="1"
/>

<!-- Both fail (or no fallback): an image icon, still named by alt -->
<el-image [src]="scan.url" alt="Invoice scan, page 1" ratio="4/3" (failed)="reportMissing(scan)" />`;

  protected readonly intrinsicCode = `<el-image
  src="/photos/dusk.jpg"
  alt="Hills at dusk"
  width="800"
  height="500"
  srcset="/photos/dusk-400.jpg 400w, /photos/dusk-800.jpg 800w"
  sizes="(max-width: 600px) 100vw, 400px"
/>`;

  protected readonly scopedTokensCode = `.gallery {
  --el-color-surface-container: #f4f4f5; /* box behind a loading or failed image */
  --el-color-surface-container-highest: #e4e4e7; /* placeholder */
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'src',
      type: 'string',
      default: 'required',
      description: 'Image URL.',
    },
    {
      name: 'alt',
      type: 'string',
      default: 'required',
      description:
        'What the image shows. Pass an empty string for decorative images; they are then hidden from screen readers.',
    },
    {
      name: 'fallbackSrc',
      type: 'string',
      default: "''",
      description:
        'Tried once src fails. If it also fails, an image icon is shown.',
    },
    {
      name: 'ratio',
      type: 'string',
      default: "''",
      description:
        'CSS aspect ratio such as "16/9" or "1". Reserves the space before load. Empty keeps the image shape.',
    },
    {
      name: 'fit',
      type: "'cover' | 'contain'",
      default: "'cover'",
      description:
        'How the image fills a ratio box: crop to fill, or letterbox.',
    },
    {
      name: 'radius',
      type: "'none' | 'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Corner radius from the theme radius tokens.',
    },
    {
      name: 'loading',
      type: "'lazy' | 'eager'",
      default: "'lazy'",
      description:
        'Native loading hint. Use eager for the main image above the fold.',
    },
    {
      name: 'width / height',
      type: 'number',
      default: '—',
      description:
        'Intrinsic size in px. Without ratio, these reserve space so the page does not jump.',
    },
    {
      name: 'srcset / sizes',
      type: 'string',
      default: "''",
      description: 'Responsive sources for src. Not applied to fallbackSrc.',
    },
    {
      name: '(loaded)',
      type: 'string',
      default: '—',
      description: 'Emits the URL that finished loading (src or fallbackSrc).',
    },
    {
      name: '(failed)',
      type: 'void',
      default: '—',
      description: 'Emits when src and fallbackSrc have both failed.',
    },
  ];

  protected reload(): void {
    this.reloadKey.update((key) => key + 1);
  }
}
