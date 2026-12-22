import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTooltip } from '@ng-elemental/ui/tooltip/tooltip';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';

interface PreviewFont {
  value: string;
  label: string;
  /** Fonts every system has, so the preview needs no download. */
  stack: string;
}

const PREVIEW_FONTS: readonly PreviewFont[] = [
  {
    value: 'inter',
    label: 'Inter',
    stack: "'Inter', ui-sans-serif, system-ui, sans-serif",
  },
  {
    value: 'serif',
    label: 'Serif',
    stack: "Georgia, 'Times New Roman', serif",
  },
  {
    value: 'mono',
    label: 'Monospace',
    stack: "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace",
  },
];

@Component({
  selector: 'app-fonts-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    DocsExample,
    ElButton,
    ElCard,
    ElChip,
    ElInput,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTooltip,
    RouterLink,
  ],
  templateUrl: './fonts-doc.html',
  styleUrls: ['./page.scss', './guide.scss', './fonts-doc.scss'],
})
export class FontsDocPage {
  protected readonly previewFonts = PREVIEW_FONTS;
  protected readonly previewFont = signal('serif');

  protected readonly previewStack = computed(
    () =>
      PREVIEW_FONTS.find((font) => font.value === this.previewFont())?.stack ??
      PREVIEW_FONTS[0].stack,
  );

  protected readonly previewCode = computed(
    () => `/* src/styles.scss, after the @use lines */
:root {
  --el-font-sans: ${this.previewStack()};
}`,
  );

  protected setPreviewFont(value: string): void {
    if (PREVIEW_FONTS.some((font) => font.value === value)) {
      this.previewFont.set(value);
    }
  }

  protected readonly localFileCode = `/* src/styles.scss, after the @use lines */
@font-face {
  font-family: 'Source Serif 4';
  src: url('/fonts/source-serif-4-latin-wght-normal.woff2') format('woff2');
  font-weight: 200 900;
  font-style: normal;
  font-display: swap;
}

:root {
  --el-font-sans: 'Source Serif 4', Georgia, serif;
}`;

  protected readonly npmInstallCode = `npm install @fontsource-variable/source-serif-4`;

  protected readonly npmStylesCode = `// angular.json (or project.json), in the build options
"styles": [
  "node_modules/@fontsource-variable/source-serif-4/index.css",
  "src/styles.scss"
]`;

  protected readonly npmTokenCode = `:root {
  --el-font-sans: 'Source Serif 4 Variable', Georgia, serif;
}`;

  protected readonly hostedLinkCode = `<!-- src/index.html, in <head> -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"
/>`;

  protected readonly hostedTokenCode = `:root {
  --el-font-sans: 'IBM Plex Sans', system-ui, sans-serif;
}`;

  protected readonly headingCode = `:root {
  --el-font-heading: Georgia, 'Times New Roman', serif;
}`;

  protected readonly scopedCode = `<el-card class="receipt">…</el-card>

/* The receipt's styles */
.receipt {
  --el-font-sans: var(--el-font-mono);
}`;

  protected readonly overlayCode = `/* Reaches tooltips, snackbars and service-opened dialogs */
:root {
  --el-font-sans: Georgia, serif;
}

/* Reaches only what renders inside .report */
.report {
  --el-font-sans: Georgia, serif;
}`;
}
