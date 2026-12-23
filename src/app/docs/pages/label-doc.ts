import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-label-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElInput,
    ElLabel,
    ElSelect,
    ElSelectItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './label-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class LabelDocPage {
  protected readonly installTab = signal('cli');

  protected readonly company = signal('Northfield Supplies Ltd');
  protected readonly currency = signal<string | string[]>('EUR');
  protected readonly iban = signal('DE89 3704 0044 0532 0130 00');

  protected readonly heroCode = `<el-label htmlFor="company-name" required>Company name</el-label>
<el-input [(value)]="company" autocomplete="organization" inputId="company-name" />`;

  protected readonly addCode = `npx @ng-elemental/cli add label`;

  protected readonly manualFilesCode = `ui/label/label.ts
ui/label/label.html
ui/label/label.scss`;

  protected readonly importSnippet = `import { ElLabel } from './ui/label/label';`;

  protected readonly usageSnippet = `<el-label htmlFor="po-number">Purchase order</el-label>
<el-input [(value)]="poNumber" inputId="po-number" />`;

  protected readonly labelledbyCode = `<el-label id="currency-label">Invoice currency</el-label>
<el-select [(value)]="currency" ariaLabelledby="currency-label" ariaLabel="Invoice currency">
  <el-select-item value="EUR" label="Euro (EUR)">Euro (EUR)</el-select-item>
  <el-select-item value="GBP" label="Pound sterling (GBP)">Pound sterling (GBP)</el-select-item>
  <el-select-item value="USD" label="US dollar (USD)">US dollar (USD)</el-select-item>
</el-select>`;

  protected readonly statesCode = `<el-label htmlFor="iban" required>IBAN</el-label>
<el-input [(value)]="iban" inputId="iban" />

<el-label htmlFor="bic" disabled>BIC (filled from the IBAN)</el-label>
<el-input value="DEUTDEFF" disabled inputId="bic" />`;

  protected readonly variantsCode = `<el-label variant="default">Billing email</el-label>
<el-label variant="muted">Purchase order (optional)</el-label>
<el-label variant="error">VAT number</el-label>`;

  protected readonly scopedTokensCode = `.settings-form {
  --el-color-on-surface-variant: #475569;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'htmlFor',
      type: 'string',
      default: "''",
      description: 'id of the native field this label names (the field\'s inputId).',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description:
        'Shows a red asterisk, hidden from screen readers. Set required on the field too.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Dims the label to match a disabled field. Styling only.',
    },
    {
      name: 'variant',
      type: "'default' | 'muted' | 'error'",
      default: "'default'",
      description: 'Text colour: on-surface, on-surface-variant or error.',
    },
  ];
}
