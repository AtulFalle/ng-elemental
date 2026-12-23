import type { AbstractControl } from '@angular/forms';
import {
  elFieldMessage,
  type ElFieldMessages,
} from '@ng-elemental/ui/field/field.token';

/**
 * The first error of a reactive or template-driven control as text, in the words
 * `el-field` uses for signal forms. A string error, such as one from the server, is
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
