import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElIcon,
  provideElIcons,
  type ElIconData,
} from '@ng-elemental/ui/icon/icon';
import { ElButton } from '@ng-elemental/ui/button/button';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const INVOICE: ElIconData = {
  name: 'invoice',
  shapes: [
    { path: 'M5.75 3.75H18.25V20.25L15.1 18.25 12 20.25 8.9 18.25 5.75 20.25Z' },
    { path: 'M9 8.25H15M9 12.25H13' },
  ],
};

const PAID: ElIconData = {
  name: 'paid',
  shapes: [{ circle: [12, 12, 8.25] }, { path: 'M8.25 12.25 11 15 15.75 9.5' }],
};

const NEXT: ElIconData = {
  name: 'next',
  mirror: true,
  shapes: [{ path: 'M4.5 12H19.5M13.5 6 19.5 12 13.5 18' }],
};

@Component({
  selector: 'app-icon-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElIcon,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  providers: [provideElIcons(INVOICE, PAID)],
  templateUrl: './icon-doc.html',
  styleUrl: './page.scss',
  styles: `
    .icons__sizes {
      gap: var(--el-space-5);
    }

    .icons__ok {
      color: var(--el-color-success);
    }
  `,
})
export class IconDocPage {
  protected readonly invoice = INVOICE;
  protected readonly paid = PAID;
  protected readonly next = NEXT;

  protected readonly addCode = 'npx @ng-elemental/cli add icon';

  protected readonly importSnippet = `import { ElIcon, type ElIconData } from './ui/icon/icon';`;

  protected readonly usageSnippet = `<el-icon [icon]="invoice" />`;

  protected readonly heroCode = `<el-icon [icon]="invoice" size="lg" />
<el-icon [icon]="paid" size="lg" />
<el-icon [icon]="next" size="lg" />`;

  protected readonly dataCode = `// src/app/icons.ts
import type { ElIconData } from './ui/icon/icon';

export const invoice: ElIconData = {
  name: 'invoice',
  shapes: [
    { path: 'M5.75 3.75H18.25V20.25L15.1 18.25 12 20.25 8.9 18.25 5.75 20.25Z' },
    { path: 'M9 8.25H15M9 12.25H13' },
  ],
};

export const paid: ElIconData = {
  name: 'paid',
  shapes: [{ circle: [12, 12, 8.25] }, { path: 'M8.25 12.25 11 15 15.75 9.5' }],
};`;

  protected readonly provideCode = `// src/app/app.config.ts
import { provideElIcons } from './ui/icon/icon';
import { invoice, paid } from './icons';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(invoice, paid)],
};`;

  protected readonly nameCode = `<el-icon name="invoice" />
<el-button variant="outline" iconStart="invoice">Open invoice</el-button>`;

  protected readonly fontAwesomeCode = `// src/app/app.config.ts
import { provideElFontAwesome } from './ui/icon/font-awesome';

export const appConfig: ApplicationConfig = {
  providers: [provideElFontAwesome()],
};`;

  protected readonly fontAwesomeStylesCode = `// src/styles.scss
@use './app/ui/icon/fontawesome';`;

  protected readonly sizeCode = `<el-icon [icon]="invoice" size="sm" />
<el-icon [icon]="invoice" />
<el-icon [icon]="invoice" size="lg" />
<el-icon [icon]="invoice" size="lg" strokeWidth="1.25" />

<span class="paid"><el-icon [icon]="paid" /> Paid</span>

/* styles */
.paid {
  color: var(--el-color-success);
}`;

  protected readonly mirrorCode = `const next: ElIconData = {
  name: 'next',
  mirror: true,
  shapes: [{ path: 'M4.5 12H19.5M13.5 6 19.5 12 13.5 18' }],
};`;

  protected readonly labelCode = `INV-2041 <el-icon [icon]="paid" size="sm" [decorative]="false" label="Paid" />`;

  protected readonly scopedTokensCode = `:root {
  --el-icon-size-md: 1.25rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'icon',
      type: 'ElIconData',
      default: 'undefined',
      description: 'The icon itself. Goes before name.',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'Name of an icon registered with provideElIcons.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: '14, 18 or 20 pixels.',
    },
    {
      name: 'strokeWidth',
      type: 'number',
      default: '1.75',
      description: 'Line width on the 24 by 24 grid.',
    },
    {
      name: 'variant',
      type: "'solid' | 'regular' | 'brands'",
      default: "'solid'",
      description: 'Font Awesome style. Registered icons ignore it.',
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

  protected readonly dataProps: PropDefinition[] = [
    {
      name: 'name',
      type: 'string',
      default: 'required',
      description: 'The name to register the icon under.',
    },
    {
      name: 'shapes',
      type: 'ElIconShape[]',
      default: 'required',
      description:
        'Each has path (SVG path data), circle ([cx, cy, r]) or rect ([x, y, width, height, radius]). Add fill: true to paint it solid.',
    },
    {
      name: 'mirror',
      type: 'boolean',
      default: 'false',
      description: 'Flips the icon in right-to-left text.',
    },
  ];
}
