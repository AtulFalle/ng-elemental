import { RouterLink } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElCodeBlock,
  type ElCodeHighlighter,
} from '@ng-elemental/ui/code-block/code-block';
import {
  elIconDatabase,
  elIconFileText,
  elIconSearch,
  elIconSend,
} from '@ng-elemental/ui/icon/icons';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTrace } from '@ng-elemental/ui/trace/trace';
import {
  ElTraceStep,
  ElTraceStepDetail,
} from '@ng-elemental/ui/trace/trace-step';
import type { ElTraceStatus } from '@ng-elemental/ui/trace/trace';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { highlight } from '../ui/highlight';
import { PropsTable } from '../ui/props-table';

interface RunStep {
  readonly label: string;
  readonly status: ElTraceStatus;
  readonly duration: number | null;
}

const RUN: readonly { label: string; ms: number }[] = [
  { label: 'Read ticket #4821', ms: 600 },
  { label: 'Search charges for order 4821', ms: 1400 },
  { label: 'Check the refund policy', ms: 1100 },
  { label: 'Refund the second charge', ms: 900 },
];

const QUERY = `SELECT id, amount, created_at
FROM charges
WHERE order_id = 4821;`;

const POLICY =
  'A duplicate charge is refunded in full to the card it came from. No approval is needed under €500.';

@Component({
  selector: 'app-trace-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCodeBlock,
    ElTrace,
    ElTraceStep,
    ElTraceStepDetail,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './trace-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class TraceDocPage {
  protected readonly installTab = signal('cli');
  protected readonly icons = {
    file: elIconFileText,
    db: elIconDatabase,
    search: elIconSearch,
    send: elIconSend,
  };
  protected readonly query = QUERY;
  protected readonly policy = POLICY;

  protected readonly highlighter: ElCodeHighlighter = (code, language) =>
    highlight(code, language).map((token) =>
      token.kind === 'plain' ? { text: token.text } : token,
    );

  protected readonly run = signal<readonly RunStep[]>(
    RUN.map((step) => ({ label: step.label, status: 'done', duration: step.ms })),
  );
  protected readonly running = signal(false);
  protected readonly folded = signal(true);
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected startRun(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.running.set(true);
    this.run.set(RUN.map((step) => ({ label: step.label, status: 'pending', duration: null })));
    let at = 0;
    RUN.forEach((step, index) => {
      this.timers.push(
        setTimeout(() => this.setStep(index, 'running', null), at),
      );
      at += step.ms;
      this.timers.push(
        setTimeout(() => {
          this.setStep(index, 'done', step.ms);
          if (index === RUN.length - 1) {
            this.running.set(false);
          }
        }, at),
      );
    });
  }

  private setStep(index: number, status: ElTraceStatus, duration: number | null): void {
    this.run.update((steps) =>
      steps.map((step, i) => (i === index ? { ...step, status, duration } : step)),
    );
  }

  protected readonly heroCode = `<el-trace ariaLabel="Agent steps">
  <el-trace-step label="Read ticket #4821" description="Maya Lindqvist: charged twice for INV-2041" [icon]="fileIcon" [duration]="420" />
  <el-trace-step label="Search charges for order 4821" [icon]="dbIcon" [duration]="1400">
    <ng-template elTraceStepDetail>
      <el-code-block language="sql" [code]="query" />
    </ng-template>
  </el-trace-step>
  <el-trace-step label="Check the refund policy" status="running" />
  <el-trace-step label="Refund the second charge" status="pending" />
</el-trace>`;

  protected readonly addCode = `npx @ng-elemental/cli add trace`;

  protected readonly manualFilesCode = `ui/trace/trace.ts
ui/trace/trace.html
ui/trace/trace.scss
ui/trace/trace-step.ts
ui/trace/trace-step.html
ui/trace/trace-step.scss
ui/trace/trace.token.ts
ui/icon, ui/loader, ui/shiny-text and ui/motion`;

  protected readonly importSnippet = `import { ElTrace } from './ui/trace/trace';
import { ElTraceStep, ElTraceStepDetail } from './ui/trace/trace-step';`;

  protected readonly usageSnippet = `<el-trace ariaLabel="Agent steps">
  <el-trace-step label="Read ticket #4821" />
  <el-trace-step label="Search charges" status="running" />
</el-trace>`;

  protected readonly liveCode = `<el-trace ariaLabel="Agent steps">
  @for (step of steps(); track step.id) {
    <el-trace-step [label]="step.label" [status]="step.status" [duration]="step.ms" />
  }
</el-trace>

// component: update a step's status as events arrive from the agent
onStepEvent(event: { id: string; status: ElTraceStatus; ms?: number }) {
  this.steps.update((steps) =>
    steps.map((s) => (s.id === event.id ? { ...s, status: event.status, ms: event.ms } : s)),
  );
}`;

  protected readonly summaryCode = `<el-trace summary="Ran 4 steps in 4 s" [(collapsed)]="folded">
  <el-trace-step label="Read ticket #4821" [duration]="600" />
  …
</el-trace>`;

  protected readonly nestedCode = `<el-trace-step label="Looked through 3 sources" [duration]="5200">
  <ng-template elTraceStepDetail>
    <el-trace ariaLabel="Sources">
      <el-trace-step label="Billing history" [duration]="1800" />
      <el-trace-step label="Refund policy, section 4" [duration]="2100">
        <ng-template elTraceStepDetail>
          <p>{{ policy }}</p>
        </ng-template>
      </el-trace-step>
      <el-trace-step label="Card network rules" status="error" description="The page timed out after 10 s" />
    </el-trace>
  </ng-template>
</el-trace-step>`;

  protected readonly actionsCode = `<el-trace-step label="Ran the test suite" status="error" description="3 of 214 tests failed" [duration]="48000">
  <el-button size="sm" variant="ghost" (click)="logDialog.open()">Open log</el-button>
</el-trace-step>
<el-trace-step label="Opened pull request #312">
  <a href="/pulls/312">View</a>
</el-trace-step>`;

  protected readonly traceProps: PropDefinition[] = [
    { name: 'ariaLabel', type: 'string', default: "''", description: 'Names the list, such as "Agent steps". Falls back to summary.' },
    { name: 'summary', type: 'string', default: "''", description: 'A line such as "Ran 6 steps in 14 s" that folds the list behind it. Without it the list is always shown.' },
    { name: 'collapsed', type: 'boolean (model)', default: 'false', description: 'Folds the list behind summary. Two-way: [(collapsed)].' },
    { name: 'statusLabels', type: 'ElTraceStatusLabels', default: 'Pending, Running, Done, Failed', description: 'Words for each status, read out after the label. Pass your own to translate.' },
  ];

  protected readonly stepProps: PropDefinition[] = [
    { name: 'label', type: 'string', default: 'required', description: 'What the step does.' },
    { name: 'status', type: "'pending' | 'running' | 'done' | 'error'", default: "'done'", description: 'Sets the marker. running shimmers the label; running and error also show the word.' },
    { name: 'description', type: 'string', default: "''", description: 'One line under the label, such as the query or the error.' },
    { name: 'icon', type: 'ElIconSource', default: '—', description: 'Shown before the label.' },
    { name: 'duration', type: 'number | string | null', default: 'null', description: 'Milliseconds, shown as 420 ms, 1.4 s or 2 min 5 s, or your own text.' },
    { name: 'open', type: 'boolean (model)', default: 'false', description: 'Shows the detail. Only steps with an elTraceStepDetail template open.' },
  ];
}
