import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ElAvatar } from '../avatar/avatar';

@Component({
  selector: 'el-user-profile',
  imports: [ElAvatar],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElUserProfile {
  readonly name = input.required<string>();
  readonly src = input('');
  readonly subtitle = input('');
  readonly email = input('');

  protected readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/);
    const words = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
    return words.map((word) => Array.from(word)[0]).join('').toUpperCase();
  });
}
