import {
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
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElFieldset } from '@ng-elemental/ui/field/fieldset';
import { EL_FIELD_MESSAGES } from '@ng-elemental/ui/field/field.token';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElRadio, ElRadioGroup } from '@ng-elemental/ui/radio/radio-group';
import { controlError } from './control-error';
import { registerAccount } from './signup-api';

/** The sign-up form with reactive forms. Its source is shown on the Forms guide. */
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
  styleUrl: './signup.scss',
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
