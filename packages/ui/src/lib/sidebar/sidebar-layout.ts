import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import {
  EL_SIDEBAR,
  type ElSidebarContext,
  type ElSidebarPanel,
} from './sidebar.token';

/**
 * Page frame: an `el-sidebar` next to the content. It owns the open state, the
 * switch to a sheet on narrow screens and the keyboard shortcut, and shares
 * them with the sidebar, its items and every trigger inside.
 */
@Component({
  selector: 'el-sidebar-layout',
  templateUrl: './sidebar-layout.html',
  styleUrl: './sidebar-layout.scss',
  exportAs: 'elSidebarLayout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_SIDEBAR, useExisting: ElSidebarLayout }],
  host: {
    class: 'el-sidebar-layout',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class ElSidebarLayout implements ElSidebarContext {
  /** Open on a wide screen. Closed leaves icons or nothing, see `collapsible`. */
  readonly open = model(true);
  /** Open as a sheet on a narrow screen. */
  readonly openMobile = model(false);
  /** Below this viewport width, in px, the sidebar is a sheet. */
  readonly breakpoint = input(768, { transform: numberAttribute });
  /** Key that toggles the sidebar together with Ctrl or ⌘. Empty turns it off. */
  readonly shortcut = input('b');

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly panel = signal<ElSidebarPanel | null>(null);
  private readonly narrow = signal(false);

  readonly mobile = this.narrow.asReadonly();
  readonly collapsible = computed(() => this.panel()?.collapsible() ?? 'icon');
  readonly expanded = computed(() =>
    this.mobile()
      ? this.openMobile()
      : this.open() || this.collapsible() === 'none',
  );
  readonly collapsed = computed(
    () => !this.mobile() && !this.expanded() && this.collapsible() === 'icon',
  );
  readonly controls = computed(() =>
    this.mobile() && !this.openMobile() ? null : (this.panel()?.id ?? null),
  );

  constructor() {
    const ready = signal(false);
    afterNextRender(() => ready.set(true));

    effect((onCleanup) => {
      const view = this.document.defaultView;
      if (!ready() || !view) {
        return;
      }
      const query = view.matchMedia(
        `(max-width: ${this.breakpoint() - 0.02}px)`,
      );
      const sync = () => {
        this.narrow.set(query.matches);
        if (!query.matches) {
          this.openMobile.set(false);
        }
      };
      untracked(sync);
      query.addEventListener('change', sync);
      onCleanup(() => query.removeEventListener('change', sync));
    });
    inject(DestroyRef).onDestroy(() => this.panel.set(null));
  }

  register(sidebar: ElSidebarPanel): () => void {
    this.panel.set(sidebar);
    return () => {
      if (untracked(this.panel) === sidebar) {
        this.panel.set(null);
      }
    };
  }

  toggle(): void {
    if (this.mobile()) {
      this.openMobile.update((open) => !open);
      return;
    }
    if (this.collapsible() === 'none') {
      return;
    }
    const closing = this.open();
    // An off-screen sidebar cannot keep the focus; hand it to the trigger.
    if (
      closing &&
      this.collapsible() === 'offcanvas' &&
      this.panel()?.contains(this.document.activeElement)
    ) {
      this.host
        .querySelector<HTMLElement>('.el-sidebar-trigger__button')
        ?.focus();
    }
    this.open.set(!closing);
  }

  expand(): void {
    if (this.mobile()) {
      this.openMobile.set(true);
    } else {
      this.open.set(true);
    }
  }

  followed(): void {
    this.openMobile.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const key = this.shortcut().toLowerCase();
    if (
      !key ||
      event.defaultPrevented ||
      event.repeat ||
      event.altKey ||
      event.shiftKey ||
      !(event.ctrlKey || event.metaKey) ||
      event.key.toLowerCase() !== key
    ) {
      return;
    }
    const target = event.target;
    // Ctrl+B is bold in a rich text editor.
    if (target instanceof HTMLElement && target.isContentEditable) {
      return;
    }
    event.preventDefault();
    this.toggle();
  }
}
