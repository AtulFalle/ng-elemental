import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElGallery, type ElGalleryItem } from '@ng-elemental/ui/gallery/gallery';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Self-contained sample pictures so the page has no external image requests. */
function scene(sky: string, ground: string, sun: string, peak: number): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${sky}"/><circle cx="900" cy="200" r="90" fill="${sun}"/><path d="M0 800 L${peak} 330 L640 620 L860 420 L1200 800 Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-gallery-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElGallery,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './gallery-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class GalleryDocPage {
  protected readonly installTab = signal('cli');
  protected readonly open = signal(false);
  protected readonly index = signal(0);

  protected readonly photos: ElGalleryItem[] = [
    { src: scene('#bae6fd', '#166534', '#fde68a', 320), alt: 'Green hills under a pale blue sky', caption: 'Sample picture: morning over the hills' },
    { src: scene('#fed7aa', '#9a3412', '#fef3c7', 420), alt: 'Red rocks under an orange sky', caption: 'Sample picture: desert at sunset' },
    { src: scene('#1e293b', '#334155', '#e2e8f0', 260), alt: 'Dark hills under a night sky with a full moon', caption: 'Sample picture: night' },
    { src: scene('#e0e7ff', '#4338ca', '#fafafa', 500), alt: 'Blue mountains under a white sun' },
    { src: scene('#dcfce7', '#15803d', '#facc15', 380), alt: 'A green valley with a yellow sun', caption: 'Sample picture: valley' },
    { src: scene('#f1f5f9', '#64748b', '#cbd5e1', 300), alt: 'Grey hills under a grey sky', caption: 'Sample picture: fog' },
  ];

  protected readonly heroCode = `<el-gallery label="Sample landscapes" [items]="photos" />

photos: ElGalleryItem[] = [
  {
    src: '/photos/hills.jpg',
    thumb: '/photos/hills-small.jpg',
    alt: 'Green hills under a pale blue sky',
    caption: 'Morning over the hills',
  },
  // …
];`;

  protected readonly addCode = `npx @ng-elemental/cli add gallery`;

  protected readonly manualFilesCode = `ui/gallery/gallery.ts
ui/gallery/gallery.html
ui/gallery/gallery.scss`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add image button icon motion overlay`;

  protected readonly importSnippet = `import { ElGallery, type ElGalleryItem } from './ui/gallery/gallery';`;

  protected readonly ratioCode = `<el-gallery
  label="Sample landscapes"
  [items]="photos"
  ratio="4 / 3"
  [loop]="false"
  style="--el-gallery-min: 10rem"
/>`;

  protected readonly modelCode = `<el-gallery
  label="Sample landscapes"
  [items]="photos"
  [(open)]="open"
  [(index)]="index"
/>
<el-button variant="outline" size="sm" (click)="index.set(2); open.set(true)">
  Open the third picture
</el-button>
<p>Lightbox {{ open() ? 'open' : 'closed' }}, picture {{ index() + 1 }}</p>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'ElGalleryItem[]',
      default: 'required',
      description:
        'The pictures: src, alt, and optional thumb (a smaller source for the grid and strip) and caption.',
    },
    {
      name: 'label',
      type: 'string',
      default: "'Gallery'",
      description: 'Accessible name of the thumbnail list and the lightbox.',
    },
    {
      name: 'ratio',
      type: 'string',
      default: "'1'",
      description: "CSS aspect ratio of the thumbnails, such as '4 / 3'. They cover it.",
    },
    {
      name: 'open',
      type: 'boolean (model)',
      default: 'false',
      description: 'Whether the lightbox is open. Two-way: [(open)].',
    },
    {
      name: 'index',
      type: 'number (model)',
      default: '0',
      description: 'The picture shown in the lightbox, from 0. Two-way: [(index)].',
    },
    {
      name: 'loop',
      type: 'boolean',
      default: 'true',
      description:
        'Next after the last picture shows the first, and previous before the first shows the last. Off, the buttons turn off at the ends.',
    },
    {
      name: 'zoomable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the zoom button and lets a click on the picture zoom in.',
    },
    {
      name: 'zoomScale',
      type: 'number',
      default: '2',
      description: 'How many times the viewport width a zoomed picture is drawn at.',
    },
  ];

  protected readonly keys = [
    ['Arrow right / left', 'Next or previous picture (the other way round on right to left pages)'],
    ['Home / End', 'First or last picture'],
    ['+ / -', 'Zoom in or out'],
    ['Arrow keys while zoomed', 'Scroll the zoomed picture'],
    ['Escape', 'Closes the lightbox and puts focus back on the thumbnail'],
  ];
}
