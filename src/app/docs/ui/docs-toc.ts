import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { elSelectionIndicator } from '@ng-elemental/ui/motion/motion';
import { filter } from 'rxjs/operators';

export interface DocsTocItem {
  id: string;
  label: string;
}

/**
 * The reading line, measured from the top of the viewport: a quarter of the way down,
 * and never above the sticky header (3.5rem) plus 2.5rem of room.
 */
function readingLine(): number {
  const rem =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return Math.max(6 * rem, window.innerHeight * 0.25);
}

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureUniqueId(base: string, used: Set<string>): string {
  let id = base || 'section';
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

@Component({
  selector: 'app-docs-toc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './docs-toc.html',
  styleUrl: './docs-toc.scss',
})
export class DocsToc {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  protected readonly items = signal<DocsTocItem[]>([]);
  protected readonly activeId = signal('');

  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  protected readonly indicated = elSelectionIndicator({
    container: () => this.list()?.nativeElement,
    selector: '.docs-toc__link--active',
    mode: () => 'slide',
    track: () => [this.activeId(), this.items()],
  });

  private headings: HTMLElement[] = [];
  private frame = 0;
  private harvestTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.scheduleHarvest());

    const onScroll = () => this.scheduleUpdate();
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
    }

    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (this.frame) {
        cancelAnimationFrame(this.frame);
      }
      if (this.harvestTimer) {
        clearTimeout(this.harvestTimer);
      }
    });

    afterNextRender(() => this.scheduleHarvest());
  }

  private scheduleHarvest(): void {
    if (this.harvestTimer) {
      clearTimeout(this.harvestTimer);
    }
    this.harvestTimer = setTimeout(() => this.harvest(), 50);
  }

  private harvest(): void {
    this.headings = [];

    const root = this.host.nativeElement
      .closest('.docs-shell')
      ?.querySelector('main.docs-main .docs-page');
    if (!(root instanceof HTMLElement)) {
      this.items.set([]);
      this.activeId.set('');
      return;
    }

    const headings = Array.from(root.querySelectorAll('h2'));
    const used = new Set<string>();
    const next: DocsTocItem[] = [];
    const found: HTMLElement[] = [];

    for (const heading of headings) {
      // Card titles inside a live example or block preview are not page sections.
      if (
        !(heading instanceof HTMLHeadingElement) ||
        heading.closest('app-docs-example, app-docs-motion-preview, app-docs-block-preview')
      ) {
        continue;
      }
      const label = heading.textContent?.trim() ?? '';
      if (!label) {
        continue;
      }
      const existing = heading.id.trim();
      const id = ensureUniqueId(existing || slugify(label), used);
      if (heading.id !== id) {
        heading.id = id;
      }
      next.push({ id, label });
      found.push(heading);
    }

    this.items.set(next);
    this.headings = found;
    this.updateActive();
  }

  private scheduleUpdate(): void {
    if (this.frame || this.headings.length === 0) {
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.updateActive();
    });
  }

  /**
   * The active item is the last heading whose top has passed the reading line.
   * Reading position, not visibility, so a fast scroll or a long section
   * can't leave an earlier heading highlighted. At the bottom of the page the last
   * heading wins, since it may never reach the line.
   */
  private updateActive(): void {
    const headings = this.headings;
    if (headings.length === 0) {
      this.activeId.set('');
      return;
    }
    const doc = document.documentElement;
    const atBottom =
      window.scrollY > 0 &&
      window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
    const line = readingLine();
    let active = headings[0];
    if (atBottom) {
      active = headings[headings.length - 1];
    } else {
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) {
          active = heading;
        } else {
          break;
        }
      }
    }
    this.activeId.set(active.id);
  }
}
