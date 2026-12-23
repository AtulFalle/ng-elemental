// The example files beside this one as an app would have them after
// `npx @ng-elemental/cli add`: the same code, importing from ./ui. Change both together.

export const signupApiTs = `export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  plan: string;
  updates: boolean;
}

export type SignupResult =
  { ok: true } | { ok: false; field: 'email'; message: string };

/** The address the stand-in server rejects, so the example can show a server error. */
export const TAKEN_EMAIL = 'taken@example.com';

/**
 * Stands in for your backend: waits a moment like a real request, and rejects one address
 * as already registered. Replace it with an \`HttpClient\` call in your app.
 */
export async function registerAccount(
  request: SignupRequest,
): Promise<SignupResult> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (request.email.trim().toLowerCase() === TAKEN_EMAIL) {
    return {
      ok: false,
      field: 'email',
      message: \`\${TAKEN_EMAIL} already has an account. Sign in instead.\`,
    };
  }
  return { ok: true };
}
`;

export const controlErrorTs = `import type { AbstractControl } from '@angular/forms';
import {
  elFieldMessage,
  type ElFieldMessages,
} from './ui/field/field.token';

/**
 * The first error of a reactive or template-driven control as text, in the words
 * \`el-field\` uses for signal forms. A string error, such as one from the server, is
 * shown as it is.
 */
export function controlError(
  control: AbstractControl | null,
  messages: ElFieldMessages,
): string {
  const [kind, detail] = Object.entries(control?.errors ?? {})[0] ?? [];
  if (!kind) {
    return '';
  }
  if (typeof detail === 'string') {
    return detail;
  }
  return elFieldMessage(
    { kind, ...(typeof detail === 'object' ? detail : {}) },
    messages,
  );
}
`;

export const signupSignalTs = `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { ElButton } from './ui/button/button';
import { ElCheckbox } from './ui/checkbox/checkbox';
import { ElField } from './ui/field/field';
import { ElFieldset } from './ui/field/fieldset';
import { ElInput } from './ui/input/input';
import { ElRadio, ElRadioGroup } from './ui/radio/radio-group';
import { registerAccount, type SignupRequest } from './signup-api';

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
`;

export const signupSignalHtml = `<form [formRoot]="signup">
  <el-field label="Full name">
    <el-input [formField]="signup.name" autocomplete="name" />
  </el-field>
  <el-field label="Work email">
    <el-input [formField]="signup.email" type="email" autocomplete="email" />
  </el-field>
  <el-field label="Password" description="At least 8 characters.">
    <el-input
      [formField]="signup.password"
      type="password"
      autocomplete="new-password"
    />
  </el-field>
  <el-fieldset legend="Plan">
    <el-radio-group [formField]="signup.plan" ariaLabel="Plan">
      <el-radio value="starter">Starter, up to 3 people</el-radio>
      <el-radio value="team">Team, up to 25 people</el-radio>
    </el-radio-group>
  </el-fieldset>
  <el-checkbox [formField]="signup.updates">
    Email me when a release changes a component I use
  </el-checkbox>
  <el-button
    type="submit"
    [loading]="signup().submitting()"
    loadingLabel="Creating account"
  >
    Create account
  </el-button>
  <p role="status">@if (created()) { Account created for {{ created() }}. }</p>
</form>
`;

export const signupReactiveTs = `import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ElButton } from './ui/button/button';
import { ElCheckbox } from './ui/checkbox/checkbox';
import { ElField } from './ui/field/field';
import { ElFieldset } from './ui/field/fieldset';
import { EL_FIELD_MESSAGES } from './ui/field/field.token';
import { ElInput } from './ui/input/input';
import { ElRadio, ElRadioGroup } from './ui/radio/radio-group';
import { controlError } from './control-error';
import { registerAccount } from './signup-api';

@Component({
  selector: 'app-signup-reactive',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    ElButton,
    ElCheckbox,
    ElField,
    ElFieldset,
    ElInput,
    ElRadio,
    ElRadioGroup,
  ],
  templateUrl: './signup-reactive.html',
})
export class SignupReactive {
  private readonly messages = inject(EL_FIELD_MESSAGES);

  protected readonly sending = signal(false);
  protected readonly submitted = signal(false);
  protected readonly created = signal('');

  protected readonly signup = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    plan: new FormControl('team', { nonNullable: true }),
    updates: new FormControl(false, { nonNullable: true }),
  });

  /** The error under a field, once the control was left or the form was sent. */
  protected errorFor(control: AbstractControl): string {
    return control.touched || this.submitted()
      ? controlError(control, this.messages)
      : '';
  }

  protected async send(): Promise<void> {
    this.submitted.set(true);
    this.created.set('');
    if (this.signup.invalid) {
      return;
    }
    const request = this.signup.getRawValue();
    this.sending.set(true);
    this.signup.disable();
    const result = await registerAccount(request);
    this.signup.enable();
    this.sending.set(false);
    if (!result.ok) {
      // Cleared by the next edit, when the validators run again.
      this.signup.controls[result.field].setErrors({ server: result.message });
      return;
    }
    this.created.set(request.email);
  }
}
`;

export const signupReactiveHtml = `<form [formGroup]="signup" (ngSubmit)="send()" novalidate>
  <el-field label="Full name" [error]="errorFor(signup.controls.name)">
    <el-input formControlName="name" autocomplete="name" />
  </el-field>
  <el-field label="Work email" [error]="errorFor(signup.controls.email)">
    <el-input formControlName="email" type="email" autocomplete="email" />
  </el-field>
  <el-field
    label="Password"
    description="At least 8 characters."
    [error]="errorFor(signup.controls.password)"
  >
    <el-input
      formControlName="password"
      type="password"
      autocomplete="new-password"
    />
  </el-field>
  <el-fieldset legend="Plan">
    <el-radio-group formControlName="plan" ariaLabel="Plan">
      <el-radio value="starter">Starter, up to 3 people</el-radio>
      <el-radio value="team">Team, up to 25 people</el-radio>
    </el-radio-group>
  </el-fieldset>
  <el-checkbox formControlName="updates">
    Email me when a release changes a component I use
  </el-checkbox>
  <el-button
    type="submit"
    [loading]="sending()"
    loadingLabel="Creating account"
  >
    Create account
  </el-button>
  <p role="status">@if (created()) { Account created for {{ created() }}. }</p>
</form>
`;

export const signupTemplateTs = `import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule, type NgForm, type NgModel } from '@angular/forms';
import { ElButton } from './ui/button/button';
import { ElCheckbox } from './ui/checkbox/checkbox';
import { ElField } from './ui/field/field';
import { ElFieldset } from './ui/field/fieldset';
import { EL_FIELD_MESSAGES } from './ui/field/field.token';
import { ElInput } from './ui/input/input';
import { ElRadio, ElRadioGroup } from './ui/radio/radio-group';
import { controlError } from './control-error';
import { registerAccount } from './signup-api';

@Component({
  selector: 'app-signup-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    ElButton,
    ElCheckbox,
    ElField,
    ElFieldset,
    ElInput,
    ElRadio,
    ElRadioGroup,
  ],
  templateUrl: './signup-template.html',
})
export class SignupTemplate {
  private readonly messages = inject(EL_FIELD_MESSAGES);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly plan = signal('team');
  protected readonly updates = signal(false);

  protected readonly sending = signal(false);
  protected readonly created = signal('');

  /** The error under a field, once the control was left or the form was sent. */
  protected errorFor(model: NgModel, signupForm: NgForm): string {
    return model.touched || signupForm.submitted
      ? controlError(model.control, this.messages)
      : '';
  }

  protected async send(signupForm: NgForm, emailModel: NgModel): Promise<void> {
    this.created.set('');
    if (signupForm.invalid) {
      return;
    }
    const request = {
      name: this.name(),
      email: this.email(),
      password: this.password(),
      plan: this.plan(),
      updates: this.updates(),
    };
    this.sending.set(true);
    signupForm.form.disable();
    const result = await registerAccount(request);
    signupForm.form.enable();
    this.sending.set(false);
    if (!result.ok) {
      // Cleared by the next edit, when the validators run again.
      emailModel.control.setErrors({ server: result.message });
      return;
    }
    this.created.set(request.email);
  }
}
`;

export const signupTemplateHtml = `<form #signupForm="ngForm" (ngSubmit)="send(signupForm, emailModel)" novalidate>
  <el-field label="Full name" [error]="errorFor(nameModel, signupForm)">
    <el-input
      name="name"
      [(ngModel)]="name"
      #nameModel="ngModel"
      required
      autocomplete="name"
    />
  </el-field>
  <el-field label="Work email" [error]="errorFor(emailModel, signupForm)">
    <el-input
      name="email"
      [(ngModel)]="email"
      #emailModel="ngModel"
      required
      email
      type="email"
      autocomplete="email"
    />
  </el-field>
  <el-field
    label="Password"
    description="At least 8 characters."
    [error]="errorFor(passwordModel, signupForm)"
  >
    <el-input
      name="password"
      [(ngModel)]="password"
      #passwordModel="ngModel"
      required
      minlength="8"
      type="password"
      autocomplete="new-password"
    />
  </el-field>
  <el-fieldset legend="Plan">
    <el-radio-group name="plan" [(ngModel)]="plan" ariaLabel="Plan">
      <el-radio value="starter">Starter, up to 3 people</el-radio>
      <el-radio value="team">Team, up to 25 people</el-radio>
    </el-radio-group>
  </el-fieldset>
  <el-checkbox name="updates" [(ngModel)]="updates">
    Email me when a release changes a component I use
  </el-checkbox>
  <el-button
    type="submit"
    [loading]="sending()"
    loadingLabel="Creating account"
  >
    Create account
  </el-button>
  <p role="status">@if (created()) { Account created for {{ created() }}. }</p>
</form>
`;
