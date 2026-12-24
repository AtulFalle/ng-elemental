import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ElNotFoundBlock,
  type ElNotFoundLink,
} from '@ng-elemental/ui/block/not-found/not-found';
import template from '@ng-elemental/ui/block/not-found/not-found.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-not-found-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElNotFoundBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './not-found-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class NotFoundBlockDocPage {
  protected readonly template = template;

  protected readonly previewLinks: ElNotFoundLink[] = [
    {
      label: 'Button',
      description: 'Variants, sizes, icons and loading',
      link: '/docs/components/button',
    },
    {
      label: 'Installation',
      description: 'Set up the CLI and the theme',
      link: '/docs/installation',
    },
    {
      label: 'Blocks',
      description: 'Every page you can add in one command',
      link: '/docs/blocks',
    },
  ];

  protected readonly addCode = 'npx @ng-elemental/cli add block/not-found';

  protected readonly filesCode = `src/app/ui/block/not-found/not-found.ts
src/app/ui/block/not-found/not-found.html
src/app/ui/block/not-found/not-found.scss
src/app/ui/button/…   (added if missing)
src/app/ui/icon/…     (added if missing)`;

  protected readonly pageCode = `// not-found-page.ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ElNotFoundBlock } from './ui/block/not-found/not-found';

@Component({
  imports: [ElNotFoundBlock],
  template: \`<el-not-found-block [path]="router.url" homeLink="/dashboard" />\`,
})
export class NotFoundPage {
  protected readonly router = inject(Router);
}`;

  protected readonly routesCode = `// app.routes.ts, last
{ path: '**', loadComponent: () => import('./not-found-page').then((m) => m.NotFoundPage) }`;

  protected readonly linksCode = `<el-not-found-block
  [links]="[
    { label: 'Orders', description: 'Open, shipped and returned', link: '/orders' },
    { label: 'Products', description: 'Stock, prices and variants', link: '/products' },
  ]"
/>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'heading',
      type: 'string',
      default: `"We can't find that page"`,
      description: 'The page title, an h1.',
    },
    {
      name: 'message',
      type: 'string',
      default: 'The link may be out of date…',
      description: 'The paragraph under the heading.',
    },
    {
      name: 'path',
      type: 'string',
      default: "''",
      description: 'The address that was asked for, shown in code under the message. Empty hides it.',
    },
    {
      name: 'homeLink',
      type: 'string',
      default: "'/'",
      description: 'Router path of the main button.',
    },
    {
      name: 'homeLabel',
      type: 'string',
      default: "'Go to the dashboard'",
      description: 'Text of the main button.',
    },
    {
      name: 'links',
      type: 'readonly ElNotFoundLink[]',
      default: 'Invoices, Customers, Help centre',
      description: 'Pages listed under the buttons, each with label, description and link. An empty list hides the section.',
    },
  ];
}
