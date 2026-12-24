import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElAttachment } from '../attachment/attachment';
import { ElAttachmentAction } from '../attachment/attachment-action';
import { ElAttachmentActions } from '../attachment/attachment-actions';
import { ElAttachmentContent } from '../attachment/attachment-content';
import { ElAttachmentDescription } from '../attachment/attachment-description';
import { ElAttachmentMedia } from '../attachment/attachment-media';
import { ElAttachmentTitle } from '../attachment/attachment-title';
import { ElIcon } from '../icon/icon';
import { elIconFileText } from '../icon/icons';
import { ElChatList } from './chat-list';
import { ElChatMessage } from './chat-message';
import {
  ElChatInput,
  ElChatInputActions,
  ElChatInputAttachments,
} from './chat-input';

interface ChatInputArgs {
  placeholder: string;
  busy: boolean;
  disabled: boolean;
  maxRows: number;
  attachable: boolean;
  send: (text: string) => void;
  stop: () => void;
  attach: (files: File[]) => void;
}

const field = (root: HTMLElement) =>
  root.querySelector('.el-chat-input__field') as HTMLTextAreaElement;
const sendButton = (root: HTMLElement) =>
  root.querySelector('.el-chat-input__send button') as HTMLButtonElement;

const meta: Meta<ChatInputArgs> = {
  title: 'Components/Chat/Chat Input',
  args: {
    placeholder: 'Write a message',
    busy: false,
    disabled: false,
    maxRows: 8,
    attachable: false,
    send: fn(),
    stop: fn(),
    attach: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElChatInput] },
    template: `<div style="max-width: 40rem">
      <el-chat-input [placeholder]="placeholder" [busy]="busy" [disabled]="disabled"
        [maxRows]="maxRows" [attachable]="attachable"
        (send)="send($event)" (stop)="stop()" (attach)="attach($event)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ChatInputArgs>;

/** Enter sends the trimmed text and clears the field; Shift + Enter adds a line. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const text = canvas.getByRole('textbox', { name: 'Message' });
    await expect(text).toHaveAccessibleDescription(
      'Enter sends, Shift + Enter adds a line.',
    );
    const send = canvas.getByRole('button', { name: 'Send' });
    await expect(send).toBeDisabled();

    // Enter on an empty field sends nothing.
    await userEvent.click(text);
    await userEvent.keyboard('{Enter}');
    await expect(args.send).not.toHaveBeenCalled();

    await userEvent.type(text, '  Where is my refund?');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await userEvent.type(text, 'Invoice INV-2041  ');
    await expect(field(canvasElement).value).toBe(
      '  Where is my refund?\nInvoice INV-2041  ',
    );
    await expect(send).toBeEnabled();

    await userEvent.keyboard('{Enter}');
    await expect(args.send).toHaveBeenCalledWith(
      'Where is my refund?\nInvoice INV-2041',
    );
    await expect(field(canvasElement).value).toBe('');
    await expect(send).toBeDisabled();
    await expect(text).toHaveFocus();
  },
};

/** While an input method composes a word, Enter picks the word and does not send. */
export const Composing: Story = {
  name: 'Input method composing',
  play: async ({ args, canvas }) => {
    const text = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.type(text, 'こんにちは');

    text.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    // Some browsers fire keydown after compositionend with keyCode 229.
    text.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 229,
        bubbles: true,
        cancelable: true,
      }),
    );
    await expect(args.send).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    await expect(args.send).toHaveBeenCalledWith('こんにちは');
  },
};

/** The send button sends too, and focus goes back to the field. */
export const SendButton: Story = {
  name: 'Send with the button',
  play: async ({ args, canvas }) => {
    const text = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.type(text, 'Thanks!');
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(args.send).toHaveBeenCalledWith('Thanks!');
    await expect(text).toHaveFocus();
  },
};

/** While a reply comes in: Stop instead of Send, Escape stops, Enter waits. */
export const Busy: Story = {
  name: 'Reply in progress',
  args: { busy: true },
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Send' })).toBeNull();
    const stop = canvas.getByRole('button', { name: 'Stop' });

    const text = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.type(text, 'One more thing');
    await userEvent.keyboard('{Enter}');
    await expect(args.send).not.toHaveBeenCalled();
    await expect(text).toHaveValue('One more thing');

    await userEvent.keyboard('{Escape}');
    await expect(args.stop).toHaveBeenCalledTimes(1);
    await userEvent.click(stop);
    await expect(args.stop).toHaveBeenCalledTimes(2);
    await expect(text).toHaveFocus();
  },
};

/** The field grows line by line up to `maxRows`, then scrolls. */
export const Grows: Story = {
  name: 'Grows with the text',
  args: { maxRows: 4 },
  play: async ({ canvas, canvasElement }) => {
    const text = canvas.getByRole('textbox', { name: 'Message' });
    const el = field(canvasElement);
    const one = el.getBoundingClientRect().height;

    await userEvent.click(text);
    await userEvent.keyboard('Line 1{Shift>}{Enter}{/Shift}Line 2');
    const two = el.getBoundingClientRect().height;
    await expect(two).toBeGreaterThan(one * 1.5);

    for (let i = 3; i <= 9; i++) {
      await userEvent.keyboard(`{Shift>}{Enter}{/Shift}Line ${i}`);
    }
    const capped = el.getBoundingClientRect().height;
    await expect(capped).toBeLessThan(one * 4.5);
    await expect(getComputedStyle(el).overflowY).toBe('auto');

    // Sending shrinks it back to one line.
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(el.getBoundingClientRect().height).toBeCloseTo(one, 0),
    );
  },
};

@Component({
  selector: 'el-chat-input-files-story',
  imports: [
    ElChatInput,
    ElChatInputAttachments,
    ElAttachment,
    ElAttachmentMedia,
    ElAttachmentContent,
    ElAttachmentTitle,
    ElAttachmentDescription,
    ElAttachmentActions,
    ElAttachmentAction,
    ElIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="max-width: 40rem">
    <el-chat-input
      attachable
      accept=".pdf,.png,.jpg"
      [allowEmpty]="files().length > 0"
      (attach)="add($event)"
      (send)="
        sent.set($event + ' + ' + files().length + ' files'); files.set([])
      "
    >
      @if (files().length) {
        <div elChatInputAttachments style="display: contents">
          @for (file of files(); track file.name) {
            <el-attachment size="sm" style="max-width: 16rem">
              <el-attachment-media
                ><el-icon [icon]="fileIcon"
              /></el-attachment-media>
              <el-attachment-content>
                <el-attachment-title>{{ file.name }}</el-attachment-title>
                <el-attachment-description
                  >{{ file.size }} bytes</el-attachment-description
                >
              </el-attachment-content>
              <el-attachment-actions>
                <el-attachment-action
                  [ariaLabel]="'Remove ' + file.name"
                  (clicked)="remove(file)"
                />
              </el-attachment-actions>
            </el-attachment>
          }
        </div>
      }
    </el-chat-input>
    <p data-testid="sent">{{ sent() }}</p>
  </div>`,
})
class ChatInputFilesStory {
  protected readonly fileIcon = elIconFileText;
  protected readonly files = signal<File[]>([]);
  protected readonly sent = signal('');

  protected add(files: File[]): void {
    this.files.update((list) => [...list, ...files]);
  }

  protected remove(file: File): void {
    this.files.update((list) => list.filter((f) => f !== file));
  }
}

/** Files from the attach button or a paste show above the text; they can be sent alone. */
export const Attachments: Story = {
  render: () => ({
    moduleMetadata: { imports: [ChatInputFilesStory] },
    template: `<el-chat-input-files-story />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const attach = canvas.getByRole('button', { name: 'Attach files' });
    await expect(attach).toBeVisible();
    const input = canvasElement.querySelector(
      '.el-chat-input__file',
    ) as HTMLInputElement;
    await expect(input).toHaveAttribute('accept', '.pdf,.png,.jpg');

    const invoice = new File(['%PDF'], 'invoice-INV-2041.pdf', {
      type: 'application/pdf',
    });
    await userEvent.upload(input, invoice);
    await expect(await canvas.findByText('invoice-INV-2041.pdf')).toBeVisible();

    // A pasted screenshot is attached instead of pasted as text.
    const text = canvas.getByRole('textbox', { name: 'Message' });
    const data = new DataTransfer();
    data.items.add(new File(['png'], 'screenshot.png', { type: 'image/png' }));
    text.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
    await expect(await canvas.findByText('screenshot.png')).toBeVisible();

    // With files attached, Send works without text.
    const send = canvas.getByRole('button', { name: 'Send' });
    await expect(send).toBeEnabled();
    await userEvent.click(send);
    await expect(canvas.getByTestId('sent')).toHaveTextContent(/\+ 2 files$/);
    await expect(canvas.queryByText('screenshot.png')).toBeNull();
  },
};

/** Extra tools go in the bar between the attach and send buttons. */
export const WithActions: Story = {
  name: 'Extra buttons',
  render: () => ({
    moduleMetadata: { imports: [ElChatInput, ElChatInputActions] },
    template: `<div style="max-width: 40rem">
      <el-chat-input attachable>
        <select elChatInputActions aria-label="Reply as"
          style="font: inherit; font-size: 0.8125rem; padding: 0.25rem; border-radius: var(--el-radius-sm); border: 1px solid var(--el-color-outline-variant); background: var(--el-color-surface); color: var(--el-color-on-surface)">
          <option>Reply to customer</option>
          <option>Internal note</option>
        </select>
      </el-chat-input>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole('combobox', { name: 'Reply as' });
    const bar = canvasElement.querySelector('.el-chat-input__bar');
    await expect(bar?.contains(select)).toBe(true);
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    attachable: true,
    placeholder: 'This ticket is closed',
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Message' }),
    ).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Send' })).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Attach files' }),
    ).toBeDisabled();
  },
};

@Component({
  selector: 'el-chat-input-chat-story',
  imports: [ElChatList, ElChatMessage, ElChatInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div
    style="display: grid; grid-template-rows: 18rem auto; gap: 0.75rem; max-width: 40rem"
  >
    <el-chat-list ariaLabel="Ticket #4821">
      @for (message of messages(); track $index) {
        <el-chat-message
          [outgoing]="message.outgoing"
          [sender]="message.outgoing ? '' : 'Support'"
        >
          {{ message.text }}
        </el-chat-message>
      }
    </el-chat-list>
    <el-chat-input (send)="write($event)" />
  </div>`,
})
class ChatInputChatStory {
  protected readonly messages = signal([
    {
      outgoing: false,
      text: 'Hi Maya, I have started a refund of €49.00 to the Visa ending 4242.',
    },
  ]);

  protected write(text: string): void {
    this.messages.update((list) => [...list, { outgoing: true, text }]);
  }
}

/** Under an `el-chat-list`: what you send appears as your message. */
export const InAChat: Story = {
  name: 'Under a chat list',
  render: () => ({
    moduleMetadata: { imports: [ChatInputChatStory] },
    template: `<el-chat-input-chat-story />`,
  }),
  play: async ({ canvas }) => {
    const text = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.type(text, 'Thanks, how long will it take?{Enter}');
    await expect(canvas.getAllByRole('article')).toHaveLength(2);
    await expect(canvas.getAllByRole('article')[1]).toHaveTextContent(
      'Thanks, how long will it take?',
    );
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElChatInput] },
    template: `<div dir="rtl" style="width: 288px">
      <el-chat-input attachable placeholder="اكتب رسالة" ariaLabel="رسالة" sendLabel="إرسال" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const send = canvas.getByRole('button', { name: 'إرسال' });
    const attach = canvas.getByRole('button', { name: 'Attach files' });
    // In RTL the send button is on the left, the attach button on the right.
    await expect(send.getBoundingClientRect().left).toBeLessThan(
      attach.getBoundingClientRect().left,
    );
    const host = canvasElement.querySelector('el-chat-input') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    await expect(sendButton(canvasElement)).toBeDisabled();
  },
};
