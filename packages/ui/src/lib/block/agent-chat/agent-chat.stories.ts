import { Component, signal } from '@angular/core';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../../styles/tokens.scss';
import { provideElMotion } from '../../motion/motion';
import { ElAgentChatBlock } from './agent-chat';
import {
  AGENT_CHAT_DEMO_COMMANDS,
  AGENT_CHAT_DEMO_CONVERSATIONS,
  AGENT_CHAT_DEMO_FINISHED,
  AGENT_CHAT_DEMO_MODELS,
  AGENT_CHAT_DEMO_SUGGESTIONS,
  AgentChatDemo,
} from './agent-chat.demo';

/** The block driven by the scripted demo, as an app would drive it from its agent. */
@Component({
  selector: 'el-agent-chat-story-host',
  imports: [ElAgentChatBlock],
  template: `<el-agent-chat-block
    style="height: 46rem"
    agentName="Billing assistant"
    agentInitials="BA"
    [turns]="demo.turns()"
    [busy]="demo.busy()"
    [conversations]="conversations"
    [(conversation)]="conversation"
    [models]="models"
    [(model)]="model"
    [suggestions]="suggestions"
    [commands]="commands"
    [contextUsed]="18200"
    [contextLimit]="128000"
    (send)="demo.start($event)"
    (stop)="demo.stop()"
    (approve)="demo.approve()"
    (deny)="demo.deny()"
  />`,
})
class AgentChatStoryHost {
  readonly demo = new AgentChatDemo(8);
  readonly conversations = AGENT_CHAT_DEMO_CONVERSATIONS;
  readonly conversation = signal('refund');
  readonly models = AGENT_CHAT_DEMO_MODELS;
  readonly model = signal('fast');
  readonly suggestions = AGENT_CHAT_DEMO_SUGGESTIONS;
  readonly commands = AGENT_CHAT_DEMO_COMMANDS;
}

const meta: Meta<ElAgentChatBlock> = {
  title: 'Blocks/Agent chat',
  component: ElAgentChatBlock,
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: {
      ...args,
      turns: AGENT_CHAT_DEMO_FINISHED,
      conversations: AGENT_CHAT_DEMO_CONVERSATIONS,
      models: AGENT_CHAT_DEMO_MODELS,
    },
    moduleMetadata: { imports: [ElAgentChatBlock] },
    template: `<el-agent-chat-block style="height: 46rem" [turns]="turns" [conversations]="conversations" conversation="refund" [models]="models" model="fast" agentName="Billing assistant" agentInitials="BA" (approve)="approve($event)" (deny)="deny($event)" (newChat)="newChat()" />`,
  }),
  args: { approve: fn(), deny: fn(), newChat: fn() } as never,
};

export default meta;
type Story = StoryObj<ElAgentChatBlock>;

/** History, the thread with reasoning, steps and a tool call that waits, and the prompt input. */
export const Default: Story = {
  play: async ({ canvas, args }) => {
    const history = canvas.getByRole('navigation', { name: 'Conversations' });
    await expect(
      within(history).getByRole('button', { name: 'Refund for ABC-2041' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(
      canvas.getByRole('log', { name: 'Conversation' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Thought for 6 s' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: /Ran 3 steps/ }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Approve refund_charge' }),
    );
    await expect(
      (args as unknown as { approve: ReturnType<typeof fn> }).approve,
    ).toHaveBeenCalledWith({
      turnId: 'agent-1',
      tool: 'refund_charge',
      reason: '',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'New chat' }));
    await expect(
      (args as unknown as { newChat: ReturnType<typeof fn> }).newChat,
    ).toHaveBeenCalled();
    await expect(canvas.getByRole('combobox', { name: 'Model' })).toBeVisible();
  },
};

/** The scripted conversation: send, reasoning and steps stream, approve, then a cited reply. */
export const ScriptedDemo: Story = {
  name: 'Scripted demo',
  render: () => ({
    moduleMetadata: { imports: [AgentChatStoryHost] },
    template: `<el-agent-chat-story-host />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Refund the second charge' }),
    );
    const field = canvas.getByRole('combobox', { name: 'Message' });
    await expect(field).toHaveValue('Refund the second charge');
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(field).toHaveValue('');
    const approve = await canvas.findByRole(
      'button',
      { name: 'Approve refund_charge' },
      { timeout: 4000 },
    );
    await userEvent.click(approve);
    await waitFor(
      () =>
        expect(
          canvas.getByRole('link', {
            name: 'Source 1: Refund policy for duplicate charges',
          }),
        ).toBeVisible(),
      { timeout: 4000 },
    );
    await waitFor(
      () =>
        expect(
          canvas.getByRole('button', { name: 'Used 2 sources' }),
        ).toBeVisible(),
      { timeout: 4000 },
    );
    await expect(
      canvasElement.querySelector('.el-chat-marker--activity'),
    ).toHaveTextContent('Refund sent');
  },
};

/** Denying the tool call ends the turn without a refund. */
export const Denied: Story = {
  render: () => ({
    moduleMetadata: { imports: [AgentChatStoryHost] },
    template: `<el-agent-chat-story-host />`,
  }),
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole('combobox', { name: 'Message' }),
      'Refund one of the charges{Enter}',
    );
    const deny = await canvas.findByRole(
      'button',
      { name: 'Deny refund_charge' },
      { timeout: 4000 },
    );
    await userEvent.click(deny);
    await waitFor(() =>
      expect(
        canvas.getByText(
          'Okay, I did not refund anything. Both charges stay on the card.',
        ),
      ).toBeVisible(),
    );
  },
};

/** At 320 px the history becomes a row above the thread, and nothing scrolls sideways. */
export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    props: {
      turns: AGENT_CHAT_DEMO_FINISHED,
      conversations: AGENT_CHAT_DEMO_CONVERSATIONS,
    },
    moduleMetadata: { imports: [ElAgentChatBlock] },
    template: `<div dir="rtl" style="width: 20rem"><el-agent-chat-block style="height: 40rem" [turns]="turns" [conversations]="conversations" conversation="refund" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector(
      '.el-agent-chat-block',
    ) as HTMLElement;
    await expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth + 1);
    const nav = canvasElement.querySelector(
      '.el-agent-chat-block__history',
    ) as HTMLElement;
    const thread = canvasElement.querySelector(
      '.el-agent-chat-block__main',
    ) as HTMLElement;
    await expect(nav.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      thread.getBoundingClientRect().top + 1,
    );
  },
};

/** Reduced motion: the reasoning title does not shimmer while the script runs. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [AgentChatStoryHost] },
    template: `<el-agent-chat-story-host />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.type(
      canvas.getByRole('combobox', { name: 'Message' }),
      'Refund one{Enter}',
    );
    await waitFor(() =>
      expect(
        canvasElement.querySelector('el-reasoning el-shiny-text'),
      ).toHaveClass('el-shiny-text--still'),
    );
  },
};
