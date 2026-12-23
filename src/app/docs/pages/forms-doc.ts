import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { SignupReactive } from './forms/signup-reactive';
import { SignupSignal } from './forms/signup-signal';
import { SignupTemplate } from './forms/signup-template';
import { TAKEN_EMAIL } from './forms/signup-api';
import {
  controlErrorTs,
  signupApiTs,
  signupReactiveHtml,
  signupReactiveTs,
  signupSignalHtml,
  signupSignalTs,
  signupTemplateHtml,
  signupTemplateTs,
} from './forms/snippets';

type FormStyle = 'signal' | 'reactive' | 'template';

const STYLES: readonly { value: FormStyle; label: string }[] = [
  { value: 'signal', label: 'Signal' },
  { value: 'reactive', label: 'Reactive' },
  { value: 'template', label: 'Template' },
];

const SOURCES: Record<FormStyle, { html: string; ts: string }> = {
  signal: { html: signupSignalHtml, ts: signupSignalTs },
  reactive: { html: signupReactiveHtml, ts: signupReactiveTs },
  template: { html: signupTemplateHtml, ts: signupTemplateTs },
};

const FILE_NAMES: Record<FormStyle, string> = {
  signal: 'signup-signal',
  reactive: 'signup-reactive',
  template: 'signup-template',
};

@Component({
  selector: 'app-forms-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    DocsExample,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    RouterLink,
    SignupReactive,
    SignupSignal,
    SignupTemplate,
  ],
  templateUrl: './forms-doc.html',
  styleUrls: ['./page.scss', './guide.scss', './forms-doc.scss'],
})
export class FormsDocPage {
  protected readonly styles = STYLES;
  protected readonly style = signal<FormStyle>('signal');
  protected readonly takenEmail = TAKEN_EMAIL;

  protected readonly code = computed(() => {
    const style = this.style();
    const { html, ts } = SOURCES[style];
    const file = FILE_NAMES[style];
    return `<!-- ${file}.html -->\n${html.trimEnd()}\n\n// ${file}.ts\n${ts.trimEnd()}`;
  });

  protected readonly apiCode = signupApiTs.trimEnd();
  protected readonly controlErrorCode = controlErrorTs.trimEnd();

  protected readonly bindCode = `<!-- Signal forms -->
<el-input [formField]="signup.email" type="email" />

<!-- Reactive forms -->
<el-input formControlName="email" type="email" />

<!-- Template-driven -->
<el-input name="email" [(ngModel)]="email" required email type="email" />`;

  protected readonly serverCode = `submission: {
  action: async (signup) => {
    const result = await registerAccount(signup().value());
    if (!result.ok) {
      return { fieldTree: signup.email, kind: 'server', message: result.message };
    }
    return undefined;
  },
}`;

  protected readonly serverReactiveCode = `// Reactive forms
this.signup.controls.email.setErrors({ server: result.message });

// Template-driven, with #emailModel="ngModel" on the input
emailModel.control.setErrors({ server: result.message });`;

  protected readonly sendingCode = `// Signal forms: disabled while submit() runs, in the schema
disabled(path, () => this.signup().submitting());

// Reactive and template-driven forms: around the request
this.signup.disable();
const result = await registerAccount(request);
this.signup.enable();`;

  protected setStyle(value: string): void {
    if (value === 'signal' || value === 'reactive' || value === 'template') {
      this.style.set(value);
    }
  }
}
