import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import {
  ElCodeBlock,
  type ElCodeHighlighter,
} from '@ng-elemental/ui/code-block/code-block';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import {
  ElToolCall,
  ElToolCallInput,
  ElToolCallOutput,
  type ElToolCallState,
} from '@ng-elemental/ui/tool-call/tool-call';
import { ElButton } from '@ng-elemental/ui/button/button';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { highlight } from '../ui/highlight';
import { PropsTable } from '../ui/props-table';

const QUERY_ARGS = `{
  "query": "SELECT id, amount FROM charges WHERE order_id = 4821"
}`;
const QUERY_RESULT = `[
  { "id": "ch_7731a", "amount": 4900 },
  { "id": "ch_7731b", "amount": 4900 }
]`;
const REFUND_ARGS = `{
  "charge": "ch_7731b",
  "amount": 4900,
  "reason": "duplicate"
}`;
const REFUND_RESULT = `{ "refund": "re_5120", "status": "pending" }`;

@Component({
  selector: 'app-tool-call-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElCodeBlock,
    ElToolCall,
    ElToolCallInput,
    ElToolCallOutput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tool-call-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ToolCallDocPage {
  protected readonly installTab = signal('cli');
  protected readonly queryArgs = QUERY_ARGS;
  protected readonly queryResult = QUERY_RESULT;
  protected readonly refundArgs = REFUND_ARGS;

  protected readonly highlighter: ElCodeHighlighter = (code, language) =>
    highlight(code, language).map((token) =>
      token.kind === 'plain' ? { text: token.text } : token,
    );

  protected readonly refundState = signal<ElToolCallState>('awaiting-approval');
  protected readonly refundResult = signal('');
  protected readonly refundDuration = signal<number | null>(null);
  protected readonly lastReason = signal('');
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected approveRefund(reason: string): void {
    this.lastReason.set(reason);
    this.refundState.set('running');
    this.timer = setTimeout(() => {
      this.refundResult.set(REFUND_RESULT);
      this.refundDuration.set(900);
      this.refundState.set('done');
    }, 1200);
  }

  protected denyRefund(reason: string): void {
    this.lastReason.set(reason);
    this.refundState.set('denied');
  }

  protected resetRefund(): void {
    clearTimeout(this.timer);
    this.refundResult.set('');
    this.refundDuration.set(null);
    this.lastReason.set('');
    this.refundState.set('awaiting-approval');
  }

  protected readonly heroCode = `<el-tool-call name="run_sql" state="done" [duration]="1400" [open]="true">
  <el-code-block elToolCallInput language="json" [code]="args" />
  <el-code-block elToolCallOutput language="json" [code]="result" />
</el-tool-call>`;

  protected readonly addCode = `npx @ng-elemental/cli add tool-call`;

  protected readonly manualFilesCode = `ui/tool-call/tool-call.ts
ui/tool-call/tool-call.html
ui/tool-call/tool-call.scss
ui/badge, ui/button, ui/icon, ui/loader, ui/trace and ui/motion`;

  protected readonly importSnippet = `import { ElToolCall, ElToolCallInput, ElToolCallOutput } from './ui/tool-call/tool-call';`;

  protected readonly usageSnippet = `<el-tool-call name="run_sql" [state]="call().state">
  <el-code-block elToolCallInput language="json" [code]="call().args" />
  <el-code-block elToolCallOutput language="json" [code]="call().result" />
</el-tool-call>`;

  protected readonly approvalCode = `<el-tool-call
  name="refund_charge"
  [state]="state()"
  [duration]="duration()"
  reason
  (approve)="approve($event)"
  (deny)="deny($event)"
>
  <el-code-block elToolCallInput language="json" [code]="args" />
  @if (result()) {
    <el-code-block elToolCallOutput language="json" [code]="result()" />
  }
</el-tool-call>

// component: the reason is '' when the reader left the field empty
approve(reason: string) {
  this.state.set('running');
  this.agent.approve(this.callId, reason);
}`;

  protected readonly errorCode = `<el-tool-call name="run_sql" state="error" [duration]="10000">
  <el-code-block elToolCallInput language="json" [code]="args" />
  <p elToolCallOutput>Timed out after 10 s: the billing database did not answer.</p>
</el-tool-call>`;

  protected readonly props: PropDefinition[] = [
    { name: 'name', type: 'string', default: 'required', description: 'The tool name, such as run_sql. Shown in the mono font and used in the button names.' },
    { name: 'state', type: "'pending' | 'awaiting-approval' | 'running' | 'done' | 'error' | 'denied'", default: "'pending'", description: 'Sets the badge. awaiting-approval shows Approve and Deny.' },
    { name: 'duration', type: 'number | string | null', default: 'null', description: 'Milliseconds, shown as 420 ms or 1.4 s, or your own text.' },
    { name: 'open', type: 'boolean (model)', default: 'open unless done', description: 'Shows the input and output. Folds once when state becomes done, unless the reader toggled it.' },
    { name: 'reason', type: 'boolean', default: 'false', description: 'Shows a reason field next to Approve and Deny.' },
    { name: 'reasonLabel', type: 'string', default: "'Reason (optional)'", description: 'Label of the reason field.' },
    { name: 'approveLabel / denyLabel', type: 'string', default: "'Approve' / 'Deny'", description: 'Button text. The accessible name adds the tool name.' },
    { name: 'stateLabels', type: 'ElToolCallStateLabels', default: 'English', description: 'Words for each state in the badge and the announcement.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'approve', type: 'string', default: '—', description: 'The reader pressed Approve. Emits the reason, or an empty string.' },
    { name: 'deny', type: 'string', default: '—', description: 'The reader pressed Deny. Emits the reason, or an empty string.' },
  ];
}
