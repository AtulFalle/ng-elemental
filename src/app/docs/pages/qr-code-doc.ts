import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  byteCapacity,
  ElQrCode,
  encodeQr,
  type ElQrErrorLevel,
} from '@ng-elemental/ui/qr-code/qr-code';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: a link to a fictional ticket. */
const TICKET_URL = 'https://example.com/tickets/2049?seat=14C';

/** Sample data: a made-up mark, inline so the page loads no image file. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#171717"/><path d="M11 27V13h11v4h-7v2h6v4h-6v4z" fill="#fafafa"/><circle cx="28" cy="25" r="3" fill="#fafafa"/></svg>',
)}`;

const LEVELS: readonly ElQrErrorLevel[] = ['L', 'M', 'Q', 'H'];

@Component({
  selector: 'app-qr-code-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElQrCode,
    ElField,
    ElInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './qr-code-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class QrCodeDocPage {
  protected readonly installTab = signal('cli');
  protected readonly ticketUrl = TICKET_URL;
  protected readonly logo = LOGO;
  protected readonly colors = [
    'neutral',
    'primary',
    'info',
    'success',
    'error',
  ] as const;

  /** Size of the ticket link at each level, from the encoder itself. */
  protected readonly levels = LEVELS.map((level) => {
    const code = encodeQr(TICKET_URL, { errorLevel: level });
    return { level, version: code.version, size: code.size };
  });
  protected readonly maxBytesM = byteCapacity(40, 'M');
  protected readonly maxBytesL = byteCapacity(40, 'L');

  protected readonly text = signal('Table 12, Harbour Street Café');
  protected readonly textInfo = computed(() => {
    const text = this.text();
    if (!text) {
      return 'Type something to encode.';
    }
    const bytes = new TextEncoder().encode(text).length;
    try {
      const code = encodeQr(text);
      return `${bytes} bytes: version ${code.version}, ${code.size} × ${code.size} modules, mask ${code.mask}.`;
    } catch {
      return `${bytes} bytes: more than the ${this.maxBytesM} a code holds at level M.`;
    }
  });

  protected readonly heroCode = `<el-qr-code value="${TICKET_URL}" />`;

  protected readonly addCode = `npx @ng-elemental/cli add qr-code`;

  protected readonly manualFilesCode = `ui/qr-code/qr-code.ts
ui/qr-code/qr-code.html
ui/qr-code/qr-code.scss
ui/qr-code/qr-encode.ts`;

  protected readonly importSnippet = `import { ElQrCode } from './ui/qr-code/qr-code';`;

  protected readonly usageSnippet = `<el-qr-code [value]="shareUrl()" />`;

  protected readonly liveCode = `<el-field label="Text to encode">
  <el-input [(value)]="text" />
</el-field>
<el-qr-code [value]="text()" [size]="176" />`;

  protected readonly levelsCode = `<el-qr-code [value]="url" errorLevel="L" />
<el-qr-code [value]="url" errorLevel="M" />
<el-qr-code [value]="url" errorLevel="Q" />
<el-qr-code [value]="url" errorLevel="H" />`;

  protected readonly imageCode = `<el-qr-code
  value="https://example.com/download"
  image="/logo.svg"
  [size]="200"
/>`;

  protected readonly toneCode = `<el-qr-code [value]="url" />
<el-qr-code [value]="url" tone="theme" />`;

  protected readonly colorsCode = `<el-qr-code [value]="url" color="primary" />
<el-qr-code [value]="url" color="info" />`;

  protected readonly encodeCode = `import { encodeQr } from './ui/qr-code/qr-encode';

const code = encodeQr('https://example.com', { errorLevel: 'Q' });
code.version; // 2
code.modules[0][0]; // true: the top-left module is dark`;

  protected readonly tokensCode = `.ticket el-qr-code {
  --el-color-on-surface: #0b3d2e;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'The text to encode, written as UTF-8 bytes. An empty string shows a dashed box of the same size instead of a code.',
    },
    {
      name: 'errorLevel',
      type: "'L' | 'M' | 'Q' | 'H' | undefined",
      default: 'undefined',
      description:
        'Share of the code that can be lost and still read: about 7, 15, 25 or 30%. Unset means M, or H when image is set.',
    },
    {
      name: 'size',
      type: 'number',
      default: '160',
      description:
        'Width and height in CSS pixels, quiet zone included. The code shrinks to fit a narrower container.',
    },
    {
      name: 'margin',
      type: 'number',
      default: '4',
      description:
        'The light border around the code, in modules. Readers expect 4.',
    },
    {
      name: 'color',
      type: "'neutral' | 'primary' | 'info' | 'success' | 'error'",
      default: "'neutral'",
      description:
        'Colour role of the dark modules. neutral is --el-color-on-surface.',
    },
    {
      name: 'tone',
      type: "'light' | 'theme'",
      default: "'light'",
      description:
        'light keeps dark modules on a light tile in dark mode too. theme follows the page.',
    },
    {
      name: 'image',
      type: 'string',
      default: "''",
      description:
        'URL of an image for the middle, such as a logo. The modules under it are left out.',
    },
    {
      name: 'imageSize',
      type: 'number',
      default: '0.22',
      description:
        'Width of the image as a share of the code, kept between 0.1 and 0.3 and rounded to whole modules.',
    },
    {
      name: 'minVersion',
      type: 'number',
      default: '1',
      description:
        'Smallest version, 1 to 40. Use it to keep codes of different texts the same size. A longer text still gets a larger version.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Accessible name of the code. Unset, it is "QR code: " followed by the value.',
    },
  ];
}
