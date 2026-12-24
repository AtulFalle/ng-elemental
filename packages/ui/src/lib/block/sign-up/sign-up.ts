import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
  minLength,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElCheckbox } from '../../checkbox/checkbox';
import { ElField } from '../../field/field';
import { ElInput } from '../../input/input';
import { ElPasswordInput } from '../../password-input/password-input';

export interface ElSignUpDetails {
  name: string;
  email: string;
  password: string;
  terms: boolean;
}

/** What your sign-up call returns. A `field` puts the message under that field. */
export type ElSignUpResult =
  | { ok: true }
  | { ok: false; message: string; field?: 'email' | 'password' };

/**
 * A rough score from 0 to 4: length and the kinds of characters used. Replace it
 * with your own rules or a library you trust.
 */
export function elPasswordScore(password: string): number {
  if (!password) {
    return 0;
  }
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) =>
    kind.test(password),
  ).length;
  const lengthPoints = password.length >= 16 ? 2 : password.length >= 10 ? 1 : 0;
  return Math.min(4, Math.max(0, kinds - 1 + lengthPoints));
}

let nextId = 0;

/**
 * A sign-up page: name, email, a new password with a strength meter, and the
 * terms. Pass `signUp` to call your service. It is a block: change the copy and
 * the layout in your own copy.
 */
@Component({
  selector: 'el-sign-up-block',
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
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-sign-up-block-host' },
})
export class ElSignUpBlock {
  protected readonly headingId = `el-sign-up-block-${nextId++}`;

  readonly heading = input('Create your account');
  readonly message = input('It takes a minute. You can invite your team after.');
  readonly signInLink = input('/sign-in');
  readonly termsLink = input('/terms');
  readonly privacyLink = input('/privacy');
  /** Shortest password accepted. */
  readonly minPasswordLength = input(10);
  /** Your sign-up call. Replace the default, which only waits and succeeds. */
  readonly signUp = input<(details: ElSignUpDetails) => Promise<ElSignUpResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Emits the email after `signUp` succeeds; navigate from here. */
  readonly signedUp = output<string>();

  protected readonly failure = signal('');

  protected readonly details = form(
    signal<ElSignUpDetails>({ name: '', email: '', password: '', terms: false }),
    (path) => {
      required(path.name, { message: 'Enter your name.' });
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'Enter an email like name@company.com.' });
      required(path.password, { message: 'Choose a password.' });
      minLength(path.password, () => this.minPasswordLength(), {
        message: () => `Use at least ${this.minPasswordLength()} characters.`,
      });
      required(path.terms, { message: 'Accept the terms to continue.' });
      disabled(path, () => this.details().submitting());
    },
    {
      submission: {
        action: async (details) => {
          this.failure.set('');
          const result = await this.signUp()(details().value());
          if (!result.ok) {
            if (result.field) {
              return { fieldTree: details[result.field], kind: 'server', message: result.message };
            }
            this.failure.set(result.message);
            return undefined;
          }
          this.signedUp.emit(details.email().value());
          return undefined;
        },
      },
    },
  );

  /** Set on the first submit, so the terms message shows even if the box was never touched. */
  protected readonly attempted = signal(false);

  protected readonly termsError = computed(() => {
    const terms = this.details.terms();
    return terms.invalid() && (terms.touched() || this.attempted())
      ? (terms.errors()[0]?.message ?? '')
      : '';
  });

  protected readonly strength = computed(() => {
    const password = this.details.password().value();
    return password ? elPasswordScore(password) : null;
  });
}
