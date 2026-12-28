import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../ui/code-block';
import { DocsPager } from '../ui/docs-pager';

/** Guide: which agent UI piece to use when, streaming, approval and accessibility. */
@Component({
  selector: 'app-agent-ui-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CodeBlock, DocsPager],
  templateUrl: './agent-ui-doc.html',
  styleUrls: ['./page.scss'],
})
export class AgentUiDocPage {
  protected readonly pieces = [
    {
      when: 'Show the conversation',
      use: 'Chat list and messages',
      path: '/docs/components/chat',
      name: 'el-chat-list, el-chat-message',
    },
    {
      when: 'Let people write and send',
      use: 'Chat input',
      path: '/docs/components/chat',
      name: 'el-chat-input',
    },
    {
      when: 'Render what the model writes',
      use: 'Markdown',
      path: '/docs/components/markdown',
      name: 'el-markdown',
    },
    {
      when: 'Show the model thinking, then fold it',
      use: 'Reasoning',
      path: '/docs/components/reasoning',
      name: 'el-reasoning',
    },
    {
      when: 'List the steps an agent takes',
      use: 'Trace',
      path: '/docs/components/trace',
      name: 'el-trace',
    },
    {
      when: 'Show one tool call, or ask before it runs',
      use: 'Tool call',
      path: '/docs/components/tool-call',
      name: 'el-tool-call',
    },
    {
      when: 'Say where an answer comes from',
      use: 'Sources and citations',
      path: '/docs/components/sources',
      name: 'el-citation, el-sources',
    },
    {
      when: 'Break a thread by day, or note an event',
      use: 'Chat marker',
      path: '/docs/components/chat',
      name: 'el-chat-marker',
    },
    {
      when: 'Ask a few questions before acting',
      use: 'Questionnaire',
      path: '/docs/components/questionnaire',
      name: 'el-questionnaire',
    },
    {
      when: 'Start from a whole page',
      use: 'Agent chat page',
      path: '/docs/blocks/agent-chat',
      name: 'block/agent-chat',
    },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add chat markdown reasoning trace tool-call sources`;

  protected readonly streamCode = `<el-chat-message sender="Assistant" [streaming]="reply().streaming">
  <el-reasoning [streaming]="thinking()" [duration]="seconds()">
    <el-markdown [source]="reasoning()" [streaming]="thinking()" />
  </el-reasoning>
  <el-markdown [source]="reply().text" [streaming]="reply().streaming" [sources]="sources()" />
</el-chat-message>`;

  protected readonly approvalCode = `<el-tool-call
  name="refund_charge"
  [state]="state()"
  reason
  (approve)="run($event)"
  (deny)="cancel($event)"
>
  <el-code-block elToolCallInput language="json" [code]="args()" />
</el-tool-call>

// state(): 'awaiting-approval' → on approve 'running' → 'done' or 'error'; on deny 'denied'`;
}
