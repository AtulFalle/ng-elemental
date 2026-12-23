import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElFieldset } from '@ng-elemental/ui/field/fieldset';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElRadio, ElRadioGroup } from '@ng-elemental/ui/radio/radio-group';
import { registerAccount, type SignupRequest } from './signup-api';

/** The sign-up form with signal forms. Its source is shown on the Forms guide. */
@Component({
  selector: 'app-signup-signal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    FormRoot,
    ElButton,
    ElCheckbox,
    ElField,
    ElFieldset,
    ElInput,
    ElRadio,
    ElRadioGroup,
  ],
  templateUrl: './signup-signal.html',
  styleUrl: './signup.scss',
})
export class SignupSignal {
  protected readonly created = signal('');

  protected readonly signup = form(
    signal<SignupRequest>({
      name: '',
      email: '',
      password: '',
      plan: 'team',
      updates: false,
    }),
    (path) => {
      required(path.name, { message: 'Enter your name.' });
      required(path.email, { message: 'Enter your work email.' });
      email(path.email);
      required(path.password, { message: 'Choose a password.' });
      minLength(path.password, 8);
      // Nothing can be edited while the request is on its way.
      disabled(path, () => this.signup().submitting());
    },
    {
      submission: {
        action: async (signup) => {
          this.created.set('');
          const result = await registerAccount(signup().value());
          if (!result.ok) {
            // Shown under the field, like any other error, until the value changes.
            return {
              fieldTree: signup[result.field],
              kind: 'server',
              message: result.message,
            };
          }
          this.created.set(signup.email().value());
          return undefined;
        },
      },
    },
  );
}
