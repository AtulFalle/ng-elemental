import { signal } from '@angular/core';
import type { ElChatCommand } from '../../chat/chat-input';
import type { ElChatModel } from '../../chat/chat-model-picker';
import type { ElSource } from '../../citation/citation';
import type {
  ElAgentChatAgentTurn,
  ElAgentChatConversation,
  ElAgentChatTurn,
} from './agent-chat';

/**
 * A scripted conversation for the stories and the docs page. Timers replace the agent:
 * nothing here calls a network. Not part of the block that `add block/agent-chat` copies.
 */

export const AGENT_CHAT_DEMO_PROMPT =
  'I was charged twice for ABC-2041. Can you refund one?';

export const AGENT_CHAT_DEMO_CONVERSATIONS: readonly ElAgentChatConversation[] =
  [
    { id: 'refund', title: 'Refund for ABC-2041' },
    { id: 'address', title: 'Invoice address change' },
    { id: 'export', title: 'Export Q3 report' },
  ];

export const AGENT_CHAT_DEMO_MODELS: readonly ElChatModel[] = [
  {
    value: 'fast',
    label: 'Fast model',
    description: 'Quick replies, lower cost',
  },
  {
    value: 'deep',
    label: 'Deep model',
    description: 'Long reasoning and tools',
  },
];

export const AGENT_CHAT_DEMO_COMMANDS: readonly ElChatCommand[] = [
  { name: 'refund', description: 'Refund a charge' },
  { name: 'summary', description: 'Summarise the ticket' },
];

export const AGENT_CHAT_DEMO_SUGGESTIONS = [
  'Refund the second charge',
  'Summarise this ticket',
];

const SOURCES: readonly ElSource[] = [
  {
    title: 'Refund policy for duplicate charges',
    url: 'https://help.example.com/refunds/duplicates',
    snippet:
      'Duplicate charges are refunded in full within 60 days of the payment.',
  },
  {
    title: 'How long card refunds take',
    url: 'https://bank.example/help/card-refunds',
    snippet: 'Card refunds usually appear within 5 to 10 business days.',
  },
];

const REASONING = `Two charges of €49.00 for ABC-2041, 4 seconds apart. The second is a retry after a gateway timeout.

Duplicate charges are refunded in full, but a refund moves money, so I ask before I run it.`;

const APPROVED_REPLY = `I refunded the second charge of **€49.00**[^1]. It reaches the card in 5 to 10 business days[^2].`;
const DENIED_REPLY = `Okay, I did not refund anything. Both charges stay on the card.`;

/** The conversation as it ends after the refund was approved, for a still preview. */
export const AGENT_CHAT_DEMO_FINISHED: readonly ElAgentChatTurn[] = [
  { kind: 'marker', id: 'today', variant: 'date', date: new Date() },
  { kind: 'user', id: 'user-1', text: AGENT_CHAT_DEMO_PROMPT, time: '09:12' },
  {
    kind: 'agent',
    id: 'agent-1',
    time: '09:12',
    reasoning: REASONING,
    reasoningSeconds: 6,
    steps: [
      { label: 'Read the ticket', status: 'done', duration: 380 },
      {
        label: 'Find the charges for ABC-2041',
        status: 'done',
        description: '2 charges of €49.00',
        duration: 1240,
      },
      { label: 'Check the refund policy', status: 'done', duration: 910 },
    ],
    tool: {
      name: 'refund_charge',
      state: 'awaiting-approval',
      input: '{ "charge": "ch_2041b", "amount": 49.00 }',
    },
  },
];

/** Runs the script. Call `start()`, then `approve()` or `deny()` when the tool call asks. */
export class AgentChatDemo {
  readonly turns = signal<readonly ElAgentChatTurn[]>([
    { kind: 'marker', id: 'today', variant: 'date', date: new Date() },
  ]);
  readonly busy = signal(false);
  private timers: ReturnType<typeof setTimeout>[] = [];
  private next = 1;

  /** `speed` divides every delay; tests use a large one. */
  constructor(private readonly speed = 1) {}

  start(text = AGENT_CHAT_DEMO_PROMPT): void {
    this.cancel();
    const agentId = `agent-${this.next++}`;
    this.busy.set(true);
    this.turns.update((turns) => [
      ...turns,
      { kind: 'user', id: `user-${this.next++}`, text, time: '09:12' },
      {
        kind: 'agent',
        id: agentId,
        time: '09:12',
        reasoning: '',
        reasoningStreaming: true,
      },
    ]);
    this.stream(REASONING, 0, 40, (part, done) =>
      this.patch(agentId, {
        reasoning: part,
        reasoningStreaming: !done,
        reasoningSeconds: done ? 6 : null,
      }),
    ).then(() => {
      this.patch(agentId, {
        steps: [
          { label: 'Read the ticket', status: 'done', duration: 380 },
          { label: 'Find the charges for ABC-2041', status: 'running' },
          { label: 'Check the refund policy', status: 'pending' },
        ],
      });
      this.after(900, () =>
        this.patch(agentId, {
          steps: [
            { label: 'Read the ticket', status: 'done', duration: 380 },
            {
              label: 'Find the charges for ABC-2041',
              status: 'done',
              description: '2 charges of €49.00',
              duration: 1240,
            },
            { label: 'Check the refund policy', status: 'done', duration: 910 },
          ],
          tool: {
            name: 'refund_charge',
            state: 'awaiting-approval',
            input: '{ "charge": "ch_2041b", "amount": 49.00 }',
          },
        }),
      );
    });
  }

  approve(): void {
    const agent = this.pendingTool();
    if (!agent) {
      return;
    }
    this.patch(agent.id, { tool: { ...agent.tool!, state: 'running' } });
    this.turns.update((turns) => [
      ...turns,
      {
        kind: 'marker',
        id: 'refunding',
        variant: 'activity',
        label: 'Refunding the charge',
        loading: true,
      },
    ]);
    this.after(1000, () => {
      this.patch(agent.id, {
        tool: {
          ...agent.tool!,
          state: 'done',
          duration: 980,
          output: '{ "refund": "re_3Qk81", "status": "succeeded" }',
        },
        sources: SOURCES,
        streaming: true,
        reply: '',
      });
      this.turns.update((turns) =>
        turns.map((turn) =>
          turn.id === 'refunding'
            ? { ...turn, label: 'Refund sent', loading: false }
            : turn,
        ),
      );
      this.stream(APPROVED_REPLY, 0, 30, (part, done) =>
        this.patch(agent.id, { reply: part, streaming: !done }),
      ).then(() => this.busy.set(false));
    });
  }

  deny(): void {
    const agent = this.pendingTool();
    if (!agent) {
      return;
    }
    this.patch(agent.id, {
      tool: { ...agent.tool!, state: 'denied' },
      reply: DENIED_REPLY,
    });
    this.busy.set(false);
  }

  /** Stops the script where it is. */
  stop(): void {
    this.cancel();
    this.turns.update((turns) =>
      turns.map((turn) =>
        turn.kind === 'agent'
          ? { ...turn, streaming: false, reasoningStreaming: false }
          : turn,
      ),
    );
    this.busy.set(false);
  }

  cancel(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  private pendingTool(): ElAgentChatAgentTurn | null {
    const turn = this.turns().find(
      (item): item is ElAgentChatAgentTurn =>
        item.kind === 'agent' && item.tool?.state === 'awaiting-approval',
    );
    return turn ?? null;
  }

  private patch(id: string, change: Partial<ElAgentChatAgentTurn>): void {
    this.turns.update((turns) =>
      turns.map((turn) =>
        turn.id === id && turn.kind === 'agent' ? { ...turn, ...change } : turn,
      ),
    );
  }

  private after(ms: number, run: () => void): void {
    this.timers.push(setTimeout(run, ms / this.speed));
  }

  private stream(
    text: string,
    from: number,
    interval: number,
    write: (part: string, done: boolean) => void,
  ): Promise<void> {
    return new Promise((resolve) => {
      const tick = (end: number) => {
        const done = end >= text.length;
        write(text.slice(0, end), done);
        if (done) {
          resolve();
        } else {
          this.after(interval, () => tick(end + 6));
        }
      };
      tick(from + 6);
    });
  }
}
