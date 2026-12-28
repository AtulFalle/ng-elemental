import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { elIconArrowDown } from '../icon/icons';
import { ElMotion } from '../motion/motion';
import { ElSkeleton } from '../skeleton/skeleton';
import { ElChatMessage } from './chat-message';
import { EL_CHAT_LIST, type ElChatListContext } from './chat.token';

interface Announcement {
  readonly id: number;
  readonly text: string;
}

/** How close to the end, in px, still counts as reading the latest message. */
const AT_BOTTOM = 16;

/**
 * The scrolling list of a conversation. Put `el-chat-message` elements inside.
 * It stays at the newest message while messages arrive or grow, until the
 * reader scrolls up. Messages from others are announced once, when complete.
 */
@Component({
  selector: 'el-chat-list',
  imports: [ElButton, ElSkeleton],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: EL_CHAT_LIST, useExisting: forwardRef(() => ElChatList) },
  ],
  host: {
    class: 'el-chat-list',
  },
})
export class ElChatList implements ElChatListContext {
  private readonly motion = inject(ElMotion);
  private readonly injector = inject(Injector);

  /** Accessible name of the conversation, e.g. "Ticket #4821". */
  readonly ariaLabel = input('Messages');
  /** Earlier messages are loading: shows placeholders and sets `aria-busy`. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Read by screen readers while `loading` is true. */
  readonly loadingLabel = input('Loading messages');
  /** Label of the button that scrolls back down. */
  readonly jumpLabel = input('Jump to latest');
  /** Label of that button when messages arrived while scrolled up. */
  readonly newMessagesLabel = input('New messages');
  /** Announced before the text of one of your messages that failed. */
  readonly failedLabel = input('Not sent');

  protected readonly messages = contentChildren(ElChatMessage, {
    descendants: true,
  });
  protected readonly jumpIcon = elIconArrowDown;
  /** Reading the latest message, so new ones scroll into view. */
  protected readonly atBottom = signal(true);
  /** Messages from others that arrived while scrolled up. */
  protected readonly unseen = signal(0);
  protected readonly announcements = signal<readonly Announcement[]>([]);
  protected readonly empty = computed(
    () => !this.loading() && this.messages().length === 0,
  );

  private readonly viewport =
    viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly content =
    viewChild.required<ElementRef<HTMLElement>>('content');

  private isRendered = false;
  private nextId = 0;
  private readonly counted = new WeakSet<ElChatMessage>();
  private readonly spoken = new WeakSet<ElChatMessage>();
  private readonly failures = new WeakSet<ElChatMessage>();

  constructor() {
    // Messages already there on load, or that came with the end of `loading`,
    // are history: they do not rise in and are not announced.
    afterRenderEffect(() => {
      if (!this.loading()) {
        this.isRendered = true;
      }
    });

    // After render, so a new message's inputs (outgoing, status) are set.
    afterRenderEffect(() => this.track(this.messages()));

    afterNextRender(() => this.observe());
  }

  rendered(): boolean {
    return this.isRendered;
  }

  /** Reads a line out once, such as a marker's "Agent joined the conversation". */
  announceLine(text: string): void {
    this.announce([text]);
  }

  /** Scrolls to the newest message and follows new ones again. */
  scrollToLatest(): void {
    this.atBottom.set(true);
    this.unseen.set(0);
    const viewport = this.viewport().nativeElement;
    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: this.motion.reduced() ? 'instant' : 'smooth',
    });
  }

  protected jump(): void {
    this.scrollToLatest();
    // The button goes away; keep focus in the conversation.
    this.viewport().nativeElement.focus({ preventScroll: true });
  }

  private track(messages: readonly ElChatMessage[]): void {
    const speak: (() => string)[] = [];
    for (const message of messages) {
      const outgoing = message.outgoing();
      const streaming = message.streaming();
      const failed = message.status() === 'failed';

      if (message.arrived && !this.counted.has(message)) {
        this.counted.add(message);
        if (outgoing) {
          // You sent it: follow the conversation again.
          untracked(() => {
            this.atBottom.set(true);
            this.unseen.set(0);
          });
        } else if (!untracked(this.atBottom)) {
          untracked(() => this.unseen.update((count) => count + 1));
        }
      }

      if (
        message.arrived &&
        !outgoing &&
        !streaming &&
        !this.spoken.has(message)
      ) {
        this.spoken.add(message);
        speak.push(() => this.describe(message));
      }

      if (outgoing && failed && !this.failures.has(message)) {
        this.failures.add(message);
        speak.push(() => `${this.failedLabel()}: ${message.text()}`);
      } else if (!failed) {
        this.failures.delete(message);
      }
    }

    if (speak.length) {
      // The text is on the page by now.
      untracked(() => this.announce(speak.map((text) => text())));
    }
  }

  private describe(message: ElChatMessage): string {
    const sender = message.sender();
    const text = message.text();
    return sender ? `${sender}: ${text}` : text;
  }

  private announce(texts: readonly string[]): void {
    const added = texts
      .filter((text) => text.trim())
      .map((text) => ({ id: this.nextId++, text }));
    if (added.length) {
      // Each line is added once and never changed, so it is read once.
      this.announcements.update((list) => [...list, ...added].slice(-3));
    }
  }

  private observe(): void {
    const viewport = this.viewport().nativeElement;
    const content = this.content().nativeElement;

    let lastTop = viewport.scrollTop;

    const follow = () => {
      if (this.atBottom()) {
        viewport.scrollTop = viewport.scrollHeight;
        lastTop = viewport.scrollTop;
      }
    };
    // Only moving up stops following. Content that grows between a scroll
    // and the next follow leaves a gap at the bottom, and that is not the
    // reader leaving.
    const onScroll = () => {
      const top = viewport.scrollTop;
      const distance = viewport.scrollHeight - top - viewport.clientHeight;
      if (distance <= AT_BOTTOM) {
        this.atBottom.set(true);
        this.unseen.set(0);
      } else if (top < lastTop - 1) {
        this.atBottom.set(false);
      }
      lastTop = top;
    };

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(follow);
    observer?.observe(content);
    observer?.observe(viewport);
    viewport.addEventListener('scroll', onScroll, { passive: true });
    follow();

    this.injector.get(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      viewport.removeEventListener('scroll', onScroll);
    });
  }
}
