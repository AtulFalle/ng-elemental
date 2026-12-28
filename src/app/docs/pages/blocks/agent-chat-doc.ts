import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAgentChatBlock } from '@ng-elemental/ui/block/agent-chat/agent-chat';
import {
  AGENT_CHAT_DEMO_COMMANDS,
  AGENT_CHAT_DEMO_CONVERSATIONS,
  AGENT_CHAT_DEMO_MODELS,
  AGENT_CHAT_DEMO_SUGGESTIONS,
  AgentChatDemo,
} from '@ng-elemental/ui/block/agent-chat/agent-chat.demo';
import template from '@ng-elemental/ui/block/agent-chat/agent-chat.html' with {
  loader: 'text',
};
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-agent-chat-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAgentChatBlock,
    CodeBlock,
    DocsBlockPreview,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './agent-chat-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class AgentChatBlockDocPage {
  protected readonly template = template;
  /** The scripted conversation: timers stand in for the agent, nothing calls a network. */
  protected readonly demo = new AgentChatDemo();
  protected readonly conversations = AGENT_CHAT_DEMO_CONVERSATIONS;
  protected readonly conversation = signal('refund');
  protected readonly models = AGENT_CHAT_DEMO_MODELS;
  protected readonly model = signal('fast');
  protected readonly suggestions = AGENT_CHAT_DEMO_SUGGESTIONS;
  protected readonly commands = AGENT_CHAT_DEMO_COMMANDS;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.cancel());
  }

  protected readonly addCode = 'npx @ng-elemental/cli add block/agent-chat';

  protected readonly filesCode = `src/app/ui/block/agent-chat/agent-chat.ts
src/app/ui/block/agent-chat/agent-chat.html
src/app/ui/block/agent-chat/agent-chat.scss
+ avatar, button, chat, citation, code-block, icon, markdown, reasoning, sources, tool-call, trace
  and what they need, if missing`;

  protected readonly pageCode = `// agent-page.ts
import { ElAgentChatBlock, type ElAgentChatTurn } from './ui/block/agent-chat/agent-chat';

turns = signal<ElAgentChatTurn[]>([]);
busy = signal(false);

async ask(text: string) {
  this.turns.update((t) => [...t, { kind: 'user', id: crypto.randomUUID(), text }]);
  const id = crypto.randomUUID();
  this.turns.update((t) => [...t, { kind: 'agent', id, reply: '', streaming: true }]);
  this.busy.set(true);
  for await (const chunk of this.agent.stream(text)) {
    // replace the turn with a new object so the block sees the change
    this.turns.update((t) => t.map((turn) => (turn.id === id ? { ...turn, reply: turn.reply + chunk } : turn)));
  }
  this.turns.update((t) => t.map((turn) => (turn.id === id ? { ...turn, streaming: false } : turn)));
  this.busy.set(false);
}

// agent-page.html
<el-agent-chat-block
  [turns]="turns()"
  [busy]="busy()"
  (send)="ask($event)"
  (approve)="agent.approve($event.turnId)"
  (deny)="agent.deny($event.turnId, $event.reason)"
/>`;

  protected readonly turnCode = `type ElAgentChatTurn =
  | { kind: 'user'; id: string; text: string; time?: string }
  | {
      kind: 'agent'; id: string; time?: string;
      reasoning?: string; reasoningStreaming?: boolean; reasoningSeconds?: number | null;
      steps?: { label: string; status: 'pending' | 'running' | 'done' | 'error'; description?: string; duration?: number | null }[];
      tool?: { name: string; state: ElToolCallState; input?: string; output?: string; language?: string; duration?: number | null };
      reply?: string; streaming?: boolean; sources?: ElSource[];
    }
  | { kind: 'marker'; id: string; variant: 'date' | 'status' | 'activity'; label?: string; date?: Date | string | number | null; loading?: boolean };`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'turns',
      type: 'ElAgentChatTurn[]',
      default: '[]',
      description: 'The thread, oldest first: user, agent and marker turns.',
    },
    {
      name: 'conversations',
      type: '{ id, title }[]',
      default: '[]',
      description: 'The history list.',
    },
    {
      name: 'conversation',
      type: 'string (model)',
      default: "''",
      description: "The open conversation's id. Two-way with [(conversation)].",
    },
    {
      name: 'agentName, agentInitials',
      type: 'string',
      default: "'Assistant', 'AI'",
      description: "Name and avatar on the agent's messages.",
    },
    {
      name: 'suggestions, commands',
      type: 'string[], ElChatCommand[]',
      default: '[]',
      description: 'Chips above the prompt, and slash commands.',
    },
    {
      name: 'models',
      type: 'ElChatModel[]',
      default: '[]',
      description: 'Shows the model picker when not empty.',
    },
    {
      name: 'model',
      type: 'string (model)',
      default: "''",
      description: "The chosen model's value.",
    },
    {
      name: 'contextUsed, contextLimit',
      type: 'number',
      default: '0',
      description: 'The context meter. A limit of 0 hides it.',
    },
    {
      name: 'busy',
      type: 'boolean',
      default: 'false',
      description: 'A reply is on its way: Send turns into Stop.',
    },
    {
      name: 'draft',
      type: 'string (model)',
      default: "''",
      description: 'The text in the prompt.',
    },
    {
      name: 'placeholder, historyLabel, newChatLabel, threadLabel, sourcesLabel',
      type: 'string',
      default: 'English text',
      description: 'Labels, for translation.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'send',
      type: 'string',
      default: '—',
      description: 'The person sent a prompt. The prompt is cleared.',
    },
    {
      name: 'stop',
      type: 'void',
      default: '—',
      description: 'Stop was pressed while busy.',
    },
    {
      name: 'approve',
      type: '{ turnId, tool, reason }',
      default: '—',
      description: 'The tool call waiting for approval was approved.',
    },
    {
      name: 'deny',
      type: '{ turnId, tool, reason }',
      default: '—',
      description:
        'It was denied. reason is the optional text the person typed.',
    },
    {
      name: 'newChat',
      type: 'void',
      default: '—',
      description: 'New chat was pressed.',
    },
  ];
}
