import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElIcon,
  provideElIcons,
  type ElIconData,
} from '@ng-elemental/ui/icon/icon';
import {
  elCoreIcons,
  elIconCalendar,
  elIconCircleCheck,
} from '@ng-elemental/ui/icon/icons';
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
  providers: [provideElIcons(INVOICE)],
  templateUrl: './icon-doc.html',
  styleUrl: './page.scss',
  styles: `
    .icons {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
      gap: var(--el-space-5) var(--el-space-2);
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
  `,
})
export class IconDocPage {
  protected readonly invoice = INVOICE;
  protected readonly paid = elIconCircleCheck;
  protected readonly calendar = elIconCalendar;
  protected readonly coreIcons = elCoreIcons;
  protected readonly next = NEXT;

  protected readonly addCode = 'npx @ng-elemental/cli add icon';

  protected readonly importSnippet = `import { ElIcon } from './ui/icon/icon';
import { elIconCalendar } from './ui/icon/icons';`;

  protected readonly usageSnippet = `// in the class
protected readonly calendar = elIconCalendar;

// in the template
<el-icon [icon]="calendar" />`;

  protected readonly heroCode = `<el-icon [icon]="check" />
<el-icon [icon]="search" />
<el-icon [icon]="calendar" />`;

  protected readonly dataCode = `// src/app/icons.ts
import type { ElIconData } from './ui/icon/icon';

export const invoice: ElIconData = {
  name: 'invoice',
  shapes: [
    { path: 'M5.75 3.75H18.25V20.25L15.1 18.25 12 20.25 8.9 18.25 5.75 20.25Z' },
    { path: 'M9 8.25H15M9 12.25H13' },
  ],
};
`;

  protected readonly provideCode = `// src/app/app.config.ts
import { provideElIcons } from './ui/icon/icon';
import { elCoreIcons } from './ui/icon/icons';
import { invoice } from './icons';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(...elCoreIcons, invoice)],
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

  protected readonly sizeCode = `<el-icon [icon]="calendar" size="sm" />
<el-icon [icon]="calendar" />
<el-icon [icon]="calendar" size="lg" />
<el-icon [icon]="calendar" size="lg" strokeWidth="1.25" />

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
      type: 'ElIconData | string',
      default: 'undefined',
      description: 'The icon itself, or a name. Goes before name.',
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
      description: '16, 18 or 20 pixels.',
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
      name: 'aliases',
      type: 'string[]',
      default: '[]',
      description: 'Other names that find the icon, with a warning in development.',
    },
    {
      name: 'mirror',
      type: 'boolean',
      default: 'false',
      description: 'Flips the icon in right-to-left text.',
    },
  ];
}
