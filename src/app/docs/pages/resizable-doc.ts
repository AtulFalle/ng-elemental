import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElResizable,
  ElResizableHandle,
  ElResizablePanel,
} from '@ng-elemental/ui/resizable/resizable';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';
import { ScrollFocus } from '../ui/scroll-focus';

@Component({
  selector: 'app-resizable-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElResizable,
    ElResizableHandle,
    ElResizablePanel,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
    ScrollFocus,
  ],
  templateUrl: './resizable-doc.html',
  styleUrl: './page.scss',
  styles: `
    .frame {
      height: 15rem;
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      overflow: hidden;
      font-size: 0.8125rem;
    }

    .frame--low {
      height: 9rem;
      min-height: 0;
    }

    .frame--tall {
      height: 20rem;
    }

    .fill {
      flex: 1;
    }

    .pane {
      box-sizing: border-box;
      flex: 1;
      margin: 0;
      padding: var(--el-space-4);
      overflow: auto;
    }

    .pane p {
      margin: var(--el-space-2) 0 0;
    }

    .pane--muted {
      background: var(--el-color-surface-container-low);
    }

    .pane--center {
      display: grid;
      place-items: center;
    }

    .pane--list,
    .pane--files {
      display: grid;
      align-content: start;
      gap: var(--el-space-3);
      list-style: none;
    }

    .pane--list li {
      display: grid;
    }

    .pane--list span {
      color: var(--el-color-on-surface-variant);
    }

    .pane--files li {
      overflow: hidden;
      font-family: var(--el-font-mono);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .pane--code {
      font-family: var(--el-font-mono);
    }

    .pane--code div {
      padding: var(--el-space-1);
    }

    .removed {
      background: var(--el-color-error-container);
      color: var(--el-color-on-error-container);
    }

    .added {
      background: var(--el-color-success-container);
      color: var(--el-color-on-success-container);
    }

    .grip {
      width: 0.375rem;
      height: 2rem;
      border-radius: var(--el-radius-full);
      background: var(--el-color-outline);
    }
  `,
})
export class ResizableDocPage {
  protected readonly installTab = signal('cli');

  protected readonly tickets = [
    { id: 'SUP-1042', subject: 'Card charged twice' },
    { id: 'SUP-1043', subject: 'Invoice without VAT number' },
    { id: 'SUP-1045', subject: 'Cannot invite a colleague' },
  ];
  protected readonly changedFiles = [
    'cart.ts',
    'cart.spec.ts',
    'payment-form.html',
    'money.ts',
  ];

  protected readonly addCode = `npx @ng-elemental/cli add resizable`;

  protected readonly manualFilesCode = `ui/resizable/resizable.ts
ui/resizable/resizable.html
ui/resizable/resizable.scss
ui/resizable/resizable-panel.ts
ui/resizable/resizable-panel.html
ui/resizable/resizable-panel.scss
ui/resizable/resizable-handle.ts
ui/resizable/resizable-handle.html
ui/resizable/resizable-handle.scss
ui/resizable/resizable.token.ts
ui/resizable/resizable-utils.ts`;

  protected readonly importSnippet = `import { ElResizable, ElResizableHandle, ElResizablePanel } from './ui/resizable/resizable';`;

  protected readonly usageSnippet = `<el-resizable style="height: 20rem">
  <el-resizable-panel [defaultSize]="30">…</el-resizable-panel>
  <el-resizable-handle ariaLabel="Width of the list" />
  <el-resizable-panel>…</el-resizable-panel>
</el-resizable>`;

  protected readonly heroCode = `<el-resizable class="inbox">
  <el-resizable-panel [defaultSize]="38" [min]="25" [max]="60">
    <ul>
      @for (ticket of tickets; track ticket.id) {
        <li>{{ ticket.id }} {{ ticket.subject }}</li>
      }
    </ul>
  </el-resizable-panel>
  <el-resizable-handle ariaLabel="Width of the ticket list" />
  <el-resizable-panel [min]="30">
    <article>…</article>
  </el-resizable-panel>
</el-resizable>`;

  protected readonly limitCode = `<el-resizable>
  <el-resizable-panel [defaultSize]="40" [min]="25" [max]="60">…</el-resizable-panel>
  <el-resizable-handle ariaLabel="Width of the first pane" />
  <el-resizable-panel [min]="40">…</el-resizable-panel>
</el-resizable>`;

  protected readonly nestedCode = `<el-resizable style="height: 24rem">
  <el-resizable-panel [defaultSize]="30" [min]="20" [max]="45">
    <nav aria-label="Changed files">…</nav>
  </el-resizable-panel>
  <el-resizable-handle ariaLabel="Width of the file list" />
  <el-resizable-panel [min]="40">
    <el-resizable orientation="vertical" style="flex: 1">
      <el-resizable-panel [defaultSize]="60" [min]="30">…</el-resizable-panel>
      <el-resizable-handle ariaLabel="Height of the comments" />
      <el-resizable-panel [min]="20">…</el-resizable-panel>
    </el-resizable>
  </el-resizable-panel>
</el-resizable>`;

  protected readonly gripCode = `<el-resizable-handle ariaLabel="Compare before and after">
  <span class="grip"></span>
</el-resizable-handle>

/* styles */
.grip {
  width: 0.375rem;
  height: 2rem;
  border-radius: var(--el-radius-full);
  background: var(--el-color-outline);
}`;

  protected readonly scopedTokensCode = `.review-layout {
  --el-color-outline-variant: var(--el-color-outline);
}`;

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Panes side by side, or on top of each other.',
    },
  ];

  protected readonly panelProps: PropDefinition[] = [
    {
      name: 'defaultSize',
      type: 'number',
      default: 'equal share',
      description: 'Size at the start, in percent of the group.',
    },
    {
      name: 'min',
      type: 'number',
      default: '10',
      description: 'Smallest size in percent.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'Largest size in percent.',
    },
  ];

  protected readonly handleProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Resize'",
      description: 'Name for screen readers. Say what is being resized.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Locks the split and takes the handle out of the tab order.',
    },
  ];
}
