import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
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

  protected readonly heroCode = `<el-button variant="primary">Save invoice</el-button>
<el-button variant="secondary">Preview</el-button>`;

  protected readonly addCode = `npx @ng-elemental/cli add button`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/button/button.ts
ui/button/button.html
ui/button/button.scss`;

  protected readonly manualImportCode = `import { ElButton } from './ui/button/button';`;

  protected readonly importSnippet = `import { ElButton } from './ui/button/button';`;

  protected readonly usageSnippet = `<el-button (click)="save()">Save</el-button>`;

  protected readonly sizeCode = `<el-button size="sm" variant="secondary">Small</el-button>
<el-button size="md" variant="secondary">Medium</el-button>
<el-button size="lg" variant="secondary">Large</el-button>
<el-button size="sm" variant="icon" iconStart="pen" ariaLabel="Edit"></el-button>
<el-button size="md" variant="icon" iconStart="pen" ariaLabel="Edit"></el-button>
<el-button size="lg" variant="icon" iconStart="pen" ariaLabel="Edit"></el-button>`;

  protected readonly variantsCode = `<el-button variant="primary">Send invoice</el-button>
<el-button variant="secondary">Save draft</el-button>
<el-button variant="outline">Export PDF</el-button>
<el-button variant="ghost">Cancel</el-button>
<el-button variant="destructive">Delete invoice</el-button>`;





  protected readonly iconCode = `<el-button variant="icon" iconStart="pen" ariaLabel="Edit invoice"></el-button>
<el-button variant="icon" iconStart="copy" ariaLabel="Duplicate invoice"></el-button>
<el-button variant="icon" iconStart="trash" ariaLabel="Delete invoice"></el-button>`;

  protected readonly withIconCode = `<el-button variant="secondary" iconStart="code-branch">New branch</el-button>
<el-button variant="secondary" iconEnd="arrow-up-right-from-square">
  Open in GitHub
</el-button>`;

  protected readonly roundedCode = `<div class="pill">
  <el-button variant="primary">Start free trial</el-button>
</div>
<div class="pill">
  <el-button variant="icon" iconStart="plus" ariaLabel="Add item"></el-button>
</div>

/* styles */
.pill .el-button {
  border-radius: var(--el-radius-full);
}`;

  protected readonly loadingCode = `<el-button variant="primary" [loading]="saving()" loadingLabel="Saving…">
  Save invoice
</el-button>
<el-button variant="secondary" [loading]="exporting()" loadingLabel="Exporting…">
  Export PDF
</el-button>`;


  protected readonly rtlCode = `<div dir="rtl" class="docs-row">
  <el-button variant="secondary">زر</el-button>
  <el-button variant="primary" iconEnd="arrow-right">إرسال</el-button>
  <el-button
    variant="icon"
    iconStart="plus"
    ariaLabel="Add"
  ></el-button>
  <el-button
    variant="secondary"
    [loading]="true"
    loadingLabel="جاري التحميل"
  >
    جاري التحميل
  </el-button>
</div>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly recipesCode = `<div class="docs-recipe">
  <div
    class="docs-recipe__item docs-recipe__item--progress"
    [class.docs-recipe__item--progress-running]="progressState() === 'running'"
    [class.docs-recipe__item--progress-success]="progressState() === 'success'"
  >
    <el-button
      variant="outline"
      [attr.aria-busy]="progressState() === 'running' ? 'true' : null"
      (click)="runProgress()"
    >
      <span class="docs-recipe__swap" aria-live="polite">
        <span
          class="docs-recipe__swap-layer"
          [class.docs-recipe__swap-layer--in]="progressState() !== 'success'"
        >
          <span class="docs-recipe__wipe">
            <span class="docs-recipe__wipe-base">
              <el-icon name="paper-plane" size="sm" />
              Publish
            </span>
            <span class="docs-recipe__wipe-over" aria-hidden="true">
              <el-icon name="paper-plane" size="sm" />
              Publish
            </span>
          </span>
        </span>
        <span
          class="docs-recipe__swap-layer"
          [class.docs-recipe__swap-layer--in]="progressState() === 'success'"
        >
          <el-icon name="circle-check" size="sm" />
          Published
        </span>
      </span>
    </el-button>
  </div>

  <div
    class="docs-recipe__item docs-recipe__item--copy"
    [class.docs-recipe__item--copy-done]="copied()"
  >
    <el-button
      variant="secondary"
      [ariaLabel]="copyLabel()"
      (click)="copyRecipe()"
    >
      <span class="docs-recipe__morph" aria-live="polite">
        <span class="docs-recipe__morph-icon" aria-hidden="true">
          <span class="docs-recipe__morph-icon-face docs-recipe__morph-icon-face--from">
            <el-icon name="copy" size="sm" />
          </span>
          <span class="docs-recipe__morph-icon-face docs-recipe__morph-icon-face--to">
            <el-icon name="check" size="sm" />
          </span>
        </span>
        <span class="docs-recipe__morph-text">
          <span class="docs-recipe__morph-text-face docs-recipe__morph-text-face--from">
            Copy
          </span>
          <span class="docs-recipe__morph-text-face docs-recipe__morph-text-face--to">
            Copied
          </span>
        </span>
      </span>
    </el-button>
  </div>

  <div
    class="docs-recipe__item docs-recipe__item--slide"
    [class.docs-recipe__item--slide-on]="slideOn()"
  >
    <el-button variant="primary" (click)="playSlide()">
      Continue
      <span class="docs-recipe__arrows" aria-hidden="true">
        <span class="docs-recipe__arrow">
          <el-icon name="arrow-right" size="sm" />
        </span>
        <span class="docs-recipe__arrow">
          <el-icon name="arrow-right" size="sm" />
        </span>
      </span>
    </el-button>
  </div>

  <div class="docs-recipe__item docs-recipe__item--loading">
    <el-button
      variant="primary"
      [attr.aria-busy]="saveState() === 'loading' ? 'true' : null"
      (click)="runSave()"
    >
      <span class="docs-recipe__swap" aria-live="polite">
        <span
          class="docs-recipe__swap-layer"
          [class.docs-recipe__swap-layer--in]="saveState() === 'idle'"
        >
          <el-icon name="cloud-arrow-up" size="sm" />
          Save
        </span>
        <span
          class="docs-recipe__swap-layer"
          [class.docs-recipe__swap-layer--in]="saveState() === 'loading'"
        >
          <el-icon class="docs-recipe__spin" name="spinner" size="sm" />
          Saving
        </span>
        <span
          class="docs-recipe__swap-layer"
          [class.docs-recipe__swap-layer--in]="saveState() === 'success'"
        >
          <el-icon name="check" size="sm" />
          Saved
        </span>
      </span>
    </el-button>
  </div>

  <div class="docs-recipe__item docs-recipe__item--trace">
    <span class="docs-recipe__trace">
      <svg
        class="docs-recipe__trace-svg"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          class="docs-recipe__trace-path"
          pathLength="100"
          d="M 99 1 V 39 H 1 V 1 Z"
        />
      </svg>
      <el-button variant="outline">Hover me</el-button>
    </span>
  </div>

  <div
    class="docs-recipe__item docs-recipe__item--sparkle"
    [class.docs-recipe__item--sparkle-on]="favorited()"
  >
    <span class="docs-recipe__sparkle">
      <el-button
        variant="icon"
        iconStart="heart"
        [iconVariant]="favorited() ? 'solid' : 'regular'"
        [ariaLabel]="favorited() ? 'Unlike' : 'Like'"
        (click)="toggleFavorite()"
      />
    </span>
  </div>
</div>`;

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
      type: 'string',
      default: "''",
      description:
        'Font Awesome icon name shown before the label (requires icon component).',
    },
    {
      name: 'iconEnd',
      type: 'string',
      default: "''",
      description:
        'Font Awesome icon name shown after the label (requires icon component).',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Accessible name for icon-only buttons or when visible text is not descriptive enough.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Shows a spinner, marks the button busy, and disables activation while work is in progress.',
    },
    {
      name: 'loadingLabel',
      type: 'string',
      default: "'Loading'",
      description: 'Text announced and shown for non-icon loading buttons.',
    },
    {
      name: 'iconVariant',
      type: "'solid' | 'regular' | 'brands'",
      default: "'solid'",
      description: 'Font Awesome style for button icons.',
    },
  ];
}
