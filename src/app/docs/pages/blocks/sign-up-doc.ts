import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElSignUpBlock,
  type ElSignUpDetails,
  type ElSignUpResult,
} from '@ng-elemental/ui/block/sign-up/sign-up';
import template from '@ng-elemental/ui/block/sign-up/sign-up.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** The preview treats this address as already registered. */
const TAKEN = 'priya@northfield.co';

@Component({
  selector: 'app-sign-up-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElSignUpBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './sign-up-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class SignUpBlockDocPage {
  protected readonly template = template;
  protected readonly taken = TAKEN;
  protected readonly signedUp = signal('');

  protected readonly demoSignUp = (details: ElSignUpDetails): Promise<ElSignUpResult> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            details.email.toLowerCase() === TAKEN
              ? { ok: false, field: 'email', message: 'An account with this email exists. Sign in instead.' }
              : { ok: true },
          ),
        700,
      ),
    );

  protected readonly addCode = 'npx @ng-elemental/cli add block/sign-up';

  protected readonly filesCode = `src/app/ui/block/sign-up/sign-up.ts
src/app/ui/block/sign-up/sign-up.html
src/app/ui/block/sign-up/sign-up.scss
+ alert, button, checkbox, field, input, password-input and icon, if missing`;

  protected readonly pageCode = `// sign-up-page.ts
@Component({
  imports: [ElSignUpBlock],
  template: \`<el-sign-up-block [signUp]="signUp" (signedUp)="router.navigateByUrl('/welcome')" />\`,
})
export class SignUpPage {
  private readonly accounts = inject(AccountService);
  protected readonly router = inject(Router);

  protected readonly signUp = async (details: ElSignUpDetails): Promise<ElSignUpResult> => {
    const response = await this.accounts.create(details);
    if (response.status === 409) {
      return { ok: false, field: 'email', message: 'An account with this email exists. Sign in instead.' };
    }
    return response.ok ? { ok: true } : { ok: false, message: 'Something went wrong. Try again in a minute.' };
  };
}`;

  protected readonly scoreCode = `// sign-up.ts in your copy: swap the rough score for your own rules
protected readonly strength = computed(() => {
  const password = this.details.password().value();
  return password ? myScore(password) : null; // 0 to 4
});`;

  protected readonly props: PropDefinition[] = [
    { name: 'signUp', type: '(details) => Promise<ElSignUpResult>', default: 'waits, then succeeds', description: "Your sign-up call. Return { ok: false, message, field: 'email' } to put the message under that field, or without field to show it above the form." },
    { name: 'minPasswordLength', type: 'number', default: '10', description: 'Shortest password accepted. The description under the field follows it.' },
    { name: 'heading', type: 'string', default: "'Create your account'", description: 'The page title, an h1.' },
    { name: 'message', type: 'string', default: "'It takes a minute…'", description: 'The line under the heading.' },
    { name: 'signInLink', type: 'string', default: "'/sign-in'", description: 'Router path of Sign in.' },
    { name: 'termsLink', type: 'string', default: "'/terms'", description: 'Router path of the terms.' },
    { name: 'privacyLink', type: 'string', default: "'/privacy'", description: 'Router path of the privacy policy.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'signedUp', type: 'string', default: '', description: 'The email, after signUp returns ok.' },
  ];
}
