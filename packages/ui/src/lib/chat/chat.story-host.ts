import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { ElAvatar } from '../avatar/avatar';
import { ElChatList } from './chat-list';
import {
  ElChatMessage,
  ElChatMessageAvatar,
  type ElChatMessageStatus,
} from './chat-message';

export interface DemoMessage {
  readonly id: number;
  readonly text: string;
  readonly time: string;
  readonly outgoing?: boolean;
  readonly status?: ElChatMessageStatus;
  readonly streaming?: boolean;
}

export const TICKET: readonly DemoMessage[] = [
  {
    id: 1,
    time: '09:12',
    text: 'Hi Maya, thanks for writing in about ticket #4821. I can see two charges of €49.00 for invoice INV-2041 on 3 December.',
  },
  {
    id: 2,
    time: '09:13',
    outgoing: true,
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
    outgoing: true,
    status: 'delivered',
    text: 'Thanks. How long will it take to show up?',
  },
];

export const REPLY =
  'Refunds usually reach your card in 5 to 10 business days. You will get an email with the refund receipt today.';

const CUSTOMER_LINES = [
  'Could you also send me a corrected invoice?',
  'My accountant needs it for the December books.',
  'The company name should read Lindqvist Design AB.',
];

const AGENT_LINES = [
  'Done. The corrected invoice is attached to ticket #4821.',
  'I have also added a note so this does not happen on your next renewal.',
  'Is there anything else I can help with today?',
];

/** A support conversation with buttons that add, stream and fail messages. */
@Component({
  selector: 'el-chat-demo',
  imports: [ElAvatar, ElChatList, ElChatMessage, ElChatMessageAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-end: 0.75rem"
    >
      <button type="button" (click)="agentWrites()">Agent replies</button>
      <button type="button" (click)="agentStreams()">
        Agent streams a reply
      </button>
      <button type="button" (click)="customerSends()">Send a message</button>
      <button type="button" (click)="failLast()">Fail the last sent</button>
    </div>
    <el-chat-list
      ariaLabel="Ticket #4821"
      [style.height]="height()"
      style="max-width: 40rem; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md)"
    >
      @for (message of messages(); track message.id) {
        <el-chat-message
          [sender]="message.outgoing ? '' : 'Daniel Okafor'"
          [outgoing]="!!message.outgoing"
          [time]="message.time"
          [status]="message.status ?? ''"
          [streaming]="!!message.streaming"
          (retry)="retry(message.id)"
        >
          @if (!message.outgoing) {
            <el-avatar elChatMessageAvatar initials="DO" size="sm" />
          }
          {{ message.text }}
        </el-chat-message>
      }
    </el-chat-list>
  `,
})
export class ElChatDemo {
  readonly height = input('24rem');
  /** Extra messages before the ticket, for a list that scrolls. */
  readonly history = input(0);
  /** Characters added per streaming step. */
  readonly chunk = input(6);
  /** Milliseconds between streaming steps. */
  readonly interval = input(60);

  protected readonly messages = linkedSignal<readonly DemoMessage[]>(() => [
    ...past(this.history()),
    ...TICKET,
  ]);
  private nextId = 100;
  private timer: ReturnType<typeof setInterval> | undefined;
  private agentLine = 0;
  private customerLine = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  agentWrites(): void {
    const text = AGENT_LINES[this.agentLine++ % AGENT_LINES.length];
    this.push({ id: this.nextId++, time: '09:20', text });
  }

  agentStreams(): void {
    const id = this.nextId++;
    this.push({ id, time: '09:18', text: '', streaming: true });
    let length = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      length += this.chunk();
      const done = length >= REPLY.length;
      this.update(id, { text: REPLY.slice(0, length), streaming: !done });
      if (done) {
        clearInterval(this.timer);
      }
    }, this.interval());
  }

  customerSends(): void {
    const text = CUSTOMER_LINES[this.customerLine++ % CUSTOMER_LINES.length];
    this.push({
      id: this.nextId++,
      time: '09:21',
      text,
      outgoing: true,
      status: 'sending',
    });
  }

  failLast(): void {
    const last = [...this.messages()].reverse().find((m) => m.outgoing);
    if (last) {
      this.update(last.id, { status: 'failed' });
    }
  }

  protected retry(id: number): void {
    this.update(id, { status: 'sent' });
  }

  private push(message: DemoMessage): void {
    this.messages.update((list) => [...list, message]);
  }

  private update(id: number, change: Partial<DemoMessage>): void {
    this.messages.update((list) =>
      list.map((m) => (m.id === id ? { ...m, ...change } : m)),
    );
  }
}

function past(count: number): DemoMessage[] {
  return Array.from({ length: count }, (_, index) => ({
    id: 1000 + index,
    time: '08:' + String(10 + index).padStart(2, '0'),
    outgoing: index % 2 === 1,
    status: index % 2 === 1 ? ('read' as const) : undefined,
    text:
      index % 2 === 1
        ? `Order ${4100 + index} still shows as pending on my account page.`
        : `Checking order ${4100 + index + 1} now. It was paid on ${(index % 28) + 1} December.`,
  }));
}
