import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTour, ElTourStep, ElTourTarget } from '@ng-elemental/ui/tour/tour';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const SEEN_KEY = 'ng-elemental-docs-invoice-tour';

function readSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === 'yes';
  } catch {
    return false;
  }
}

@Component({
  selector: 'app-tour-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElTour,
    ElTourStep,
    ElTourTarget,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tour-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  styles: `
    .docs-tour-editor {
      display: grid;
      gap: var(--el-space-4);
      width: 100%;
      max-width: 32rem;
    }

    .docs-tour-editor__head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-2);
    }

    .docs-tour-editor__field {
      display: grid;
      gap: var(--el-space-1);
      font-size: 0.875rem;
    }

    .docs-tour-editor__value {
      padding: var(--el-space-2) var(--el-space-3);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
    }

    .docs-tour-editor__lines {
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 0.875rem;

      li {
        display: flex;
        justify-content: space-between;
        gap: var(--el-space-4);
        padding: var(--el-space-2) 0;
        border-bottom: var(--el-border-width) solid
          var(--el-color-outline-variant);
      }
    }

    .docs-tour-editor__foot {
      display: flex;
      justify-content: flex-end;
      gap: var(--el-space-2);
    }

    .docs-tour-editor__note {
      margin: 0;
      color: var(--el-color-on-surface-variant);
      font-size: 0.8125rem;
    }
  `,
})
export class TourDocPage {
  protected readonly installTab = signal('cli');
  protected readonly seen = signal(readSeen());

  protected markSeen(): void {
    this.seen.set(true);
    try {
      localStorage.setItem(SEEN_KEY, 'yes');
    } catch {
      // Storage can be blocked; the tour then offers itself again next visit.
    }
  }

  protected forget(): void {
    this.seen.set(false);
    try {
      localStorage.removeItem(SEEN_KEY);
    } catch {
      // Nothing saved, nothing to remove.
    }
  }

  protected readonly addCode = `npx @ng-elemental/cli add tour`;

  protected readonly manualFilesCode = `ui/tour/tour.ts
ui/tour/tour.html
ui/tour/tour.scss
ui/popover/popover-position.ts   (placement and flip logic)
ui/motion/                       (reduced motion)
ui/button/`;

  protected readonly importSnippet = `import { ElTour, ElTourStep, ElTourTarget } from './ui/tour/tour';`;

  protected readonly usageSnippet = `<button elTourTarget="export">Export</button>

<el-tour #tour ariaLabel="Reports tour">
  <el-tour-step target="export" title="Export a report">CSV or PDF, for the date range you picked.</el-tour-step>
</el-tour>

<button (click)="tour.start()">Show me around</button>`;

  protected readonly heroCode = `<el-input elTourTarget="customer" … />
<ul elTourTarget="lines">…</ul>
<el-button elTourTarget="discount" variant="ghost">Add discount</el-button>
<el-button elTourTarget="send">Send invoice</el-button>

<el-tour #tour ariaLabel="Invoice editor tour" (finished)="markSeen()" (skipped)="markSeen()">
  <el-tour-step target="customer" title="Pick the customer">
    Their address and payment terms fill in from the customer record.
  </el-tour-step>
  <el-tour-step target="lines" title="Check the line items" placement="end">
    Seats and usage come from the subscription. Click a line to change it.
  </el-tour-step>
  <el-tour-step target="discount" title="Give a discount">
    A percentage or a fixed amount, shown as its own line on the invoice.
  </el-tour-step>
  <el-tour-step target="send" title="Send it" placement="top">
    The customer gets a link to pay by card or bank transfer.
  </el-tour-step>
</el-tour>

@if (!seen()) {
  <el-button variant="secondary" (click)="tour.start()">Show me around</el-button>
}`;

  protected readonly rememberCode = `seen = signal(localStorage.getItem('invoice-tour') === 'yes');

markSeen() {
  this.seen.set(true);
  localStorage.setItem('invoice-tour', 'yes');
}

// Start it once the page has rendered, for people who have not seen it
afterNextRender(() => {
  if (!this.seen()) this.tour().start();
});`;

  protected readonly scopedTokensCode = `.onboarding {
  --el-color-primary: var(--brand-600); /* highlight ring and Next button */
  --el-radius-lg: 0.75rem; /* card corners */
}`;

  protected readonly tourProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Tour'",
      description:
        'Names the card with the step title: "Invoice editor tour: Pick the customer".',
    },
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Two-way with [(open)]. start() opens it at the first step.',
    },
    {
      name: 'step',
      type: 'number',
      default: '0',
      description:
        'Index of the step being shown, counting every el-tour-step. Two-way with [(step)].',
    },
    {
      name: 'backdrop',
      type: 'boolean',
      default: 'true',
      description:
        'Dims the page around the target. The page under it still takes clicks.',
    },
    {
      name: 'nextLabel, backLabel, doneLabel, skipLabel',
      type: 'string',
      default: "'Next', 'Back', 'Done', 'Skip tour'",
      description: 'Button text, for other languages.',
    },
  ];

  protected readonly stepProps: PropDefinition[] = [
    {
      name: 'target',
      type: 'string',
      default: 'required',
      description:
        'The name given to elTourTarget on the element this step points at.',
    },
    {
      name: 'title',
      type: 'string',
      default: 'required',
      description: 'Heading of the card.',
    },
    {
      name: 'placement',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'bottom'",
      description:
        'Side of the target for the card. Flips when there is no room; start and end follow RTL, and move below the target on screens too narrow for a card beside it.',
    },
  ];
}
