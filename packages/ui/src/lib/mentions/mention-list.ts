import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import type { ElMentionOption } from './mentions-utils';

/**
 * The suggestion list of `el-mentions` and `el-rich-text`: a listbox under the trigger and
 * a status line for screen readers. The field keeps focus and drives it with
 * `aria-activedescendant`; the list only shows the options and reports picks.
 */
@Component({
  selector: 'el-mention-list',
  templateUrl: './mention-list.html',
  styleUrl: './mention-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-mention-list',
  },
})
export class ElMentionList {
  /** Id of the listbox; option `i` has the id `<listId>-<i>`. */
  readonly listId = input.required<string>();
  readonly options = input<readonly ElMentionOption[]>([]);
  /** Index of the highlighted option. */
  readonly active = input(0);
  readonly open = input(false);
  /** Accessible name of the list. */
  readonly label = input('Suggestions');
  /** Shown when nothing matches. */
  readonly emptyText = input('No matches');
  /** Offset from the positioned parent, in pixels. */
  readonly top = input(0);
  readonly left = input(0);

  /** An option was clicked. Disabled options are reported too: the field ignores them. */
  readonly picked = output<ElMentionOption>();
  /** The pointer moved onto option `i`. */
  readonly hovered = output<number>();

  protected readonly status = computed(() => {
    if (!this.open()) {
      return '';
    }
    const count = this.options().length;
    if (count === 0) {
      return this.emptyText();
    }
    return count === 1 ? '1 suggestion' : `${count} suggestions`;
  });

  protected optionId(index: number): string {
    return `${this.listId()}-${index}`;
  }

  protected keepFocus(event: Event): void {
    event.preventDefault();
  }
}
