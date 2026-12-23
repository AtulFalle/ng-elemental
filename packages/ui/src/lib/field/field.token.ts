import { InjectionToken, type Provider, type Signal } from '@angular/core';

/**
 * A validation error as Angular forms hand it to a control: a `kind` such as `required`,
 * an optional `message`, and any details of the rule (`minLength`, `max`, …).
 */
export interface ElFieldError {
  readonly kind: string;
  readonly message?: string;
  readonly [detail: string]: unknown;
}

/** A message for one error kind: fixed text, or built from the error's details. */
export type ElFieldMessage = string | ((error: ElFieldError) => string);

/** Messages by error kind. */
export type ElFieldMessages = Readonly<Record<string, ElFieldMessage>>;

/**
 * What `el-field` reads from the control inside it. `el-input`, `el-textarea` and any
 * control with the same signal forms inputs (`invalid`, `touched`, `errors`, `required`)
 * register themselves.
 */
export interface ElFieldControl {
  readonly invalid: Signal<boolean>;
  readonly touched: Signal<boolean>;
  /** Signal forms errors. Details such as `minLength` reach the message functions too. */
  readonly errors: Signal<
    readonly { readonly kind: string; readonly message?: string }[]
  >;
  readonly required: Signal<boolean>;
  /** An id set on the control by the app. The field's label points at it. */
  readonly inputId?: Signal<string>;
}

/** What a control gets from the `el-field` around it. */
export interface ElFieldContext {
  /** Id for the native control, so the label's `for` matches it. */
  readonly controlId: Signal<string>;
  /** Id of the label, for controls that are not labelable and use `aria-labelledby`. */
  readonly labelId: Signal<string | null>;
  /** Ids of the description and the shown error, for `aria-describedby`. Empty when none. */
  readonly describedBy: Signal<string>;
  /** Id of the shown error, for `aria-errormessage`. Null while no error shows. */
  readonly errorMessageId: Signal<string | null>;
  /** The control is invalid and was touched, or the form was sent, or the app set an error. */
  readonly showError: Signal<boolean>;
  /** Connects a control to the field. Returns the function that disconnects it. */
  register(control: ElFieldControl): () => void;
}

export const EL_FIELD = new InjectionToken<ElFieldContext>('EL_FIELD');

const plural = (count: unknown, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

/** Messages used when neither the error nor the app gives one. */
export const EL_FIELD_DEFAULT_MESSAGES: ElFieldMessages = {
  required: 'Fill in this field.',
  requiredTrue: 'Tick this box to continue.',
  email: 'Enter an email address like name@example.com.',
  min: (error) => `Enter ${error['min']} or more.`,
  max: (error) => `Enter ${error['max']} or less.`,
  minLength: (error) =>
    `Use at least ${plural(error['minLength'], 'character', 'characters')}.`,
  minlength: (error) =>
    `Use at least ${plural(
      (error['requiredLength'] ?? error['minlength']) as number,
      'character',
      'characters',
    )}.`,
  maxLength: (error) =>
    `Use at most ${plural(error['maxLength'], 'character', 'characters')}.`,
  maxlength: (error) =>
    `Use at most ${plural(
      (error['requiredLength'] ?? error['maxlength']) as number,
      'character',
      'characters',
    )}.`,
  pattern: 'Check the format of this value.',
  parse: 'This value could not be read.',
};

/** Text shown for an error kind that has no message anywhere. */
export const EL_FIELD_FALLBACK_MESSAGE = 'Check this value.';

/** App-wide messages by error kind. They replace the defaults for the kinds they name. */
export const EL_FIELD_MESSAGES = new InjectionToken<ElFieldMessages>(
  'EL_FIELD_MESSAGES',
  { factory: () => EL_FIELD_DEFAULT_MESSAGES },
);

/**
 * Changes the messages `el-field` shows, for the whole app or one part of it:
 * `provideElFieldMessages({ required: 'Required' })`. Kinds you leave out keep the default.
 */
export function provideElFieldMessages(messages: ElFieldMessages): Provider {
  return {
    provide: EL_FIELD_MESSAGES,
    useValue: { ...EL_FIELD_DEFAULT_MESSAGES, ...messages },
  };
}

/** The text for `error`: its own message first, then the app's, then a fallback. */
export function elFieldMessage(
  error: ElFieldError,
  messages: ElFieldMessages,
): string {
  if (error.message) {
    return error.message;
  }
  const message = messages[error.kind];
  if (typeof message === 'function') {
    return message(error);
  }
  return message ?? EL_FIELD_FALLBACK_MESSAGE;
}
