import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElCarousel, ElCarouselSlide } from '@ng-elemental/ui/carousel/carousel';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** A drawn stand-in for a photo, so the page needs no image files. */
function photo(sky: string, ground: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice"><rect width="400" height="200" fill="${sky}"/><circle cx="300" cy="60" r="34" fill="#fde68a"/><path d="M0 200 L120 90 L210 160 L290 110 L400 200 Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-carousel-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElCarousel,
    ElCarouselSlide,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './carousel-doc.html',
  styleUrl: './page.scss',
  styles: `
    .slide {
      display: block;
      width: 100%;
      height: 14rem;
      object-fit: cover;
    }

    .quote,
    .news {
      display: grid;
      box-sizing: border-box;
      gap: var(--el-space-2);
      align-content: center;
      min-height: 12rem;
      margin: 0;
      padding: var(--el-space-6);
    }

    .quote {
      background: var(--el-color-surface-container);
    }

    .quote blockquote {
      margin: 0;
    }

    .quote figcaption,
    .news span {
      color: var(--el-color-on-surface-variant);
      font-size: 0.8125rem;
    }
  `,
})
export class CarouselDocPage {
  protected readonly installTab = signal('cli');

  protected readonly photo = signal(0);
  protected readonly photos = [
    { alt: 'The entrance in summer', src: photo('#93c5fd', '#166534') },
    { alt: 'The meeting room at sunset', src: photo('#fdba74', '#7c2d12') },
    { alt: 'The terrace in the evening', src: photo('#c4b5fd', '#312e81') },
  ];
  protected readonly quotes = [
    { name: 'Example quote 1, a dental practice', text: 'We send 200 invoices a month and spend an hour on it.' },
    { name: 'Example quote 2, a law firm', text: 'Clients pay sooner since the reminders go out on time.' },
    { name: 'Example quote 3, a bakery', text: 'I do the books on my phone now.' },
  ];
  protected readonly news = [
    { title: 'Bank transfers match themselves', text: 'Payments find their invoice by reference.' },
    { title: 'Reminders on weekdays', text: 'Choose the day they go out.' },
    { title: 'Credit notes', text: 'They show the invoice they belong to.' },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add carousel`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button icon motion`;

  protected readonly manualFilesCode = `ui/carousel/carousel.ts
ui/carousel/carousel.html
ui/carousel/carousel.scss
ui/carousel/carousel-slide.ts
ui/carousel/carousel-slide.html
ui/carousel/carousel-slide.scss
ui/carousel/carousel-utils.ts
ui/carousel/carousel.token.ts`;

  protected readonly importSnippet = `import { ElCarousel, ElCarouselSlide } from './ui/carousel/carousel';`;

  protected readonly usageSnippet = `<el-carousel ariaLabel="Photos of the office">
  <el-carousel-slide>…</el-carousel-slide>
  <el-carousel-slide>…</el-carousel-slide>
</el-carousel>`;

  protected readonly heroCode = `<el-carousel [(index)]="photo" ariaLabel="Photos of the office">
  @for (item of photos; track item.src) {
    <el-carousel-slide>
      <img [src]="item.src" [alt]="item.alt" />
    </el-carousel-slide>
  }
</el-carousel>`;

  protected readonly peekCode = `<el-carousel loop [peek]="40" ariaLabel="What customers say">
  @for (quote of quotes; track quote.name) {
    <el-carousel-slide>
      <figure>
        <blockquote>{{ quote.text }}</blockquote>
        <figcaption>{{ quote.name }}</figcaption>
      </figure>
    </el-carousel-slide>
  }
</el-carousel>`;

  protected readonly autoplayCode = `<el-carousel loop [autoplay]="5000" ariaLabel="News">
  @for (item of news; track item.title) {
    <el-carousel-slide>
      <strong>{{ item.title }}</strong>
      <span>{{ item.text }}</span>
    </el-carousel-slide>
  }
</el-carousel>`;

  protected readonly scopedTokensCode = `.gallery {
  --el-color-primary: var(--el-color-info);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'index',
      type: 'number',
      default: '0',
      description: 'The current slide, from 0. Bind [(index)].',
    },
    {
      name: 'loop',
      type: 'boolean',
      default: 'false',
      description: 'Goes on from the last slide to the first.',
    },
    {
      name: 'autoplay',
      type: 'number',
      default: '0',
      description: 'Milliseconds per slide. 0 is off.',
    },
    {
      name: 'peek',
      type: 'number',
      default: '0',
      description: 'Pixels kept free at both sides, where the slides next to it show.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Size of the buttons and dots.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the carousel for screen readers.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every way to move.',
    },
  ];
}
