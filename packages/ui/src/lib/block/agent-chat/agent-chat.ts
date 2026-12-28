import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  numberAttribute,
  output,
} from '@angular/core';
import { ElButton } from '../../button/button';
import {
  ElChatInput,
  ElChatInputModel,
  type ElChatCommand,
} from '../../chat/chat-input';
import { ElChatList } from '../../chat/chat-list';
import { ElChatMarker, type ElChatMarkerVariant } from '../../chat/chat-marker';
import { ElChatMessage, ElChatMessageAvatar } from '../../chat/chat-message';
import {
  ElChatModelPicker,
  type ElChatModel,
} from '../../chat/chat-model-picker';
import type { ElSource } from '../../citation/citation';
import { ElCodeBlock } from '../../code-block/code-block';
import { ElAvatar } from '../../avatar/avatar';
import { elIconPlus } from '../../icon/icons';
import { ElMarkdown } from '../../markdown/markdown';
import { ElReasoning } from '../../reasoning/reasoning';
import { ElSources } from '../../sources/sources';
import {
  ElToolCall,
  ElToolCallInput,
  ElToolCallOutput,
  type ElToolCallState,
} from '../../tool-call/tool-call';
import { ElTrace } from '../../trace/trace';
import type { ElTraceStatus } from '../../trace/trace.token';
import { ElTraceStep } from '../../trace/trace-step';

/** A conversation in the history list. */
export interface ElAgentChatConversation {
  readonly id: string;
  readonly title: string;
}

/** One step of an agent turn's trace. `duration` is in milliseconds. */
export interface ElAgentChatStep {
  readonly label: string;
  readonly status: ElTraceStatus;
  readonly description?: string;
  readonly duration?: number | null;
}

/** A tool the agent calls in a turn. `input` and `output` are shown as code. */
export interface ElAgentChatTool {
  readonly name: string;
  readonly state: ElToolCallState;
  readonly input?: string;
  readonly output?: string;
  readonly language?: string;
  readonly duration?: number | null;
}

/** What the person typed. */
export interface ElAgentChatUserTurn {
  readonly kind: 'user';
  readonly id: string;
  readonly text: string;
  readonly time?: string;
}

/** The agent's answer, with the parts it shows while it works. */
export interface ElAgentChatAgentTurn {
  readonly kind: 'agent';
  readonly id: string;
  readonly time?: string;
  /** Reasoning text, shown in `el-reasoning`; streams while `reasoningStreaming`. */
  readonly reasoning?: string;
  readonly reasoningStreaming?: boolean;
  /** Seconds spent thinking, for "Thought for 6 s". */
  readonly reasoningSeconds?: number | null;
  readonly steps?: readonly ElAgentChatStep[];
  readonly tool?: ElAgentChatTool;
  /** The answer in markdown. `[^1]` cites `sources[0]`. */
  readonly reply?: string;
  /** The reply is still arriving. */
  readonly streaming?: boolean;
  readonly sources?: readonly ElSource[];
}

/** A date break, an event or agent activity between turns. */
export interface ElAgentChatMarkerTurn {
  readonly kind: 'marker';
  readonly id: string;
  readonly variant: ElChatMarkerVariant;
  readonly label?: string;
  readonly date?: Date | string | number | null;
  readonly loading?: boolean;
}

export type ElAgentChatTurn =
  ElAgentChatUserTurn | ElAgentChatAgentTurn | ElAgentChatMarkerTurn;

/** Sent by `approve` and `deny`: the turn whose tool it is, and the reason, if one was typed. */
export interface ElAgentChatDecision {
  readonly turnId: string;
  readonly tool: string;
  readonly reason: string;
}

/**
 * An agent chat page: the list of conversations, the thread with markdown replies,
 * reasoning, steps, a tool call that waits for approval, citations and markers, and the
 * prompt input with suggestions, slash commands and a model picker.
 *
 * It shows the `turns` it is given and emits what the person does, so your app runs the
 * agent and updates `turns` as the reply streams in. It lays out by its own width.
 */
@Component({
  selector: 'el-agent-chat-block',
  imports: [
    ElAvatar,
    ElButton,
    ElChatInput,
    ElChatInputModel,
    ElChatList,
    ElChatMarker,
    ElChatMessage,
    ElChatMessageAvatar,
    ElChatModelPicker,
    ElCodeBlock,
    ElMarkdown,
    ElReasoning,
    ElSources,
    ElToolCall,
    ElToolCallInput,
    ElToolCallOutput,
    ElTrace,
    ElTraceStep,
  ],
  templateUrl: './agent-chat.html',
  styleUrl: './agent-chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-agent-chat-block-host' },
})
export class ElAgentChatBlock {
  protected readonly plusIcon = elIconPlus;

  /** The thread, oldest first. */
  readonly turns = input<readonly ElAgentChatTurn[]>([]);
  readonly conversations = input<readonly ElAgentChatConversation[]>([]);
  /** The open conversation's id. Two-way with `[(conversation)]`. */
  readonly conversation = model('');
  /** Name of the agent on its messages. */
  readonly agentName = input('Assistant');
  /** Initials in the agent's avatar. */
  readonly agentInitials = input('AI');
  readonly historyLabel = input('Conversations');
  readonly newChatLabel = input('New chat');
  readonly threadLabel = input('Conversation');
  readonly sourcesLabel = input('');

  // The prompt input
  readonly placeholder = input('Ask a question, or type / for commands');
  readonly suggestions = input<readonly string[]>([]);
  readonly commands = input<readonly ElChatCommand[]>([]);
  readonly models = input<readonly ElChatModel[]>([]);
  /** The chosen model's value. Two-way with `[(model)]`. */
  readonly model = model('');
  readonly contextUsed = input(0, { transform: numberAttribute });
  readonly contextLimit = input(0, { transform: numberAttribute });
  /** A reply is on its way: Send turns into Stop. */
  readonly busy = input(false, { transform: booleanAttribute });
  /** The text in the prompt. Two-way with `[(draft)]`. */
  readonly draft = model('');

  /** The person sent a prompt. */
  readonly send = output<string>();
  /** Stop was pressed while `busy`. */
  readonly stop = output<void>();
  /** The tool call waiting for approval was approved. */
  readonly approve = output<ElAgentChatDecision>();
  /** The tool call waiting for approval was denied. */
  readonly deny = output<ElAgentChatDecision>();
  readonly newChat = output<void>();

  protected asUser(turn: ElAgentChatTurn): ElAgentChatUserTurn | null {
    return turn.kind === 'user' ? turn : null;
  }

  protected asAgent(turn: ElAgentChatTurn): ElAgentChatAgentTurn | null {
    return turn.kind === 'agent' ? turn : null;
  }

  protected asMarker(turn: ElAgentChatTurn): ElAgentChatMarkerTurn | null {
    return turn.kind === 'marker' ? turn : null;
  }

  protected traceSummary(steps: readonly ElAgentChatStep[]): string {
    const done = steps.filter((step) => step.status === 'done').length;
    const ms = steps.reduce((sum, step) => sum + (step.duration ?? 0), 0);
    const running = steps.some(
      (step) => step.status === 'running' || step.status === 'pending',
    );
    if (running) {
      return `Step ${Math.min(done + 1, steps.length)} of ${steps.length}`;
    }
    return ms
      ? `Ran ${steps.length} steps in ${Math.max(1, Math.round(ms / 1000))} s`
      : `Ran ${steps.length} steps`;
  }

  protected onApprove(turn: ElAgentChatAgentTurn, reason: string): void {
    this.approve.emit({ turnId: turn.id, tool: turn.tool?.name ?? '', reason });
  }

  protected onDeny(turn: ElAgentChatAgentTurn, reason: string): void {
    this.deny.emit({ turnId: turn.id, tool: turn.tool?.name ?? '', reason });
  }

  protected onSend(text: string): void {
    this.send.emit(text);
    this.draft.set('');
  }
}
