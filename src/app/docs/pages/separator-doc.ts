import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElSeparator } from '@ng-elemental/ui/separator/separator';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-separator-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElSeparator,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './separator-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss', './separator-doc.scss'],
})
export class SeparatorDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add separator`;

  protected readonly manualFilesCode = `ui/separator/separator.ts
ui/separator/separator.scss`;

  protected readonly importSnippet = `import { ElSeparator } from './ui/separator/separator';`;

  protected readonly usageSnippet = `<el-separator />`;

  protected readonly heroCode = `<div class="invoice-totals">
  <div class="invoice-totals__row"><span>Subtotal</span><span>€1,120.00</span></div>
  <div class="invoice-totals__row"><span>VAT 19%</span><span>€212.80</span></div>
  <el-separator />
  <div class="invoice-totals__row"><strong>Total due</strong><strong>€1,332.80</strong></div>
</div>`;

  protected readonly verticalCode = `<div class="toolbar">
  <el-button variant="ghost" size="sm" iconStart="bold" ariaLabel="Bold" />
  <el-button variant="ghost" size="sm" iconStart="italic" ariaLabel="Italic" />
  <el-separator orientation="vertical" />
  <el-button variant="ghost" size="sm" iconStart="list" ariaLabel="Bulleted list" />
  <el-button variant="ghost" size="sm" iconStart="list-ordered" ariaLabel="Numbered list" />
  <el-separator orientation="vertical" />
  <el-button variant="ghost" size="sm" iconStart="link" ariaLabel="Insert link" />
</div>

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--el-space-1);
}`;

  protected readonly semanticCode = `<section>
  <h3>Billing address</h3>
  <p>Northpeak Logistics, Hafenstraße 12, 20457 Hamburg</p>
</section>
<el-separator [decorative]="false" />
<section>
  <h3>Shipping address</h3>
  <p>Warehouse 4, Am Sandtorkai 30, 20457 Hamburg</p>
</section>`;

  protected readonly scopedTokensCode = `.invoice-totals {
  --el-color-outline-variant: #94a3b8;
  --el-border-width: 0.125rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description:
        'horizontal fills the width; vertical stretches to the height of a flex row.',
    },
    {
      name: 'decorative',
      type: 'boolean',
      default: 'true',
      description:
        'true hides it from screen readers. false gives it role="separator" and aria-orientation.',
    },
  ];
}
