import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { ElTimeOption } from './time';

let nextTimeListId = 0;

/**
 * A list of times that follows the ARIA listbox pattern. `el-time-picker` drives it from its
 * text field (the field keeps focus and points at the active time); `el-date-time-picker`
 * puts it next to the calendar, where the list itself takes focus.
 */
@Component({
  selector: 'el-time-list',
  templateUrl: './time-list.html',
  styleUrl: './time-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-time-list',
    '[class.el-time-list--focusable]': 'focusable()',
  },
})
export class ElTimeList {
  private readonly injector = inject(Injector);
  private readonly listRef = viewChild.required<ElementRef<HTMLElement>>('list');

  readonly options = input.required<readonly ElTimeOption[]>();
  /** The picked time, in seconds since midnight. */
  readonly selected = input<number | null>(null);
  /** Index of the option the keyboard is on; -1 for none. */
  readonly active = model(-1);
  /**
   * The list is a tab stop and handles its own keys. Off when a text field owns the keys
   * and points at the active option with `aria-activedescendant`.
   */
  readonly focusable = input(false, { transform: booleanAttribute });
  readonly listId = input(`el-time-list-${nextTimeListId++}`);
  readonly ariaLabel = input('Times');
  readonly disabled = input(false, { transform: booleanAttribute });

  /** A time was picked with a click, Enter or Space. */
  readonly picked = output<number>();

  /** Id of the active option, for `aria-activedescendant`. */
  readonly activeId = computed(() => {
    const option = this.options()[this.active()];
    return option ? this.optionId(option) : null;
  });

  protected optionId(option: ElTimeOption): string {
    return `${this.listId()}-${option.seconds}`;
  }

  /** Index of the option nearest to `seconds` that can be picked, at or after it if possible. */
  nearestIndex(seconds: number | null): number {
    const options = this.options();
    if (seconds !== null) {
      const exact = options.findIndex((o) => o.seconds === seconds);
      if (exact >= 0) {
        return exact;
      }
      const after = options.findIndex((o) => o.seconds > seconds && !o.disabled);
      if (after >= 0) {
        return after;
      }
    }
    return options.findIndex((o) => !o.disabled);
  }

  /** Moves the active option by `delta`, skipping disabled times and stopping at the ends. */
  move(delta: number): void {
    const options = this.options();
    if (options.length === 0) {
      return;
    }
    let index = this.active();
    if (index < 0) {
      this.active.set(this.nearestIndex(this.selected()));
      this.scrollActiveIntoView();
      return;
    }
    const direction = Math.sign(delta);
    let steps = Math.abs(delta);
    let next = index;
    while (steps > 0) {
      let probe = next + direction;
      while (probe >= 0 && probe < options.length && options[probe].disabled) {
        probe += direction;
      }
      if (probe < 0 || probe >= options.length) {
        break;
      }
      next = probe;
      steps--;
    }
    index = next;
    this.active.set(index);
    this.scrollActiveIntoView();
  }

  /** Moves to the first or last time that can be picked. */
  moveToEdge(edge: 'first' | 'last'): void {
    const options = this.options();
    const indexes = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
    const index = edge === 'first' ? indexes[0] : indexes[indexes.length - 1];
    if (index !== undefined) {
      this.active.set(index);
      this.scrollActiveIntoView();
    }
  }

  /** Picks the active option, if it can be picked. */
  pickActive(): boolean {
    const option = this.options()[this.active()];
    if (!option || option.disabled || this.disabled()) {
      return false;
    }
    this.picked.emit(option.seconds);
    return true;
  }

  /**
   * Scrolls the active option into view: just enough when `center` is false, to the middle of
   * the list when it is true. Call it once the list is rendered.
   */
  scrollActiveIntoView(center = false): void {
    const list = this.listRef().nativeElement;
    const id = this.activeId();
    const item = id ? list.querySelector<HTMLElement>(`[id="${id}"]`) : null;
    if (!item) {
      return;
    }
    // Measured against the list: offsetTop would count from the nearest positioned parent.
    const top =
      item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    const bottom = top + item.offsetHeight;
    if (center) {
      list.scrollTop = top - (list.clientHeight - item.offsetHeight) / 2;
    } else if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }

  /** Scrolls the active option to the middle of the list after the next render. */
  revealActive(): void {
    afterNextRender(() => this.scrollActiveIntoView(true), {
      injector: this.injector,
    });
  }

  /** Focuses the list, when it is `focusable`. */
  focus(options?: FocusOptions): void {
    this.listRef().nativeElement.focus(options);
  }

  protected onOptionClick(index: number): void {
    const option = this.options()[index];
    if (!option || option.disabled || this.disabled()) {
      return;
    }
    this.active.set(index);
    this.picked.emit(option.seconds);
  }

  protected onFocus(): void {
    if (this.active() < 0) {
      this.active.set(this.nearestIndex(this.selected()));
      this.revealActive();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.focusable() || this.disabled()) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        this.move(1);
        break;
      case 'ArrowUp':
        this.move(-1);
        break;
      case 'PageDown':
        this.move(5);
        break;
      case 'PageUp':
        this.move(-5);
        break;
      case 'Home':
        this.moveToEdge('first');
        break;
      case 'End':
        this.moveToEdge('last');
        break;
      case 'Enter':
      case ' ':
        this.pickActive();
        break;
      default:
        return;
    }
    event.preventDefault();
  }
}
