import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElMasonry } from '@ng-elemental/ui/masonry/masonry';
import {
  ElSpotlight,
  ElSpotlightGroup,
  type ElSpotlightColor,
} from '@ng-elemental/ui/spotlight/spotlight';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-spotlight-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElCard,
    ElGrid,
    ElMasonry,
    ElSpotlight,
    ElSpotlightGroup,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './spotlight-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-page .docs-spotlight-title {
      margin: 0;
      font: 600 1rem/1.4 var(--el-font-sans);
      letter-spacing: normal;
    }

    .docs-spotlight-text {
      margin: 0;
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }

    .docs-spotlight-footer {
      padding: 0 var(--el-space-4) var(--el-space-4);
    }

    .docs-spotlight-single {
      max-width: 22rem;
    }
  `,
})
export class SpotlightDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add spotlight`;

  protected readonly manualFilesCode = `ui/motion/*.ts                 (the motion base)
ui/spotlight/spotlight.ts
ui/spotlight/spotlight-layer.ts
ui/spotlight/spotlight-layer.scss`;

  protected readonly importSnippet = `import { ElSpotlight, ElSpotlightGroup } from './ui/spotlight/spotlight';`;

  protected readonly usageSnippet = `<el-card elSpotlight>…</el-card>`;

  protected readonly integrations = [
    {
      name: 'GitHub',
      text: 'Open a deploy preview for every pull request.',
    },
    {
      name: 'Slack',
      text: 'Post failed builds to #releases with the commit author.',
    },
    {
      name: 'Linear',
      text: 'Move the issue to Done when its pull request merges.',
    },
    {
      name: 'Sentry',
      text: 'Link new errors to the release that introduced them.',
    },
    {
      name: 'Stripe',
      text: 'Sync invoices and failed payments to the billing page.',
    },
    {
      name: 'PagerDuty',
      text: 'Page the on-call engineer when the error rate passes 2%.',
    },
  ];

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'color',
      label: 'Colour',
      type: 'select',
      options: ['primary', 'info', 'success', 'warning', 'error'],
    },
    {
      name: 'size',
      label: 'Size',
      type: 'number',
      min: 160,
      max: 560,
      step: 40,
      unit: 'px',
    },
    { name: 'border', label: 'Border', type: 'boolean' },
  ];

  protected readonly values = signal<
    Readonly<Record<string, MotionControlValue>>
  >({ color: 'primary', size: 320, border: true });

  protected readonly color = computed(
    () => String(this.values()['color']) as ElSpotlightColor,
  );
  protected readonly size = computed(() => Number(this.values()['size']));
  protected readonly border = computed(() => this.values()['border'] === true);

  protected readonly gridCode = computed(() => {
    const attrs = [
      'elSpotlight',
      this.color() !== 'primary' ? `spotlightColor="${this.color()}"` : '',
      this.size() !== 320 ? `[spotlightSize]="${this.size()}"` : '',
      this.border() ? '' : '[spotlightBorder]="false"',
    ]
      .filter(Boolean)
      .join(' ');
    return `<el-grid elSpotlightGroup [columns]="3">
  @for (integration of integrations; track integration.name) {
    <el-card ${attrs}>
      <h3 elCardHeader>{{ integration.name }}</h3>
      <p elCardContent>{{ integration.text }}</p>
    </el-card>
  }
</el-grid>`;
  });

  protected readonly singleCode = `<el-card elSpotlight>
  <h3 elCardHeader>Team plan</h3>
  <p elCardContent>$12 per seat each month. Unlimited projects, SSO and audit logs.</p>
  <div elCardFooter>
    <el-button>Choose plan</el-button>
  </div>
</el-card>`;

  protected readonly masonryCode = `<el-masonry elSpotlightGroup [columns]="3">
  <div><el-card elSpotlight spotlightColor="info">…</el-card></div>
  <div><el-card elSpotlight spotlightColor="info">…</el-card></div>
  <div><el-card elSpotlight spotlightColor="info">…</el-card></div>
  <div><el-card elSpotlight spotlightColor="info">…</el-card></div>
</el-masonry>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'spotlightColor',
      type: "'primary' | 'info' | 'success' | 'warning' | 'error'",
      default: "'primary'",
      description:
        'Colour role of the light. It reads --el-color-<role>, so it follows light and dark mode and your theme.',
    },
    {
      name: 'spotlightSize',
      type: 'number',
      default: '320',
      description:
        'Diameter of the light, in px. In a group it also sets how far the light reaches into neighbouring cards.',
    },
    {
      name: 'spotlightBorder',
      type: 'boolean',
      default: 'true',
      description:
        'Light up the border near the pointer as well as the surface. Turn it off for cards without an outline.',
    },
    {
      name: 'spotlightDisabled',
      type: 'boolean',
      default: 'false',
      description:
        'Keep the card unlit, for example for a plan that is not available.',
    },
    {
      name: 'elSpotlightGroup',
      type: 'directive',
      default: '—',
      description:
        'Put on the container. It reads the pointer once per frame and gives every elSpotlight inside its position, so cards next to the pointer light up too.',
    },
  ];
}
