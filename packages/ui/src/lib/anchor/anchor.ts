import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion } from '../motion/motion';

/** One link of the table of contents. */
export interface ElAnchorItem {
  /** Id of the target element, without `#`. */
  readonly id: string;
  readonly label: string;
  /** Heading level, such as 2 or 3. Deeper levels are indented under the shallowest one. */
  readonly level?: number;
}

/** Turns heading text into an id: lower case, words joined by `-`. */
export function anchorSlug(text: string): string {
  return (
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

/**
 * Items from the headings in `container` that match `selector`. A heading without an id
 * gets one from its text, made unique in the document.
 */
export function anchorItemsFromHeadings(
  container: ParentNode,
  selector: string,
): ElAnchorItem[] {
  const doc = (container as Node).ownerDocument ?? (container as Document);
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).map(
    (heading) => {
      if (!heading.id) {
        const base = anchorSlug(heading.textContent ?? '');
        let id = base;
        for (let n = 2; doc.getElementById(id); n++) {
          id = `${base}-${n}`;
        }
        heading.id = id;
      }
      const level = Number(/^H([1-6])$/.exec(heading.tagName)?.[1] ?? 2);
      return {
        id: heading.id,
        label: (heading.textContent ?? '').trim(),
        level,
      };
    },
  );
}

/**
 * The current section: the last target whose top has reached `line` (pixels from the top of
 * the scroll area), the first one before any has, or the last one when the area is scrolled
 * to the end.
 */
export function anchorCurrent(
  tops: readonly number[],
  line: number,
  atEnd: boolean,
): number {
  if (tops.length === 0) {
    return -1;
  }
  if (atEnd) {
    return tops.length - 1;
  }
  let current = 0;
  tops.forEach((top, index) => {
    if (top <= line) {
      current = index;
    }
  });
  return current;
}

/** Pixels below the offset line a heading counts as reached, so a heading scrolled to exactly the line is current. */
const LINE_SLACK = 8;
/** Longest a smooth scroll is allowed to hold the clicked item before tracking resumes. */
const SCROLL_LOCK_MS = 1200;

/**
 * A table of contents that follows the scroll. Give it `items`, or a `container` to read
 * headings from. The link of the section in view has `aria-current="location"`. Clicking
 * scrolls smoothly to the section (at once under reduced motion), below `offset` pixels of
 * sticky header, and moves focus there.
 */
@Component({
  selector: 'el-anchor',
  templateUrl: './anchor.html',
  styleUrl: './anchor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-anchor',
  },
})
export class ElAnchor {
  private readonly motion = inject(ElMotion);
  private readonly destroyRef = inject(DestroyRef);

  /** The links. Leave empty to read them from `container`. */
  readonly items = input<readonly ElAnchorItem[]>([]);
  /** Element to read headings from when `items` is empty. */
  readonly container = input<HTMLElement | null | undefined>(undefined);
  /** Headings to read from `container`. */
  readonly selector = input('h2, h3');
  /** The element that scrolls. Unset, the page scrolls. */
  readonly scrollRoot = input<HTMLElement | null | undefined>(undefined);
  /** Height of a sticky header in pixels: sections scroll to below it and count as current there. */
  readonly offset = input(0);
  /** Name of the navigation landmark. */
  readonly ariaLabel = input('On this page');
  /** Writes the section's id to the address bar on click, without a new history entry. */
  readonly updateHash = input(true);
  /** Id of the current section. Two-way with `[(active)]`. */
  readonly active = model('');

  /** Fires with the item a reader clicked. */
  readonly navigate = output<ElAnchorItem>();

  private readonly readItems = signal<readonly ElAnchorItem[]>([]);
  protected readonly links = computed(() => {
    const given = this.items();
    return given.length ? given : this.readItems();
  });
  protected readonly baseLevel = computed(() =>
    Math.min(...this.links().map((item) => item.level ?? 2), 6),
  );

  private observer: IntersectionObserver | null = null;
  private lockedUntil = 0;
  private frame = 0;
  private browser = false;
  private teardownScroll: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      this.browser = true;
      this.refresh();
    });

    effect(() => {
      // Rebuild tracking when the inputs it depends on change.
      this.items();
      this.container();
      this.selector();
      this.scrollRoot();
      this.offset();
      if (untracked(() => this.browser)) {
        untracked(() => this.refresh());
      }
    });

    this.destroyRef.onDestroy(() => this.stop());
  }

  /** Reads the headings again and restarts tracking, for content that changed. */
  refresh(): void {
    if (!this.browser) {
      return;
    }
    const container = this.container();
    if (!this.items().length && container) {
      this.readItems.set(anchorItemsFromHeadings(container, this.selector()));
    }
    this.track();
  }

  protected labelLevel(item: ElAnchorItem): number {
    return Math.max(
      0,
      Math.min(3, (item.level ?? this.baseLevel()) - this.baseLevel()),
    );
  }

  protected onClick(event: MouseEvent, item: ElAnchorItem): void {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = this.targetOf(item.id);
    if (!target) {
      return;
    }
    event.preventDefault();
    const reduced = this.motion.reduced();
    this.active.set(item.id);
    this.lockedUntil = reduced ? 0 : Date.now() + SCROLL_LOCK_MS;

    const root = this.scrollRoot();
    const offset = Number(this.offset()) || 0;
    const behavior: ScrollBehavior = reduced ? 'instant' : 'smooth';
    if (root) {
      const top =
        target.getBoundingClientRect().top -
        (root.getBoundingClientRect().top + root.clientTop) +
        root.scrollTop -
        offset;
      root.scrollTo({ top, behavior });
    } else {
      const view = target.ownerDocument.defaultView;
      const top =
        target.getBoundingClientRect().top + (view?.scrollY ?? 0) - offset;
      view?.scrollTo({ top, behavior });
    }

    // Keyboard and screen reader users continue reading from the section.
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });

    if (this.updateHash()) {
      const view = target.ownerDocument.defaultView;
      view?.history.replaceState(
        view.history.state,
        '',
        `#${encodeURIComponent(item.id)}`,
      );
    }
    this.navigate.emit(item);
  }

  private targetOf(id: string): HTMLElement | null {
    const scope = this.scrollRoot() ?? this.container();
    const doc = scope?.ownerDocument ?? globalThis.document;
    return doc?.getElementById(id) ?? null;
  }

  private track(): void {
    this.stop();
    const targets = this.links()
      .map((item) => this.targetOf(item.id))
      .filter((el): el is HTMLElement => !!el);
    if (!targets.length || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const root = this.scrollRoot() ?? null;
    const offset = Math.max(0, Number(this.offset()) || 0);
    // A target crossing the line below the sticky header changes its intersection.
    this.observer = new IntersectionObserver(() => this.schedule(), {
      root,
      rootMargin: `-${offset}px 0px 0px 0px`,
      threshold: [0, 1],
    });
    targets.forEach((target) => this.observer?.observe(target));

    // The end of the area can be reached without a crossing: short last sections.
    const scroller: HTMLElement | Window | null =
      root ?? targets[0].ownerDocument.defaultView;
    const onScroll = () => this.schedule();
    scroller?.addEventListener('scroll', onScroll, { passive: true });
    this.teardownScroll = () =>
      scroller?.removeEventListener('scroll', onScroll);
    this.schedule();
  }

  private schedule(): void {
    const view = globalThis.window;
    if (!view || this.frame) {
      return;
    }
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.update();
    });
  }

  private update(): void {
    if (Date.now() < this.lockedUntil) {
      this.schedule();
      return;
    }
    const links = this.links();
    const root = this.scrollRoot();
    const rootTop = root
      ? root.getBoundingClientRect().top + root.clientTop
      : 0;
    const tops = links.map((item) => {
      const target = this.targetOf(item.id);
      return target
        ? target.getBoundingClientRect().top - rootTop
        : Number.POSITIVE_INFINITY;
    });
    let atEnd: boolean;
    if (root) {
      atEnd =
        root.scrollHeight > root.clientHeight &&
        root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
    } else {
      const doc = globalThis.document.documentElement;
      atEnd =
        doc.scrollHeight > globalThis.innerHeight &&
        globalThis.scrollY + globalThis.innerHeight >= doc.scrollHeight - 2;
    }
    const index = anchorCurrent(
      tops,
      (Number(this.offset()) || 0) + LINE_SLACK,
      atEnd,
    );
    const id = index >= 0 ? links[index].id : '';
    if (id !== this.active()) {
      this.active.set(id);
    }
  }

  private stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.teardownScroll?.();
    this.teardownScroll = null;
    if (this.frame) {
      globalThis.cancelAnimationFrame?.(this.frame);
      this.frame = 0;
    }
  }
}
