import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  afterNextRender,
  DestroyRef,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElIcon, type ElIconSource } from '../icon/icon';
import {
  elIconCheck,
  elIconCircleX,
  elIconClock,
  elIconRefresh,
} from '../icon/icons';
import { ElMotion } from '../motion/motion';
import { EL_CHAT_LIST } from './chat.token';

export type ElChatMessageStatus =
  '' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

const STATUS_TEXT: Record<ElChatMessageStatus, string> = {
  '': '',
  sending: 'Sending',
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
  failed: 'Not sent',
};

const STATUS_ICON: Record<ElChatMessageStatus, ElIconSource> = {
  '': '',
  sending: elIconClock,
  sent: elIconCheck,
  delivered: elIconCheck,
  read: elIconCheck,
  failed: elIconCircleX,
};

/** Marks the avatar of a message, usually an `el-avatar`. */
@Directive({ selector: '[elChatMessageAvatar]' })
export class ElChatMessageAvatar {}

/** Marks the actions of a message (copy, reply). They show on hover and focus. */
@Directive({ selector: '[elChatMessageActions]' })
export class ElChatMessageActions {}

/**
 * One message in an `el-chat-list`: a bubble with the sender, the time and,
 * for your own messages, whether it was sent. The content is the text.
 */
@Component({
  selector: 'el-chat-message',
  imports: [ElButton, ElIcon],
  templateUrl: './chat-message.html',
  styleUrl: './chat-message.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'article',
    class: 'el-chat-message',
    '[class.el-chat-message--outgoing]': 'outgoing()',
    '[class.el-chat-message--failed]': 'status() === "failed"',
    '[class.el-chat-message--streaming]': 'streaming()',
    '[class.el-chat-message--enter]': 'enters',
    '[class.el-chat-message--still]': 'reduced()',
    '[attr.aria-label]': 'sender() || null',
    '[attr.aria-busy]': 'streaming() || null',
  },
})
export class ElChatMessage {
  private readonly list = inject(EL_CHAT_LIST, { optional: true });
  private readonly motion = inject(ElMotion);

  /** Name shown above the bubble, e.g. "Priya Shah". Also names the message for screen readers. */
  readonly sender = input('');
  /** Sent by the person using the app: aligned to the end, in the primary colour, not announced. */
  readonly outgoing = input(false, { transform: booleanAttribute });
  /** Display time, e.g. "09:41". Rendered in a `<time>` element. */
  readonly time = input('');
  /** Machine-readable value for `<time datetime>` (ISO 8601). */
  readonly datetime = input('');
  /** Delivery state, shown as a word and an icon after the time. */
  readonly status = input<ElChatMessageStatus>('');
  /** Replaces the word for `status`, e.g. in another language. */
  readonly statusText = input('');
  /** The text is still arriving. Shows a caret, or three dots while there is no text yet. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Read by screen readers for the three dots. */
  readonly typingLabel = input('Typing');
  /** Label of the button on a failed message. */
  readonly retryLabel = input('Retry');

  /** The Retry button of a failed message was pressed. */
  readonly retry = output<void>();

  protected readonly retryIcon = elIconRefresh;
  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly hasAvatar = contentChild(ElChatMessageAvatar);
  protected readonly hasActions = contentChild(ElChatMessageActions);
  protected readonly shownStatus = computed(
    () => this.statusText() || STATUS_TEXT[this.status()] || '',
  );
  protected readonly statusIcon = computed(() => STATUS_ICON[this.status()]);

  private readonly textElement =
    viewChild.required<ElementRef<HTMLElement>>('text');

  /** No text yet: a streaming message shows three dots instead of a caret. */
  protected readonly blank = signal(true);

  constructor() {
    // Projected text changes without an input changing, so watch the DOM.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const element = this.textElement().nativeElement;
      const check = () => this.blank.set(!element.textContent?.trim());
      check();
      if (typeof MutationObserver === 'undefined') {
        return;
      }
      const observer = new MutationObserver(check);
      observer.observe(element, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Arrived after the list first rendered, so it was not there on load. */
  readonly arrived = this.list?.rendered() ?? false;
  /** Rises into place: new, and motion is allowed. */
  protected readonly enters = this.arrived && !this.motion.reduced();

  /** The text as it is now, for announcements. */
  text(): string {
    return (this.textElement().nativeElement.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
