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
import { ElChatMarker } from '@ng-elemental/ui/chat/chat-marker';
import { type ElChatModel, ElChatModelPicker } from '@ng-elemental/ui/chat/chat-model-picker';
import {
  ElChatMessage,
  ElChatMessageActions,
  ElChatMessageAvatar,
  type ElChatMessageStatus,
} from '@ng-elemental/ui/chat/chat-message';
import {
  type ElChatCommand,
  ElChatInput,
  ElChatInputAttachments,
  ElChatInputModel,
} from '@ng-elemental/ui/chat/chat-input';
import { ElAttachment } from '@ng-elemental/ui/attachment/attachment';
import { ElAttachmentAction } from '@ng-elemental/ui/attachment/attachment-action';
import { ElAttachmentActions } from '@ng-elemental/ui/attachment/attachment-actions';
import { ElAttachmentContent } from '@ng-elemental/ui/attachment/attachment-content';
import { ElAttachmentDescription } from '@ng-elemental/ui/attachment/attachment-description';
import { ElAttachmentMedia } from '@ng-elemental/ui/attachment/attachment-media';
import { ElAttachmentTitle } from '@ng-elemental/ui/attachment/attachment-title';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElMarkdown } from '@ng-elemental/ui/markdown/markdown';
import { elIconCopy, elIconFileText, elIconSearch, elIconUser } from '@ng-elemental/ui/icon/icons';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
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
  /** Waiting for the first words: show what the agent is doing. */
  readonly thinking?: string;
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

/** The streamed reply under "Stream a reply", written in markdown as a model would. */
const MARKDOWN_REPLY = `I refunded the second charge of **€49.00** for invoice INV-2041.

- It reaches your card in *5 to 10 business days*.
- The refund receipt is emailed to you today.

The corrected invoice is attached to ticket \`#4821\`.`;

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
    ElMarkdown,
    ElChatInput,
    ElChatInputAttachments,
    ElChatInputModel,
    ElChatModelPicker,
    ElAttachment,
    ElAttachmentAction,
    ElAttachmentActions,
    ElAttachmentContent,
    ElAttachmentDescription,
    ElAttachmentMedia,
    ElAttachmentTitle,
    ElIcon,
    RouterLink,
    ElAvatar,
    ElButton,
    ElChatList,
    ElChatMarker,
    ElChatMessage,
    ElChatMessageActions,
    ElChatMessageAvatar,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTab,
    ElTabContent,
    ElShinyText,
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
  protected readonly fileIcon = elIconFileText;

  /** The conversation under "Write a message": your text, then a streamed reply. */
  protected readonly written = signal<readonly Message[]>(TICKET.slice(0, 3));
  protected readonly replying = signal(false);
  private replyTimer: ReturnType<typeof setTimeout> | undefined;

  /** Files waiting under "Attach files". */
  protected readonly files = signal<readonly { name: string; size: string }[]>(
    [],
  );
  protected readonly withFiles = signal<readonly Message[]>([]);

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
      const done = length >= MARKDOWN_REPLY.length;
      this.streamed.update((list) =>
        list.map((m) =>
          m.id === id
            ? { ...m, text: MARKDOWN_REPLY.slice(0, length), streaming: !done }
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

  /** The conversation under "Show what the agent is doing". */
  protected readonly thought = signal<readonly Message[]>(TICKET.slice(0, 2));

  protected thinkThenStream(): void {
    const id = this.nextId++;
    this.thought.update((list) => [
      ...list.filter((m) => !m.streaming && !m.thinking),
      { id, time: '09:18', text: '', thinking: 'Checking the refund status' },
    ]);
    let length = 0;
    const step = () => {
      length += 5;
      const done = length >= REPLY.length;
      this.thought.update((list) =>
        list.map((m) =>
          m.id === id
            ? { id, time: m.time, text: REPLY.slice(0, length), streaming: !done }
            : m,
        ),
      );
      if (!done) {
        this.timers.push(setTimeout(step, 50));
      }
    };
    // The thinking text stays until the first words arrive.
    this.timers.push(setTimeout(step, 2200));
  }

  protected resetThought(): void {
    this.timers.forEach(clearTimeout);
    this.thought.set(TICKET.slice(0, 2));
  }

  protected resetStream(): void {
    this.timers.forEach(clearTimeout);
    this.streamed.set(TICKET);
  }

  protected write(text: string): void {
    this.written.update((list) => [
      ...list,
      { id: this.nextId++, time: '09:18', mine: true, status: 'sent', text },
    ]);
    const id = this.nextId++;
    this.replying.set(true);
    let length = 0;
    const step = () => {
      length += 5;
      const done = length >= REPLY.length;
      this.written.update((list) => [
        ...list.filter((m) => m.id !== id),
        {
          id,
          time: '09:18',
          text: REPLY.slice(0, length),
          streaming: !done,
        },
      ]);
      if (done) {
        this.replying.set(false);
      } else {
        this.replyTimer = setTimeout(step, 50);
        this.timers.push(this.replyTimer);
      }
    };
    this.replyTimer = setTimeout(step, 700);
    this.timers.push(this.replyTimer);
  }

  /** Stop keeps what has arrived so far. */
  protected stopReply(): void {
    clearTimeout(this.replyTimer);
    this.replying.set(false);
    this.written.update((list) =>
      list
        .filter((m) => !(m.streaming && !m.text))
        .map((m) => (m.streaming ? { ...m, streaming: false } : m)),
    );
  }

  protected addFiles(files: File[]): void {
    this.files.update((list) => [
      ...list,
      ...files.map((file) => ({
        name: file.name,
        size: formatSize(file.size),
      })),
    ]);
  }

  protected removeFile(name: string): void {
    this.files.update((list) => list.filter((f) => f.name !== name));
  }

  protected sendWithFiles(text: string): void {
    const names = this.files().map((f) => f.name);
    const attached = names.length ? `Attached: ${names.join(', ')}` : '';
    this.withFiles.update((list) => [
      ...list,
      {
        id: this.nextId++,
        time: '09:24',
        mine: true,
        status: 'sent',
        text: [text, attached].filter(Boolean).join('\n'),
      },
    ]);
    this.files.set([]);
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

  protected readonly manualDepsCode = `npx @ng-elemental/cli add badge button command icon motion select skeleton tooltip`;

  protected readonly manualFilesCode = `ui/chat/chat-list.ts
ui/chat/chat-list.html
ui/chat/chat-list.scss
ui/chat/chat-message.ts
ui/chat/chat-message.html
ui/chat/chat-message.scss
ui/chat/chat-input.ts
ui/chat/chat-input.html
ui/chat/chat-input.scss
ui/chat/chat-model-picker.ts
ui/chat/chat-model-picker.scss
ui/chat/chat.token.ts`;

  protected readonly importSnippet = `import { ElChatList } from './ui/chat/chat-list';
import { ElChatMessage } from './ui/chat/chat-message';
import { ElChatInput } from './ui/chat/chat-input';
import { ElChatModelPicker } from './ui/chat/chat-model-picker';`;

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

  protected readonly writeCode = `<el-chat-list ariaLabel="Ticket #4821" style="height: 20rem">
  @for (message of messages(); track message.id) {
    <el-chat-message [outgoing]="message.mine" [streaming]="message.streaming">
      {{ message.text }}
    </el-chat-message>
  }
</el-chat-list>
<el-chat-input
  placeholder="Reply to Daniel"
  [busy]="replying()"
  (send)="write($event)"
  (stop)="stopReply()"
/>`;

  protected readonly filesCode = `<el-chat-input
  attachable
  accept=".pdf,.png,.jpg"
  [allowEmpty]="files().length > 0"
  (attach)="addFiles($event)"
  (send)="sendWithFiles($event)"
>
  @if (files().length) {
    <div elChatInputAttachments style="display: contents">
      @for (file of files(); track file.name) {
        <el-attachment size="sm">
          <el-attachment-media><el-icon name="file-text" /></el-attachment-media>
          <el-attachment-content>
            <el-attachment-title>{{ file.name }}</el-attachment-title>
            <el-attachment-description>{{ file.size }}</el-attachment-description>
          </el-attachment-content>
          <el-attachment-actions>
            <el-attachment-action [ariaLabel]="'Remove ' + file.name" (clicked)="removeFile(file.name)" />
          </el-attachment-actions>
        </el-attachment>
      }
    </div>
  }
</el-chat-input>`;

  protected readonly inputProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string (model)',
      default: "''",
      description:
        'The text being written. Two-way with [(value)]; Angular forms bind to it like el-textarea. Cleared after sending.',
    },
    { name: 'placeholder', type: 'string', default: "'Write a message'", description: 'Shown while the field is empty.' },
    { name: 'ariaLabel', type: 'string', default: "'Message'", description: 'Accessible name of the field.' },
    {
      name: 'keyHint',
      type: 'string',
      default: "'Enter sends, Shift + Enter adds a line.'",
      description: 'Read by screen readers as the description of the field. Empty removes it.',
    },
    {
      name: 'busy',
      type: 'boolean',
      default: 'false',
      description: 'A reply is coming: Stop replaces Send, Escape stops, and Enter does not send. Typing still works.',
    },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Nothing can be typed, attached or sent.' },
    { name: 'maxRows', type: 'number', default: '8', description: 'Lines the field grows to before it scrolls.' },
    { name: 'maxLength', type: 'number', default: '0', description: 'Native maxlength; 0 means no limit.' },
    {
      name: 'attachable',
      type: 'boolean',
      default: 'false',
      description: 'Shows the attach button and takes files dropped on the box or pasted into the field.',
    },
    { name: 'accept', type: 'string', default: "''", description: 'File types for the attach button, as in <input accept>.' },
    {
      name: 'allowEmpty',
      type: 'boolean',
      default: 'false',
      description: 'Send works with no text, for example when files are attached.',
    },
    {
      name: 'sendLabel, stopLabel, attachLabel',
      type: 'string',
      default: "'Send', 'Stop', 'Attach files'",
      description: 'Accessible names of the icon buttons.',
    },
    {
      name: 'suggestions',
      type: 'readonly string[]',
      default: '[]',
      description: 'Prompts shown as chips above the box.',
    },
    {
      name: 'suggestionMode',
      type: "'fill' | 'send'",
      default: "'fill'",
      description: 'fill puts a chip\'s text in the field to edit; send sends it at once.',
    },
    {
      name: 'commands',
      type: 'readonly ElChatCommand[]',
      default: '[]',
      description:
        'Slash commands, { name, description?, keywords? }. Typing / at the start of the field opens the ones that match what follows.',
    },
    {
      name: 'commandListPosition',
      type: "'above' | 'below'",
      default: "'below'",
      description: 'Where the command list opens. Use above for a box at the bottom of the screen.',
    },
    {
      name: 'noCommandsText',
      type: 'string',
      default: "'No matching commands'",
      description: 'Shown when nothing matches. An empty string hides the list instead.',
    },
    {
      name: 'contextUsed, contextLimit',
      type: 'number',
      default: '0, 0',
      description: 'Tokens used and the model\'s limit. A limit above 0 shows the context meter.',
    },
    {
      name: 'contextText, contextDetail',
      type: 'string',
      default: "'{percent}% of context', '{used} of {limit} tokens used'",
      description: 'The text beside the ring, and its tooltip and accessible name. {used}, {limit} and {percent} are replaced.',
    },
    {
      name: 'locale',
      type: 'string',
      default: 'the browser\'s',
      description: 'Locale for the numbers in the meter.',
    },
    {
      name: 'suggestionsLabel, commandsLabel',
      type: 'string',
      default: "'Suggestions', 'Commands'",
      description: 'Accessible names of the chip group and the command list.',
    },
  ];

  protected readonly pickerProps: PropDefinition[] = [
    {
      name: 'models',
      type: 'readonly ElChatModel[]',
      default: '[]',
      description: 'The models: { value, label, description?, badge?, disabled? }.',
    },
    { name: 'value', type: 'string', default: "''", description: 'The chosen model\'s value. Two-way with [(value)].' },
    { name: 'ariaLabel', type: 'string', default: "'Model'", description: 'Accessible name of the picker.' },
    { name: 'placeholder', type: 'string', default: "'Model'", description: 'Trigger text before a model is chosen.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns the picker off.' },
  ];

  protected readonly markerProps: PropDefinition[] = [
    { name: 'variant', type: "'date' | 'status' | 'activity'", default: "'status'", description: 'A rule with the day, a centred event line, or work in progress.' },
    { name: 'label', type: 'string', default: "''", description: 'The text. On a date marker it replaces the formatted day.' },
    { name: 'date', type: 'Date | string | number | null', default: 'null', description: 'The day of a date marker. Rendered as <time datetime="YYYY-MM-DD">.' },
    { name: 'locale', type: 'string', default: "the browser's", description: 'Locale for the day name and month.' },
    { name: 'todayLabel, yesterdayLabel', type: 'string', default: "'Today', 'Yesterday'", description: 'Shown for those days. Empty shows the date instead.' },
    { name: 'icon', type: 'ElIconSource', default: "''", description: 'Icon in front of a status or activity marker.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a small loader after an activity label.' },
    { name: 'sticky', type: 'boolean', default: 'false', description: 'A date marker stays at the top of the list while its messages scroll by.' },
  ];

  protected readonly markerDay = new Date(2026, 11, 3);
  protected readonly userIcon = elIconUser;
  protected readonly searchIcon = elIconSearch;
  protected readonly searching = signal(true);
  protected readonly markerCode = `<el-chat-list ariaLabel="Ticket #4821">
  <el-chat-marker variant="date" [date]="day" sticky />
  <el-chat-message sender="Maya Lindqvist" time="09:12">Hi, I was charged twice for INV-2041.</el-chat-message>
  <el-chat-marker label="Agent joined the conversation" [icon]="userIcon" />
  <el-chat-message sender="Tomás Vega" time="09:14">Thanks Maya, let me check the charges.</el-chat-message>
  <el-chat-marker
    variant="activity"
    [label]="searching() ? 'Searching orders' : 'Found 2 charges for INV-2041'"
    [icon]="searchIcon"
    [loading]="searching()"
  />
</el-chat-list>`;

  protected readonly promptSuggestions = ['Summarise this ticket', 'Draft a reply', 'Find similar issues'];
  protected readonly promptCommands: readonly ElChatCommand[] = [
    { name: 'refund', description: 'Refund a charge', keywords: ['money back'] },
    { name: 'reference', description: 'Cite a document' },
    { name: 'reassign', description: 'Hand to a person' },
    { name: 'summary', description: 'Summarise the ticket' },
  ];
  protected readonly promptModels: readonly ElChatModel[] = [
    { value: 'fast', label: 'Fast model', description: 'Quick replies, lower cost' },
    { value: 'deep', label: 'Deep model', description: 'Long reasoning and tools', badge: 'New' },
    { value: 'local', label: 'Local model', description: 'Runs on your server' },
  ];
  protected readonly promptModel = signal('fast');
  /** Sample numbers: each prompt adds 6,400 tokens to the conversation. */
  protected readonly contextUsed = signal(82_000);
  protected readonly lastPrompt = signal('');

  protected sendPrompt(text: string): void {
    const model = this.promptModels.find((m) => m.value === this.promptModel())?.label ?? '';
    this.lastPrompt.set(`Sent to ${model}: ${text}`);
    this.contextUsed.update((used) => Math.min(128_000, used + 6_400));
  }

  protected readonly promptCode = `<el-chat-input
  [suggestions]="['Summarise this ticket', 'Draft a reply']"
  [commands]="commands"
  [contextUsed]="tokensUsed()"
  [contextLimit]="128000"
  (commandSelected)="onCommand($event)"
  (send)="ask($event)"
>
  <el-chat-model-picker elChatInputModel [models]="models" [(value)]="model" />
</el-chat-input>

// component
commands: ElChatCommand[] = [
  { name: 'refund', description: 'Refund a charge', keywords: ['money back'] },
  { name: 'reassign', description: 'Hand to a person' },
];
models: ElChatModel[] = [
  { value: 'fast', label: 'Fast model', description: 'Quick replies, lower cost' },
  { value: 'deep', label: 'Deep model', description: 'Long reasoning and tools', badge: 'New' },
];
model = signal('fast');`;

  protected readonly streamCode = `<el-chat-message sender="Daniel Okafor" time="09:18" [streaming]="reply().streaming">
  <el-markdown [source]="reply().text" [streaming]="reply().streaming" />
</el-chat-message>

// component: append each chunk to the same message
onChunk(chunk: string) {
  this.reply.update((r) => ({ ...r, text: r.text + chunk }));
}
onDone() {
  this.reply.update((r) => ({ ...r, streaming: false }));
}`;

  protected readonly thinkingCode = `<el-chat-message sender="Daniel Okafor" time="09:18" [streaming]="reply().streaming">
  @if (!reply().text) {
    <el-shiny-text thinking>Checking the refund status</el-shiny-text>
  } @else {
    {{ reply().text }}
  }
</el-chat-message>

// component: show the thinking text until the first chunk arrives
reply = signal({ text: '', streaming: false });
onChunk(chunk: string) {
  this.reply.update((r) => ({ text: r.text + chunk, streaming: true }));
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

function formatSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
