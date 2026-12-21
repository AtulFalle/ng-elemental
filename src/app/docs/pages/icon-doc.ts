import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-icon-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElIcon,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './icon-doc.html',
  styleUrl: './page.scss',
  styles: `
    .icons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
      gap: var(--el-space-5) var(--el-space-3);
      width: 100%;
    }

    .icons__item {
      display: grid;
      justify-items: center;
      gap: var(--el-space-2);
      color: var(--el-color-on-surface-variant);
      font-size: 0.75rem;
    }

    .icons__item el-icon {
      color: var(--el-color-on-surface);
    }

    .icons__sizes {
      gap: var(--el-space-5);
    }

    .icons__ok {
      color: var(--el-color-success);
    }

    .icons__late {
      color: var(--el-color-error);
    }
  `,
})
export class IconDocPage {
  protected readonly installTab = signal('cli');

  protected readonly names = [
    'house',
    'magnifying-glass',
    'user',
    'gear',
    'bell',
    'calendar',
    'file',
    'folder',
    'trash',
    'pen',
    'download',
    'check',
  ];

  protected readonly addCode = `npm install @fortawesome/fontawesome-free
npx @ng-elemental/cli add icon`;

  protected readonly stylesCode = `// src/styles.scss
@use './app/ui/icon/fontawesome';`;

  protected readonly importSnippet = `import { ElIcon } from './ui/icon/icon';`;

  protected readonly usageSnippet = `<el-icon name="check" />`;

  protected readonly heroCode = `<el-icon name="house" />
<el-icon name="magnifying-glass" />
<el-icon name="user" />`;

  protected readonly sizeCode = `<el-icon name="bell" size="sm" />
<el-icon name="bell" />
<el-icon name="bell" size="lg" />

<span class="paid"><el-icon name="circle-check" /> Paid</span>

/* styles */
.paid {
  color: var(--el-color-success);
}`;

  protected readonly labelCode = `INV-2041
<el-icon name="lock" size="sm" [decorative]="false" label="Locked" />`;

  protected readonly scopedTokensCode = `:root {
  --el-icon-size-md: 1.25rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'name',
      type: 'string',
      default: 'required',
      description: 'Font Awesome name without fa-.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: '14, 18 or 20 pixels.',
    },
    {
      name: 'variant',
      type: "'solid' | 'regular' | 'brands'",
      default: "'solid'",
      description: 'The Font Awesome style the icon is in.',
    },
    {
      name: 'decorative',
      type: 'boolean',
      default: 'true',
      description: 'Hides the icon from screen readers.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Name for screen readers, with decorative off.',
    },
  ];
}
