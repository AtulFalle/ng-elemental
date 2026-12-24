import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
} from '@angular/forms/signals';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElField } from '../../field/field';
import { ElInput } from '../../input/input';
import { ElSelect, ElSelectItem } from '../../select/select';
import { ElSkeleton } from '../../skeleton/skeleton';
import { ElSlideToggle } from '../../slide-toggle/slide-toggle';

/** Everything the settings page edits. */
export interface ElAccountSettings {
  name: string;
  email: string;
  /** One of the `timeZones` values, such as `Europe/Lisbon`. */
  timeZone: string;
  /** Email when an invoice is issued or a payment fails. */
  billingEmails: boolean;
  /** Email for a sign-in from a new device or a password change. */
  securityEmails: boolean;
  /** Email about new features, about once a month. */
  productEmails: boolean;
}

/** An option of the time zone select. */
export interface ElSettingsOption {
  value: string;
  label: string;
}

/** What your `save` call returns: `ok`, or a message shown above the form. */
export type ElSettingsResult = { ok: true } | { ok: false; message: string };

const SETTINGS: ElAccountSettings = {
  name: 'Priya Raman',
  email: 'priya@northfield.co',
  timeZone: 'Asia/Kolkata',
  billingEmails: true,
  securityEmails: true,
  productEmails: false,
};

const TIME_ZONES: readonly ElSettingsOption[] = [
  { value: 'America/Los_Angeles', label: 'Los Angeles (UTC−8)' },
  { value: 'America/New_York', label: 'New York (UTC−5)' },
  { value: 'Europe/London', label: 'London (UTC+0)' },
  { value: 'Europe/Lisbon', label: 'Lisbon (UTC+0)' },
  { value: 'Europe/Berlin', label: 'Berlin (UTC+1)' },
  { value: 'Asia/Kolkata', label: 'Kolkata (UTC+5:30)' },
  { value: 'Asia/Singapore', label: 'Singapore (UTC+8)' },
  { value: 'Australia/Sydney', label: 'Sydney (UTC+11)' },
];

let nextId = 0;

/**
 * The account settings page: profile, time zone and email notifications, saved
 * together, and a way to delete the account. Shows placeholders while the
 * settings load and a message with Try again when they fail. It is a block:
 * change the copy and the layout in your own copy.
 */
@Component({
  selector: 'el-settings-block',
  imports: [
    FormField,
    FormRoot,
    ElAlert,
    ElButton,
    ElField,
    ElInput,
    ElSelect,
    ElSelectItem,
    ElSkeleton,
    ElSlideToggle,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-settings-block-host' },
})
export class ElSettingsBlock {
  protected readonly id = `el-settings-block-${nextId++}`;

  readonly heading = input('Settings');
  /** The saved settings. The form starts from them, and again whenever they change. */
  readonly settings = input<ElAccountSettings>(SETTINGS);
  readonly timeZones = input<readonly ElSettingsOption[]>(TIME_ZONES);
  /** Placeholders instead of the form while the settings load. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Why the settings didn't load. Shows a message and Try again instead of the form. */
  readonly error = input('');
  /** Saves the form. Replace the default, which only waits and succeeds. */
  readonly save = input<(settings: ElAccountSettings) => Promise<ElSettingsResult>>(
    () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 600)),
  );
  /** Emits the settings after `save` succeeds. */
  readonly saved = output<ElAccountSettings>();
  /** Emits when Try again is pressed after `error`; load the settings again. */
  readonly retry = output<void>();
  /** Emits when Delete account is pressed; confirm and delete from here. */
  readonly deleteAccount = output<void>();

  protected readonly failure = signal('');
  /** Set after a save; the "Changes saved" line shows until the next edit. */
  protected readonly justSaved = signal(false);

  private readonly model = linkedSignal(() => ({ ...this.settings() }));

  protected readonly account = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter your name.' });
      maxLength(path.name, 80, { message: 'Use 80 characters or fewer.' });
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'Enter an email like name@company.com.' });
      disabled(path, () => this.account().submitting());
    },
    {
      submission: {
        action: async (account) => {
          this.failure.set('');
          this.justSaved.set(false);
          const value = account().value();
          const result = await this.save()(value);
          if (!result.ok) {
            this.failure.set(result.message);
            return undefined;
          }
          account().reset(value);
          this.justSaved.set(true);
          this.saved.emit(value);
          return undefined;
        },
      },
    },
  );

  /** Back to the saved settings. */
  protected discard(): void {
    this.account().reset({ ...this.settings() });
    this.failure.set('');
    this.justSaved.set(false);
  }
}
