import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  hidden,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElCheckbox } from '../../checkbox/checkbox';
import { ElField } from '../../field/field';
import { ElInput } from '../../input/input';
import { ElOtpInput } from '../../otp-input/otp-input';

/** `code` from an app or SMS, or one of the saved `recovery` codes. */
export type ElTwoFactorMethod = 'code' | 'recovery';

export interface ElTwoFactorAttempt {
  method: ElTwoFactorMethod;
  code: string;
  /** Skip this step on this device next time. */
  trustDevice: boolean;
}

/**
 * What your verify call returns. A `message` alone shows under the code; with
 * `locked`, it shows above the form and the form stays disabled.
 */
export type ElTwoFactorResult =
  | { ok: true }
  | { ok: false; message: string; locked?: boolean };

let nextId = 0;

/**
 * The second step of a sign-in: a one-time code from an authenticator app or
 * SMS, with a recovery code as the way out. Pass `verify` to check it, and
 * `resendCode` when codes come by SMS or email. It is a block: change the copy
 * and the layout in your own copy.
 */
@Component({
  selector: 'el-two-factor-block',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ElAlert,
    ElButton,
    ElCheckbox,
    ElField,
    ElInput,
    ElOtpInput,
  ],
  templateUrl: './two-factor.html',
  styleUrl: './two-factor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-two-factor-block-host' },
})
export class ElTwoFactorBlock {
  protected readonly headingId = `el-two-factor-block-${nextId++}`;

  readonly heading = input('Two-step verification');
  readonly message = input('Enter the 6-digit code from your authenticator app.');
  /** Number of digits in a code. */
  readonly codeLength = input(6, { transform: numberAttribute });
  /** Days "Trust this device" lasts. 0 hides the checkbox. */
  readonly trustDays = input(30, { transform: numberAttribute });
  readonly signInLink = input('/sign-in');
  /** Checks the code. Replace the default, which only waits and succeeds. */
  readonly verify = input<(attempt: ElTwoFactorAttempt) => Promise<ElTwoFactorResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Sends a new code by SMS or email. Leave it null for authenticator apps, which need none. */
  readonly resendCode = input<(() => Promise<void>) | null>(null);
  /** Seconds before another code can be asked for. */
  readonly resendDelay = input(30, { transform: numberAttribute });
  /** Emits after `verify` succeeds; navigate from here. */
  readonly verified = output<ElTwoFactorAttempt>();

  readonly method = signal<ElTwoFactorMethod>('code');
  /** Set when the service says no more attempts are allowed. */
  protected readonly locked = signal('');
  /** Seconds until Send a new code works again. */
  protected readonly wait = signal(0);
  protected readonly resending = signal(false);
  protected readonly resent = signal(false);

  protected readonly verification = form(
    signal({ code: '', recovery: '', trust: false }),
    (path) => {
      hidden(path.code, () => this.method() !== 'code');
      hidden(path.recovery, () => this.method() !== 'recovery');
      required(path.code, {
        message: () => `Enter the ${this.codeLength()}-digit code.`,
      });
      minLength(path.code, () => this.codeLength(), {
        message: () => `Enter all ${this.codeLength()} digits.`,
      });
      required(path.recovery, { message: 'Enter one of your recovery codes.' });
      disabled(path, () => this.verification().submitting() || !!this.locked());
    },
    {
      submission: {
        action: async (verification) => {
          const method = this.method();
          const attempt: ElTwoFactorAttempt = {
            method,
            code:
              method === 'code'
                ? verification.code().value()
                : verification.recovery().value().trim(),
            trustDevice: this.trustDays() > 0 && verification.trust().value(),
          };
          const result = await this.verify()(attempt);
          if (result.ok) {
            this.verified.emit(attempt);
            return undefined;
          }
          if (result.locked) {
            this.locked.set(result.message);
            return undefined;
          }
          return {
            fieldTree: method === 'code' ? verification.code : verification.recovery,
            kind: 'server',
            message: result.message,
          };
        },
      },
    },
  );

  protected readonly switchLabel = computed(() =>
    this.method() === 'code' ? 'Use a recovery code' : 'Use the code from your app',
  );

  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly switched = signal(false);
  private readonly recoveryField = viewChild('recoveryField', { read: ElementRef });
  private readonly codeField = viewChild('codeField', { read: ElementRef });

  constructor() {
    this.destroyRef.onDestroy(() => clearInterval(this.timer));
    // After switching between code and recovery code, put focus in the field that appeared.
    afterRenderEffect(() => {
      const host = this.method() === 'code' ? this.codeField() : this.recoveryField();
      if (this.switched() && host) {
        (host.nativeElement as HTMLElement).querySelector('input')?.focus();
        this.switched.set(false);
      }
    });
  }

  /** The last digit is in: check the code without waiting for the button. */
  protected onCompleted(): void {
    if (!this.verification().submitting()) {
      void submit(this.verification);
    }
  }

  protected switchMethod(): void {
    this.method.update((method) => (method === 'code' ? 'recovery' : 'code'));
    this.switched.set(true);
  }

  protected async resend(): Promise<void> {
    const send = this.resendCode();
    if (!send || this.wait() > 0) {
      return;
    }
    this.resending.set(true);
    this.resent.set(false);
    try {
      await send();
      this.resent.set(true);
      this.startWait();
    } finally {
      this.resending.set(false);
    }
  }

  private startWait(): void {
    clearInterval(this.timer);
    this.wait.set(this.resendDelay());
    this.timer = setInterval(() => {
      this.wait.update((seconds) => Math.max(0, seconds - 1));
      if (this.wait() === 0) {
        clearInterval(this.timer);
      }
    }, 1000);
  }
}
