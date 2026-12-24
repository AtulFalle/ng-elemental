import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElField } from '../../field/field';
import { ElInput } from '../../input/input';
import { ElPasswordInput } from '../../password-input/password-input';

/** What your calls return: `ok`, or a message shown above the form. */
export type ElResetPasswordResult = { ok: true } | { ok: false; message: string };

export interface ElNewPassword {
  /** The token from the link in the email. */
  token: string;
  password: string;
}

/** Which screen the block shows. */
export type ElResetPasswordStep = 'request' | 'sent' | 'choose' | 'done';

let nextId = 0;

/**
 * Both halves of a password reset. Without a `token` it asks for the email and
 * calls `requestReset`; open it again with the token from the emailed link and
 * it asks for the new password and calls `resetPassword`. It is a block: change
 * the copy and the layout in your own copy.
 */
@Component({
  selector: 'el-reset-password-block',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ElAlert,
    ElButton,
    ElField,
    ElInput,
    ElPasswordInput,
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-reset-password-block-host' },
})
export class ElResetPasswordBlock {
  protected readonly headingId = `el-reset-password-block-${nextId++}`;

  /** The token from the emailed link, for example read from the route's query. Empty asks for the email. */
  readonly token = input('');
  /**
   * The account's email when the token is known. It goes into a hidden username
   * field, so password managers save the new password for the right account.
   */
  readonly email = input('');
  readonly signInLink = input('/sign-in');
  /** Shortest password accepted. */
  readonly minPasswordLength = input(10);
  /** How long the link works, as said on the "Check your email" screen. Empty leaves it out. */
  readonly linkLifetime = input('30 minutes');
  /** Sends the email with the link. Replace the default, which only waits and succeeds. */
  readonly requestReset = input<(email: string) => Promise<ElResetPasswordResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Saves the new password. Replace the default, which only waits and succeeds. */
  readonly resetPassword = input<(details: ElNewPassword) => Promise<ElResetPasswordResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Emits the email after `requestReset` succeeds. */
  readonly linkSent = output<string>();
  /** Emits after `resetPassword` succeeds; navigate to sign in from here, or let the block link there. */
  readonly passwordReset = output<void>();

  /** Set after a call succeeds; before that the token decides. */
  private readonly finished = signal<'sent' | 'done' | null>(null);

  readonly step = computed<ElResetPasswordStep>(
    () => this.finished() ?? (this.token() ? 'choose' : 'request'),
  );

  protected readonly heading = computed(
    () =>
      ({
        request: 'Reset your password',
        sent: 'Check your email',
        choose: 'Choose a new password',
        done: 'Password changed',
      })[this.step()],
  );

  protected readonly failure = signal('');
  /** The email the link went to, for the "Check your email" screen. */
  protected readonly sentTo = signal('');
  protected readonly resending = signal(false);
  protected readonly resent = signal(false);

  protected readonly request = form(
    signal({ email: '' }),
    (path) => {
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'Enter an email like name@company.com.' });
      disabled(path, () => this.request().submitting());
    },
    {
      submission: {
        action: async (request) => {
          this.failure.set('');
          const address = request.email().value();
          const result = await this.requestReset()(address);
          if (!result.ok) {
            this.failure.set(result.message);
            return undefined;
          }
          this.sentTo.set(address);
          this.finished.set('sent');
          this.linkSent.emit(address);
          return undefined;
        },
      },
    },
  );

  protected readonly choose = form(
    signal({ password: '', confirm: '' }),
    (path) => {
      required(path.password, { message: 'Choose a password.' });
      minLength(path.password, () => this.minPasswordLength(), {
        message: () => `Use at least ${this.minPasswordLength()} characters.`,
      });
      required(path.confirm, { message: 'Type the new password again.' });
      validate(path.confirm, ({ value, valueOf }) =>
        value() && value() !== valueOf(path.password)
          ? { kind: 'mismatch', message: "The two passwords don't match." }
          : undefined,
      );
      disabled(path, () => this.choose().submitting());
    },
    {
      submission: {
        action: async (choose) => {
          this.failure.set('');
          const result = await this.resetPassword()({
            token: this.token(),
            password: choose.password().value(),
          });
          if (!result.ok) {
            this.failure.set(result.message);
            return undefined;
          }
          this.finished.set('done');
          this.passwordReset.emit();
          return undefined;
        },
      },
    },
  );

  private readonly headingRef = viewChild.required<ElementRef<HTMLElement>>('headingEl');
  /** The step the heading was last focused for; the first render keeps focus where it is. */
  private shownStep: ElResetPasswordStep | null = null;

  constructor() {
    // When the screen changes, move focus to the new heading so screen readers read it.
    afterRenderEffect(() => {
      const step = this.step();
      if (this.shownStep !== null && this.shownStep !== step) {
        this.headingRef().nativeElement.focus();
      }
      this.shownStep = step;
    });
  }

  /** Sends the same email again from the "Check your email" screen. */
  protected async resend(): Promise<void> {
    this.resending.set(true);
    this.resent.set(false);
    this.failure.set('');
    const result = await this.requestReset()(this.sentTo());
    this.resending.set(false);
    if (result.ok) {
      this.resent.set(true);
    } else {
      this.failure.set(result.message);
    }
  }

  /** Back to the email form, keeping what was typed. */
  protected useAnotherEmail(): void {
    this.resent.set(false);
    this.failure.set('');
    this.finished.set(null);
  }
}
