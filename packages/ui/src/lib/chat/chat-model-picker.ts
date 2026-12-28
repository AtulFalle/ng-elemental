import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { ElBadge } from '../badge/badge';
import { ElSelect, ElSelectItem } from '../select/select';

/** One model in `el-chat-model-picker`. */
export interface ElChatModel {
  /** Sent to your app as the picker's value. */
  readonly value: string;
  /** Name in the trigger and the list, such as "Fast model". */
  readonly label: string;
  /** One line under the name in the list. */
  readonly description?: string;
  /** Short tag beside the name, such as "New". */
  readonly badge?: string;
  readonly disabled?: boolean;
}

/**
 * A small `el-select` for choosing the model a prompt goes to. Put it in the
 * `elChatInputModel` slot of `el-chat-input`; the trigger shows the name, the
 * list adds each model's description and badge.
 */
@Component({
  selector: 'el-chat-model-picker',
  imports: [ElBadge, ElSelect, ElSelectItem],
  template: `
    <el-select
      size="sm"
      [(value)]="value"
      [ariaLabel]="ariaLabel()"
      [disabled]="disabled()"
      [placeholder]="placeholder()"
    >
      @for (option of models(); track option.value) {
        <el-select-item
          [value]="option.value"
          [label]="option.label"
          [disabled]="!!option.disabled"
        >
          <span class="el-chat-model-picker__option">
            <span class="el-chat-model-picker__text">
              <span class="el-chat-model-picker__name">{{ option.label }}</span>
              @if (option.description) {
                <span class="el-chat-model-picker__description">{{
                  option.description
                }}</span>
              }
            </span>
            @if (option.badge) {
              <el-badge size="sm" color="neutral" [content]="option.badge" />
            }
          </span>
        </el-select-item>
      }
    </el-select>
  `,
  styleUrl: './chat-model-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-chat-model-picker' },
})
export class ElChatModelPicker {
  readonly models = input<readonly ElChatModel[]>([]);
  /** The chosen model's `value`. Two-way with `[(value)]`. */
  readonly value = model('');
  /** Accessible name of the picker. */
  readonly ariaLabel = input('Model');
  /** Trigger text before a model is chosen. */
  readonly placeholder = input('Model');
  readonly disabled = input(false, { transform: booleanAttribute });
}
