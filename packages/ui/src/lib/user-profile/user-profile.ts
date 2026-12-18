import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ElAvatar } from '../avatar/avatar';
import { ElInitialsPipe } from '../initials/initials';

@Component({
  selector: 'el-user-profile',
  imports: [ElAvatar, ElInitialsPipe],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElUserProfile {
  readonly name = input.required<string>();
  readonly src = input('');
  readonly subtitle = input('');
  readonly email = input('');
}
