import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElSnackbar, type ElSnackbarColor } from '@ng-elemental/ui/snackbar/snackbar';
import { ElSnackbarService } from '@ng-elemental/ui/snackbar/snackbar.service';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-snackbar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElSnackbar,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './snackbar-doc.html',
  styleUrl: './page.scss',
})
export class SnackbarDocPage {
  private readonly snackbar = inject(ElSnackbarService);

  protected readonly installTab = signal('cli');
  protected readonly open = signal(false);
  protected readonly colorOpen = signal(false);
  protected readonly color = signal<ElSnackbarColor>('success');
  protected readonly bulkOpen = signal(false);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button
npx @ng-elemental/cli add snackbar`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button`;

  protected readonly manualFilesCode = `ui/snackbar/snackbar.ts
ui/snackbar/snackbar.html
ui/snackbar/snackbar.scss
ui/snackbar/snackbar.service.ts
ui/snackbar/snackbar-ref.ts`;

  protected readonly importSnippet = `import { ElSnackbar } from './ui/snackbar/snackbar';
import { ElSnackbarService } from './ui/snackbar/snackbar.service';`;

  protected readonly usageSnippet = `<el-snackbar [(open)]="open" message="File deleted" action="Undo"
  (actionClick)="undo()" />

this.snackbar.open('Saved', { color: 'success' });`;

  protected readonly defaultCode = `<el-button (click)="open.set(true)">Show snackbar</el-button>
<el-snackbar
  [open]="open()"
  (openChange)="open.set($event)"
  message="File deleted"
  action="Undo"
/>`;

  protected readonly bulkCode = `<el-snackbar [open]="open()" message="3 selected" [duration]="0">
  <div elSnackbarActions>
    <el-button variant="ghost" size="sm">Move</el-button>
    <el-button variant="ghost" size="sm">Delete</el-button>
  </div>
</el-snackbar>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-inverse-surface: #322f35;
  --el-color-inverse-on-surface: #f5eff7;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Open state. Bind [(open)] to control it.',
    },
    {
      name: 'message',
      type: 'string',
      default: "''",
      description: 'Text shown in the bar.',
    },
    {
      name: 'action',
      type: 'string',
      default: "''",
      description: 'Optional built-in action label. Emits actionClick then dismisses. Prefer elSnackbarActions for more than one control.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Semantic tone. Error uses role="alert".',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Auto-dismiss ms. 0 stays until dismissed.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Shows a close button.',
    },
    {
      name: 'position',
      type: "'bottom' | 'top'",
      default: "'bottom'",
      description: 'Fixed edge of the viewport.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'message',
      type: 'string',
      default: '—',
      description: 'First argument to open().',
    },
    {
      name: 'action',
      type: 'string',
      default: "''",
      description: 'Optional action label.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Same colors as el-snackbar.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Auto-dismiss ms. 0 is sticky.',
    },
    {
      name: 'position',
      type: "'bottom' | 'top'",
      default: "'bottom'",
      description: 'Fixed edge of the viewport.',
    },
  ];

  protected showColor(color: ElSnackbarColor): void {
    this.color.set(color);
    this.colorOpen.set(true);
  }

  protected showService(): void {
    this.snackbar.open('File deleted', { action: 'Undo' });
  }
}
