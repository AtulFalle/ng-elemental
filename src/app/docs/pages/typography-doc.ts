import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../ui/code-block';

interface TextStyle {
  className: string;
  size: string;
  sample: string;
}

@Component({
  selector: 'app-typography-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, RouterLink],
  templateUrl: './typography-doc.html',
  styleUrls: ['./page.scss', './guide.scss', './typography-doc.scss'],
})
export class TypographyDocPage {
  /** Sizes mirror the --el-text-*-size tokens in tokens.scss. */
  protected readonly styles: TextStyle[] = [
    { className: 'el-text-h1', size: '3rem', sample: 'Invoices' },
    { className: 'el-text-h2', size: '1.875rem', sample: 'Overdue this month' },
    { className: 'el-text-h3', size: '1.5rem', sample: 'Payment terms' },
    { className: 'el-text-h4', size: '1.25rem', sample: 'Late fees' },
    {
      className: 'el-text-lead',
      size: '1.25rem',
      sample: 'Send, track and reconcile invoices from one list.',
    },
    {
      className: 'el-text-p',
      size: '1rem',
      sample:
        'Invoices are due 30 days after the issue date unless the customer has other terms.',
    },
    {
      className: 'el-text-large',
      size: '1.125rem',
      sample: '€4,280.00 outstanding',
    },
    {
      className: 'el-text-small',
      size: '0.875rem',
      sample: 'Last synced 4 minutes ago',
    },
    {
      className: 'el-text-muted',
      size: '0.875rem',
      sample: 'No reminders scheduled.',
    },
  ];

  protected readonly importCode = `// src/styles.scss
@use './app/ui/theme/tokens';
@use './app/ui/theme/typography';`;

  protected readonly useCode = `<h1 class="el-text-h1">Invoices</h1>
<p class="el-text-lead">Send, track and reconcile invoices from one list.</p>
<p class="el-text-p">
  Run <code class="el-text-inline-code">npm run sync</code> to pull payments.
</p>`;

  protected readonly scaleCode = `// src/styles.scss, after the @use lines
:root {
  --el-text-h1-size: 2.25rem;
  --el-text-h1-line-height: 1.1;
}`;

  protected readonly fontCode = `:root {
  --el-font-sans: 'IBM Plex Sans', system-ui, sans-serif;
  --el-font-mono: 'IBM Plex Mono', ui-monospace, monospace;
}`;

  protected readonly headingFontCode = `:root {
  --el-font-heading: 'Source Serif 4', Georgia, serif;
}

/* Only this panel uses another font */
.report-panel {
  --el-font-sans: 'IBM Plex Sans', system-ui, sans-serif;
}`;
}
