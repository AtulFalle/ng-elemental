import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  type OnInit,
  signal,
} from '@angular/core';
import { EL_SEGMENTED_BUTTON } from './segmented-button.token';

@Component({
  selector: 'el-segmented-button-item',
  templateUrl: './segmented-button-item.html',
  styleUrl: './segmented-button-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-segmented-button-item',
    '[class.el-segmented-button-item--selected]': 'selected()',
    '[class.el-segmented-button-item--indicated]': 'group.indicated()',
    '[class.el-segmented-button-item--readonly]': 'group.readonly()',
    role: 'radio',
    '[attr.aria-checked]': 'selected()',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(click)': 'select()',
    '(keydown.enter)': 'select()',
    '(keydown.space)': 'onSpace($event)',
  },
})
export class ElSegmentedButtonItem implements OnInit {
  protected readonly group = inject(EL_SEGMENTED_BUTTON);
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * True once Angular has set `value`. An item inside an `@for` gets its inputs in its own
   * view, after earlier items' host bindings have already asked the group for the tab stop,
   * so the group skips items until this is set.
   */
  readonly bound = signal(false);

  protected readonly selected = computed(
    () => this.group.value() === this.value(),
  );

  protected readonly isDisabled = computed(() =>
    this.group.isItemDisabled(this.disabled()),
  );

  protected readonly tabIndex = computed(() =>
    this.group.tabStop() === this ? 0 : -1,
  );

  ngOnInit(): void {
    this.bound.set(true);
  }

  select(): void {
    if (this.isDisabled()) {
      return;
    }
    this.group.select(this.value());
  }

  onSpace(event: Event): void {
    event.preventDefault();
    this.select();
  }

  focus(options?: FocusOptions): void {
    this.elementRef.nativeElement.focus(options);
  }
}
