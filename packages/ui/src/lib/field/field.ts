import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  EL_FIELD,
  EL_FIELD_MESSAGES,
  elFieldMessage,
  type ElFieldContext,
  type ElFieldControl,
  type ElFieldError,
} from './field.token';

export type ElFieldLayout = 'vertical' | 'horizontal';

let nextFieldId = 0;

/**
 * Label, description, error and required mark around one form control. The control inside
 * gets the ids for `for`, `aria-describedby` and `aria-errormessage` from the field, so the
 * template needs none.
 */
@Component({
  selector: 'el-field',
  templateUrl: './field.html',
  styleUrl: './field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_FIELD, useExisting: forwardRef(() => ElField) }],
  host: {
    class: 'el-field',
    '[class.el-field--horizontal]': 'layout() === "horizontal"',
    '[class.el-field--error]': 'showError()',
  },
})
export class ElField implements ElFieldContext {
  /** Text of the label. */
  readonly label = input('');
  /** A hint under the control, read with it by screen readers. */
  readonly description = input('');
  /** Label above the control, or beside it on wide containers. */
  readonly layout = input<ElFieldLayout>('vertical');
  /** Shows the required mark when the control is not marked required by the form. */
  readonly required = input(false, { transform: booleanAttribute });
  /** An error from outside the form, such as the server. Shows at once, before form errors. */
  readonly error = input('');

  private readonly messages = inject(EL_FIELD_MESSAGES);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly control = signal<ElFieldControl | null>(null);
  private readonly submitted = signal(false);

  private readonly baseId = `el-field-${nextFieldId++}`;
  protected readonly labelElementId = `${this.baseId}-label`;
  protected readonly descriptionId = `${this.baseId}-description`;
  protected readonly errorId = `${this.baseId}-error`;

  readonly controlId = computed(
    () => this.control()?.inputId?.() || `${this.baseId}-control`,
  );

  protected readonly isRequired = computed(
    () => this.required() || (this.control()?.required() ?? false),
  );

  /** The first error of the control, as text. */
  protected readonly formMessage = computed(() => {
    const first = this.control()?.errors()[0];
    return first ? elFieldMessage(first as ElFieldError, this.messages) : '';
  });

  /** The control is invalid and was left, or the form around it was sent. */
  private readonly showFormError = computed(() => {
    const control = this.control();
    return (
      !!control && control.invalid() && (control.touched() || this.submitted())
    );
  });

  readonly showError = computed(() => !!this.error() || this.showFormError());

  protected readonly message = computed(() => {
    if (this.error()) {
      return this.error();
    }
    if (!this.showFormError()) {
      return '';
    }
    // Reactive and template-driven forms do not hand over their errors; say something useful.
    return this.formMessage() || elFieldMessage({ kind: '' }, this.messages);
  });

  readonly labelId = computed(() =>
    this.label() ? this.labelElementId : null,
  );

  readonly describedBy = computed(() =>
    [
      this.description() ? this.descriptionId : '',
      this.message() ? this.errorId : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  readonly errorMessageId = computed(() =>
    this.message() ? this.errorId : null,
  );

  register(control: ElFieldControl): () => void {
    this.control.set(control);
    return () => {
      if (this.control() === control) {
        this.control.set(null);
      }
    };
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const form = this.host.nativeElement.closest('form');
      if (!form) {
        return;
      }
      const onSubmit = () => this.submitted.set(true);
      const onReset = () => this.submitted.set(false);
      form.addEventListener('submit', onSubmit, true);
      form.addEventListener('reset', onReset);
      destroyRef.onDestroy(() => {
        form.removeEventListener('submit', onSubmit, true);
        form.removeEventListener('reset', onReset);
      });
    });
  }

  /** Hides form errors again until the control is touched or the form is sent. */
  resetSubmitted(): void {
    this.submitted.set(false);
  }
}
