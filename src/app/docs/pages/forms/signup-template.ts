import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule, type NgForm, type NgModel } from '@angular/forms';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElFieldset } from '@ng-elemental/ui/field/fieldset';
import { EL_FIELD_MESSAGES } from '@ng-elemental/ui/field/field.token';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElRadio, ElRadioGroup } from '@ng-elemental/ui/radio/radio-group';
import { controlError } from './control-error';
import { registerAccount } from './signup-api';

/** The sign-up form with template-driven forms. Its source is shown on the Forms guide. */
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
  styleUrl: './signup.scss',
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
