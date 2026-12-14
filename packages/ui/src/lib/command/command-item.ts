import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { EL_COMMAND, type ElCommandOption } from './command.token';

let nextCommandItemId = 0;

@Component({
  selector: 'el-command-item',
  templateUrl: './command-item.html',
  styleUrl: './command-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-command-item',
    '[class.el-command-item--active]': 'active()',
    '[class.el-command-item--disabled]': 'disabled()',
    role: 'option',
    '[id]': 'optionId',
    '[attr.aria-selected]': 'active()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.hidden]': 'visible() ? null : ""',
    '(mousedown)': 'onMouseDown($event)',
    '(click)': 'onClick()',
    '(pointermove)': 'onPointerMove()',
  },
})
export class ElCommandItem implements ElCommandOption {
  private readonly command = inject(EL_COMMAND);

  /** Emitted by `el-command` `(selected)` when this item is chosen. */
  readonly value = input.required<string>();
  /** Text matched against the query. Defaults to the item's text content. */
  readonly label = input('');
  /** Extra search terms that are not shown, such as synonyms. */
  readonly keywords = input<readonly string[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Fires when this item is chosen with Enter or a click. */
  readonly selected = output<string>();

  readonly optionId = `el-command-item-${nextCommandItemId++}`;
  readonly element: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;

  protected readonly active = computed(() =>
    this.command.isActive(this.optionId),
  );

  readonly visible = computed(() => this.command.isVisible(this));

  searchText(): string {
    const text = this.label() || this.element.textContent || '';
    return [text, ...this.keywords()].join(' ').toLowerCase();
  }

  emitSelected(): void {
    this.selected.emit(this.value());
  }

  protected onMouseDown(event: Event): void {
    // Keep focus in the search input (aria-activedescendant pattern).
    event.preventDefault();
  }

  protected onClick(): void {
    if (this.disabled()) {
      return;
    }
    this.command.select(this);
  }

  protected onPointerMove(): void {
    if (this.disabled() || this.active()) {
      return;
    }
    this.command.setActive(this.optionId);
  }
}
