import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChatList } from '@ng-elemental/ui/chat/chat-list';
import {
  ElChatMessage,
  ElChatMessageActions,
  ElChatMessageAvatar,
  type ElChatMessageStatus,
} from '@ng-elemental/ui/chat/chat-message';
import { elIconCopy } from '@ng-elemental/ui/icon/icons';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface Message {
  readonly id: number;
  readonly text: string;
  readonly time: string;
  readonly mine?: boolean;
  readonly status?: ElChatMessageStatus;
  readonly streaming?: boolean;
}

const TICKET: readonly Message[] = [
  {
    id: 1,
    time: '09:12',
    text: 'Hi Maya, thanks for writing in about ticket #4821. I can see two charges of €49.00 for invoice INV-2041 on 3 December.',
  },
  {
    id: 2,
    time: '09:13',
    mine: true,
    status: 'read',
    text: 'Yes, both went through on the same Visa card. Can you refund one of them?',
  },
  {
    id: 3,
    time: '09:15',
    text: 'The second charge was a retry after a timeout on our side. I have started a refund of €49.00 to the Visa ending 4242.',
  },
  {
    id: 4,
    time: '09:16',
    mine: true,
    status: 'delivered',
    text: 'Thanks. How long will it take to show up?',
  },
];

const REPLY =
  'Refunds usually reach your card in 5 to 10 business days. You will get an email with the refund receipt today, and the corrected invoice is attached to ticket #4821.';

const AGENT_LINES = [
  'I have added a note so this does not happen on your next renewal.',
  'The corrected invoice now reads Lindqvist Design AB.',
  'Is there anything else I can help with today?',
];

function history(count: number): Message[] {
  return Array.from({ length: count }, (_, index) => {
    const mine = index % 2 === 1;
    return {
      id: 1000 + index,
      time: `08:${String(20 + index).padStart(2, '0')}`,
      mine,
      status: mine ? ('read' as const) : undefined,
      text: mine
        ? `Order ${4100 + index} still shows as pending on my account page.`
        : `Checking order ${4101 + index} now. It was paid on ${index + 1} December.`,
    };
  });
}

@Component({
  selector: 'app-chat-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElButton,
    ElChatList,
    ElChatMessage,
    ElChatMessageActions,
    ElChatMessageAvatar,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './chat-doc.html',
  styleUrls: ['./page.scss', './chat-doc.scss'],
})
export class ChatDocPage {
  protected readonly installTab = signal('cli');
  protected readonly copyIcon = elIconCopy;

  protected readonly ticket = TICKET;
  protected readonly streamed = signal<readonly Message[]>(TICKET);
  protected readonly long = signal<readonly Message[]>([
    ...history(24),
    ...TICKET,
  ]);
  protected readonly sent = signal<readonly Message[]>([
    {
      id: 1,
      time: '09:20',
      mine: true,
      status: 'read',
      text: 'Here is the bank statement you asked for.',
    },
    {
      id: 2,
      time: '09:21',
      mine: true,
      status: 'delivered',
      text: 'The duplicate charge is on line 14.',
    },
    {
      id: 3,
      time: '09:21',
      mine: true,
      status: 'sent',
      text: 'Both charges have the same reference, 7731.',
    },
    {
      id: 4,
      time: '09:22',
      mine: true,
      status: 'sending',
      text: 'Let me know if you need the card statement too.',
    },
    {
      id: 5,
      time: '09:22',
      mine: true,
      status: 'failed',
      text: 'The refund should go to the Visa ending 4242.',
    },
  ]);
  protected readonly emptyState = signal<'empty' | 'loading'>('loading');

  private nextId = 100;
  private agentLine = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected streamReply(): void {
    const id = this.nextId++;
    this.streamed.update((list) => [
      ...list.filter((m) => !m.streaming),
      { id, time: '09:18', text: '', streaming: true },
    ]);
    let length = 0;
    const step = () => {
      length += 5;
      const done = length >= REPLY.length;
      this.streamed.update((list) =>
        list.map((m) =>
          m.id === id
            ? { ...m, text: REPLY.slice(0, length), streaming: !done }
            : m,
        ),
      );
      if (!done) {
        this.timers.push(setTimeout(step, 50));
      }
    };
    // Three dots first, as while a model or an agent is still writing.
    this.timers.push(setTimeout(step, 900));
  }

  protected resetStream(): void {
    this.timers.forEach(clearTimeout);
    this.streamed.set(TICKET);
  }

  protected agentReplies(): void {
    const text = AGENT_LINES[this.agentLine++ % AGENT_LINES.length];
    this.long.update((list) => [
      ...list,
      { id: this.nextId++, time: '09:20', text },
    ]);
  }

  protected retry(id: number): void {
    this.setStatus(id, 'sending');
    this.timers.push(setTimeout(() => this.setStatus(id, 'sent'), 800));
  }

  protected setEmptyState(value: string): void {
    this.emptyState.set(value === 'empty' ? 'empty' : 'loading');
  }

  protected copy(text: string): void {
    void navigator.clipboard?.writeText(text);
  }

  private setStatus(id: number, status: ElChatMessageStatus): void {
    this.sent.update((list) =>
      list.map((m) => (m.id === id ? { ...m, status } : m)),
    );
  }

  protected readonly addCode = `npx @ng-elemental/cli add chat`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button icon motion skeleton`;

  protected readonly manualFilesCode = `ui/chat/chat-list.ts
ui/chat/chat-list.html
ui/chat/chat-list.scss
ui/chat/chat-message.ts
ui/chat/chat-message.html
ui/chat/chat-message.scss
ui/chat/chat.token.ts`;

  protected readonly importSnippet = `import { ElChatList } from './ui/chat/chat-list';
import { ElChatMessage } from './ui/chat/chat-message';`;

  protected readonly usageSnippet = `<el-chat-list ariaLabel="Ticket #4821" style="height: 24rem">
  @for (message of messages(); track message.id) {
    <el-chat-message [sender]="message.sender" [outgoing]="message.mine" [time]="message.time">
      {{ message.text }}
    </el-chat-message>
  }
</el-chat-list>`;

  protected readonly heroCode = `<el-chat-list ariaLabel="Ticket #4821" style="height: 22rem">
  @for (message of messages(); track message.id) {
    <el-chat-message
      [sender]="message.mine ? '' : 'Daniel Okafor'"
      [outgoing]="message.mine"
      [time]="message.time"
      [status]="message.status ?? ''"
    >
      @if (!message.mine) {
        <el-avatar elChatMessageAvatar initials="DO" size="sm" />
      }
      {{ message.text }}
    </el-chat-message>
  }
</el-chat-list>`;

  protected readonly streamCode = `<el-chat-message sender="Daniel Okafor" time="09:18" [streaming]="reply().streaming">
  {{ reply().text }}
</el-chat-message>

// component: append each chunk to the same message
onChunk(chunk: string) {
  this.reply.update((r) => ({ ...r, text: r.text + chunk }));
}
onDone() {
  this.reply.update((r) => ({ ...r, streaming: false }));
}`;

  protected readonly longCode = `<el-chat-list #chat ariaLabel="Ticket #4821" style="height: 22rem">
  @for (message of messages(); track message.id) {
    <el-chat-message ...>{{ message.text }}</el-chat-message>
  }
</el-chat-list>

// after the reader sends a message from your own input
chat.scrollToLatest();`;

  protected readonly statusCode = `<el-chat-message
  outgoing
  time="09:22"
  [status]="message.status"
  (retry)="resend(message)"
>
  {{ message.text }}
</el-chat-message>`;

  protected readonly actionsCode = `<el-chat-message sender="Daniel Okafor" time="09:15">
  <el-avatar elChatMessageAvatar initials="DO" size="sm" />
  Your refund reference is RF-20931.
  <el-button
    elChatMessageActions
    variant="icon"
    size="sm"
    [iconStart]="copyIcon"
    ariaLabel="Copy message"
    (click)="copy('RF-20931')"
  />
</el-chat-message>`;

  protected readonly emptyCode = `<el-chat-list ariaLabel="Ticket #4822" [loading]="loading()">
  @for (message of messages(); track message.id) {
    <el-chat-message ...>{{ message.text }}</el-chat-message>
  }
  <p elChatEmpty>No messages yet. Describe the problem and an agent will reply within 2 hours.</p>
</el-chat-list>`;

  protected readonly scopedTokensCode = `.support-chat {
  --el-radius-lg: 1.25rem;
  --el-color-surface-container-high: var(--el-color-surface-container);
}`;

  protected readonly listProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Messages'",
      description:
        'Name of the conversation, such as the ticket number or the other person.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Shows three placeholder bubbles and sets aria-busy. Messages there when it turns false are not announced.',
    },
    {
      name: 'loadingLabel',
      type: 'string',
      default: "'Loading messages'",
      description: 'Read by screen readers while loading.',
    },
    {
      name: 'jumpLabel',
      type: 'string',
      default: "'Jump to latest'",
      description: 'Button shown after the reader scrolls up.',
    },
    {
      name: 'newMessagesLabel',
      type: 'string',
      default: "'New messages'",
      description:
        'The same button once messages from others arrived while scrolled up.',
    },
    {
      name: 'failedLabel',
      type: 'string',
      default: "'Not sent'",
      description:
        'Announced before the text of one of your messages that failed.',
    },
  ];

  protected readonly messageProps: PropDefinition[] = [
    {
      name: 'sender',
      type: 'string',
      default: "''",
      description:
        'Name above the bubble. Also the accessible name of the message.',
    },
    {
      name: 'outgoing',
      type: 'boolean',
      default: 'false',
      description:
        'Sent by the person using the app: on the end side, in the primary colour, not announced.',
    },
    {
      name: 'time',
      type: 'string',
      default: "''",
      description: 'Time as shown, such as 09:41. Format it yourself.',
    },
    {
      name: 'datetime',
      type: 'string',
      default: "''",
      description:
        'ISO 8601 value for the datetime attribute of the time element.',
    },
    {
      name: 'status',
      type: "'' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed'",
      default: "''",
      description: 'Shown as an icon and a word after the time.',
    },
    {
      name: 'statusText',
      type: 'string',
      default: "''",
      description: 'Replaces the word for status, for another language.',
    },
    {
      name: 'streaming',
      type: 'boolean',
      default: 'false',
      description:
        'The text is still arriving. Three dots while it is empty, then a caret. Sets aria-busy.',
    },
    {
      name: 'typingLabel',
      type: 'string',
      default: "'Typing'",
      description: 'Read for the three dots.',
    },
    {
      name: 'retryLabel',
      type: 'string',
      default: "'Retry'",
      description: 'Label of the button on a failed message.',
    },
  ];
}
