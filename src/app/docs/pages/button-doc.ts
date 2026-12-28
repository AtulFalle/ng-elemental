import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { recipeCopyTemplate } from '../ui/button-recipes/recipe-copy';
import { recipeLikeTemplate } from '../ui/button-recipes/recipe-like';
import { recipeProgressTemplate } from '../ui/button-recipes/recipe-progress';
import { recipeSaveTemplate } from '../ui/button-recipes/recipe-save';
import { recipeSlideTemplate } from '../ui/button-recipes/recipe-slide';
import { recipeTraceTemplate } from '../ui/button-recipes/recipe-trace';
import { DocsButtonRecipes } from '../ui/docs-button-recipes';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-button-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsButtonRecipes,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './button-doc.html',
  styleUrl: './page.scss',
})
export class ButtonDocPage {
  protected readonly installTab = signal('cli');
  protected readonly paying = signal(false);
  protected readonly paid = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Stands in for a request: 1.6 s of loading, then 2 s of success. */
  protected pay(): void {
    this.paying.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.paying.set(false);
      this.paid.set(true);
      this.timer = setTimeout(() => this.paid.set(false), 2000);
    }, 1600);
  }

  protected readonly heroCode = `<el-button variant="primary">Save invoice</el-button>
<el-button variant="secondary">Preview</el-button>`;

  protected readonly addCode = `npx @ng-elemental/cli add button`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon loader`;

  protected readonly manualFilesCode = `ui/button/button.ts
ui/button/button.html
ui/button/button.scss`;

  protected readonly manualImportCode = `import { ElButton } from './ui/button/button';`;

  protected readonly importSnippet = `import { ElButton } from './ui/button/button';`;

  protected readonly usageSnippet = `<el-button (click)="save()">Save</el-button>`;

  protected readonly sizeCode = `<el-button size="sm" variant="secondary" iconStart="branch">New branch</el-button>
<el-button size="sm" variant="secondary">Compare</el-button>
<el-button size="sm" variant="icon" iconStart="pen" ariaLabel="Edit branch" />

<!-- md is the default -->
<el-button variant="secondary" iconStart="branch">New branch</el-button>
<el-button variant="secondary">Compare</el-button>
<el-button variant="icon" iconStart="pen" ariaLabel="Edit branch" />

<el-button size="lg" variant="secondary" iconStart="branch">New branch</el-button>
<el-button size="lg" variant="secondary">Compare</el-button>
<el-button size="lg" variant="icon" iconStart="pen" ariaLabel="Edit branch" />`;

  protected readonly variantsCode = `<el-button variant="primary">Send invoice</el-button>
<el-button variant="secondary">Save draft</el-button>
<el-button variant="outline">Export PDF</el-button>
<el-button variant="ghost">Cancel</el-button>
<el-button variant="destructive">Delete invoice</el-button>`;

  protected readonly loadingCode = `<el-button variant="primary" [loading]="saving()" loadingLabel="Saving…">
  Save invoice
</el-button>
<el-button variant="secondary" [loading]="exporting()" loadingLabel="Exporting…">
  Export PDF
</el-button>`;

  protected readonly morphCode = `<el-button
  variant="primary"
  loadingStyle="morph"
  loadingLabel="Paying invoice"
  successLabel="Paid"
  [loading]="paying()"
  [success]="paid()"
  (click)="pay()"
>
  Pay invoice
</el-button>
<el-button variant="ghost">Cancel</el-button>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}

.checkout-panel .el-button {
  border-radius: var(--el-radius-full);
}`;

  protected readonly recipesCode = [
    ['Progress action', recipeProgressTemplate],
    ['Copy, then Copied', recipeCopyTemplate],
    ['Icon slide', recipeSlideTemplate],
    ['Loading, then success', recipeSaveTemplate],
    ['Running outline', recipeTraceTemplate],
    ['Sparkle on like', recipeLikeTemplate],
  ]
    .map(([name, template]) => `<!-- ${name} -->\n${template}`)
    .join('\n\n');

  protected readonly props: PropDefinition[] = [
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'icon'",
      default: "'primary'",
      description:
        'Visual style of the button. Use outline for a bordered action and destructive for irreversible work.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description:
        'Button size. Icons stay sm through md buttons and use md on lg.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the button.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      default: "'button'",
      description: 'Native button type attribute.',
    },
    {
      name: 'iconStart',
      type: 'string | ElIconData',
      default: "''",
      description:
        'Icon object or name before the label.',
    },
    {
      name: 'iconEnd',
      type: 'string | ElIconData',
      default: "''",
      description:
        'Icon object or name after the label.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Accessible name for icon-only buttons or when visible text is not descriptive enough.',
    },
    {
      name: 'ariaCurrent',
      type: "'page' | 'step' | 'location' | 'date' | 'time' | 'true' | ''",
      default: "''",
      description:
        'Marks the button as the current item, such as the current page in pagination. Set it here rather than as an attribute: an attribute on el-button does not reach the native button.',
    },
    {
      name: 'ariaPressed',
      type: 'boolean | undefined',
      default: 'undefined',
      description:
        'Makes it a toggle button (aria-pressed). Leave it unset for an ordinary button.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Shows a spinner or a round loader, marks the button busy, and ignores presses while work is in progress.',
    },
    {
      name: 'loadingLabel',
      type: 'string',
      default: "'Loading'",
      description:
        'Text shown for inline loading buttons, and announced in the morph style.',
    },
    {
      name: 'loadingStyle',
      type: "'inline' | 'morph'",
      default: "'inline'",
      description:
        'inline disables the button and shows a spinner with loadingLabel. morph closes it into a round loader that keeps its place and its focus.',
    },
    {
      name: 'success',
      type: 'boolean',
      default: 'false',
      description:
        'Shows a check and successLabel and ignores presses until you set it back to false. loading wins while both are set.',
    },
    {
      name: 'successLabel',
      type: 'string',
      default: "'Done'",
      description: 'Text shown and announced while success is set.',
    },
  ];
}
