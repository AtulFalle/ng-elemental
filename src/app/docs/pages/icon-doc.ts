import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElIcon,
  provideElIconOverrides,
  provideElIcons,
  type ElIconData,
} from '@ng-elemental/ui/icon/icon';
import { elIconFromSvg } from '@ng-elemental/ui/icon/icon-from-svg';
import { ElAccordion, ElAccordionItem } from '@ng-elemental/ui/accordion/accordion';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import {
  elIconCalendar,
  elIconCircleCheck,
  elIcons,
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

const BOLD_CHECK =
  '<svg viewBox="0 0 16 16"><path d="M1.75 8.25 4 6 6.750 8.750 12.250 3.250 14.500 5.500 6.750 13.250Z"/></svg>';
const TRIANGLE =
  '<svg viewBox="0 0 16 16"><path d="M3 5.500H13L8 11.500Z"/></svg>';

@Component({
  selector: 'app-icon-override-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElAccordion, ElAccordionItem, ElCheckbox],
  providers: [
    provideElIconOverrides({
      check: elIconFromSvg('bold-check', BOLD_CHECK),
      'chevron-down': elIconFromSvg('triangle', TRIANGLE),
    }),
  ],
  template: `
    <el-checkbox [checked]="true">Send a reminder after 14 days</el-checkbox>
    <el-accordion>
      <el-accordion-item value="terms" title="Payment terms">
        30 days after the invoice date.
      </el-accordion-item>
    </el-accordion>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-5);
      width: min(22rem, 100%);
    }
  `,
})
class IconOverrideDemo {}

@Component({
  selector: 'app-icon-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElTab,
    ElTabContent,
    ElTabs,
    IconOverrideDemo,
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
      grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr));
      gap: var(--el-space-5) var(--el-space-2);
      box-sizing: border-box;
      width: 100%;
      max-height: 24rem;
      padding: var(--el-space-2);
      overflow-y: auto;
    }

    .icons:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      border-radius: var(--el-radius-sm);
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
  protected readonly icons = elIcons;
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
import { elIcons } from './ui/icon/icons';
import { invoice } from './icons';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(...elIcons, invoice)],
};`;

  protected readonly nameCode = `<el-icon name="invoice" />
<el-button variant="outline" iconStart="invoice">Open invoice</el-button>`;

  protected readonly setTab = signal('lucide');

  protected readonly lucideCode = `// src/app/app.config.ts
import { Bell, Truck } from 'lucide-static';
import { provideElIcons } from './ui/icon/icon';
import { elIconFromSvg } from './ui/icon/icon-from-svg';

export const appConfig: ApplicationConfig = {
  providers: [
    provideElIcons(elIconFromSvg('bell', Bell), elIconFromSvg('truck', Truck)),
  ],
};`;

  protected readonly materialCode = `// src/app/app.config.ts
import bell from '@material-symbols/svg-400/outlined/notifications.svg' with { loader: 'text' };
import truck from '@material-symbols/svg-400/outlined/local_shipping.svg' with { loader: 'text' };
import { provideElIcons } from './ui/icon/icon';
import { elIconsFromSvg } from './ui/icon/icon-from-svg';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(...elIconsFromSvg({ bell, truck }))],
};`;

  protected readonly fontAwesomeSvgCode = `// src/app/app.config.ts
import bell from '@fortawesome/fontawesome-free/svgs/regular/bell.svg' with { loader: 'text' };
import truck from '@fortawesome/fontawesome-free/svgs/solid/truck.svg' with { loader: 'text' };
import { provideElIcons } from './ui/icon/icon';
import { elIconsFromSvg } from './ui/icon/icon-from-svg';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(...elIconsFromSvg({ bell, truck }))],
};`;

  protected readonly filesCode = `// src/icons/index.ts lists the files of the folder
import contract from './contract.svg' with { loader: 'text' };
import warehouse from './warehouse.svg' with { loader: 'text' };
import { elIconsFromSvg } from '../app/ui/icon/icon-from-svg';

export const appIcons = elIconsFromSvg({ contract, warehouse });

// src/app/app.config.ts
import { appIcons } from '../icons';

export const appConfig: ApplicationConfig = {
  providers: [provideElIcons(...appIcons)],
};`;

  protected readonly svgTypeCode = `declare module '*.svg' {
  const text: string;
  export default text;
}`;

  protected readonly resolverCode = `import * as lucide from 'lucide-static';

const set = lucide as Record<string, string>;

provideElIconResolver((name) => {
  // 'circle-user' is CircleUser in Lucide
  const key = name.replace(/(^|-)(\\w)/g, (_, __, letter) => letter.toUpperCase());
  return set[key] ? elIconFromSvg(name, set[key]) : null;
});`;

  protected readonly overrideCode = `// src/app/app.config.ts
import { Check, ChevronDown } from 'lucide-static';

export const appConfig: ApplicationConfig = {
  providers: [
    provideElIconOverrides({
      check: elIconFromSvg('check', Check),
      'chevron-down': elIconFromSvg('chevron-down', ChevronDown),
    }),
  ],
};`;

  protected readonly functionProps: PropDefinition[] = [
    {
      name: 'provideElIcons(...icons)',
      type: 'Provider',
      default: '—',
      description: 'Registers icons by name.',
    },
    {
      name: 'provideElIconOverrides(icons)',
      type: 'Provider',
      default: '—',
      description: 'Replaces icons by name, also inside components.',
    },
    {
      name: 'provideElIconResolver(resolve)',
      type: 'Provider',
      default: '—',
      description: 'Finds names that are not registered. Called once for each name.',
    },
    {
      name: 'elIconFromSvg(name, svg, { mirror })',
      type: 'ElIconData',
      default: '—',
      description: 'One icon from the text of an SVG file.',
    },
    {
      name: 'elIconsFromSvg(files)',
      type: 'ElIconData[]',
      default: '—',
      description: 'Several at once, with the names as keys.',
    },
  ];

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
      default: 'undefined',
      description: 'Line width on a grid of 24 by 24. By default that of the icon, 1.75 for ours.',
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
        'Each has path (SVG path data), circle ([cx, cy, r]) or rect ([x, y, width, height, radius]). fill: true paints it, stroke: false leaves out the line.',
    },
    {
      name: 'viewBox',
      type: '[number, number, number, number]',
      default: '[0, 0, 24, 24]',
      description: 'Grid of the icon.',
    },
    {
      name: 'strokeWidth',
      type: 'number',
      default: '1.75',
      description: 'Line width on that grid.',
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
