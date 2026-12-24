import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElCheckbox } from '../../checkbox/checkbox';
import { ElField } from '../../field/field';
import { ElInput } from '../../input/input';
import { ElPasswordInput } from '../../password-input/password-input';

export interface ElSignInCredentials {
  email: string;
  password: string;
  remember: boolean;
}

/** What your auth call returns: `ok`, or a message shown above the form. */
export type ElSignInResult = { ok: true } | { ok: false; message: string };

let nextId = 0;

/**
 * A sign-in page: email, password, keep me signed in, and links to reset the
 * password and to create an account. Pass `signIn` to call your auth service.
 * It is a block: change the copy and the layout in your own copy.
 */
@Component({
  selector: 'el-sign-in-block',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ElAlert,
    ElButton,
    ElCheckbox,
    ElField,
    ElInput,
    ElPasswordInput,
  ],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-sign-in-block-host' },
})
export class ElSignInBlock {
  protected readonly headingId = `el-sign-in-block-${nextId++}`;

  readonly heading = input('Sign in');
  readonly message = input('Use the email and password of your account.');
  readonly forgotLink = input('/reset-password');
  readonly signUpLink = input('/sign-up');
  /** Your auth call. Replace the default, which only waits and succeeds. */
  readonly signIn = input<(credentials: ElSignInCredentials) => Promise<ElSignInResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Emits the email after `signIn` succeeds; navigate from here. */
  readonly signedIn = output<string>();

  /** Message of the last failed attempt. */
  protected readonly failure = signal('');

  protected readonly credentials = form(
    signal<ElSignInCredentials>({ email: '', password: '', remember: false }),
    (path) => {
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'Enter an email like name@company.com.' });
      required(path.password, { message: 'Enter your password.' });
      disabled(path, () => this.credentials().submitting());
    },
    {
      submission: {
        action: async (credentials) => {
          this.failure.set('');
          const result = await this.signIn()(credentials().value());
          if (!result.ok) {
            this.failure.set(result.message);
            return undefined;
          }
          this.signedIn.emit(credentials.email().value());
          return undefined;
        },
      },
    },
  );
}
