import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElSignInBlock,
  type ElSignInCredentials,
  type ElSignInResult,
} from '@ng-elemental/ui/block/sign-in/sign-in';
import template from '@ng-elemental/ui/block/sign-in/sign-in.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** The preview's stand-in for an auth service. */
const DEMO_PASSWORD = 'correct horse';

@Component({
  selector: 'app-sign-in-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElSignInBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './sign-in-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class SignInBlockDocPage {
  protected readonly template = template;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly signedIn = signal('');

  protected readonly demoSignIn = (credentials: ElSignInCredentials): Promise<ElSignInResult> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            credentials.password === DEMO_PASSWORD
              ? { ok: true }
              : { ok: false, message: "That email and password don't match an account." },
          ),
        700,
      ),
    );

  protected readonly addCode = 'npx @ng-elemental/cli add block/sign-in';

  protected readonly filesCode = `src/app/ui/block/sign-in/sign-in.ts
src/app/ui/block/sign-in/sign-in.html
src/app/ui/block/sign-in/sign-in.scss
+ alert, button, checkbox, field, input, password-input and icon, if missing`;

  protected readonly pageCode = `// sign-in-page.ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ElSignInBlock, type ElSignInCredentials } from './ui/block/sign-in/sign-in';
import { AuthService } from './auth.service';

@Component({
  imports: [ElSignInBlock],
  template: \`<el-sign-in-block [signIn]="signIn" (signedIn)="router.navigateByUrl('/')" />\`,
})
export class SignInPage {
  private readonly auth = inject(AuthService);
  protected readonly router = inject(Router);

  protected readonly signIn = async ({ email, password, remember }: ElSignInCredentials) => {
    const response = await this.auth.signIn(email, password, remember);
    return response.ok
      ? { ok: true as const }
      : { ok: false as const, message: "That email and password don't match an account." };
  };
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'signIn', type: '(credentials) => Promise<ElSignInResult>', default: 'waits, then succeeds', description: 'Your auth call. Return { ok: true }, or { ok: false, message } to show the message above the form.' },
    { name: 'heading', type: 'string', default: "'Sign in'", description: 'The page title, an h1.' },
    { name: 'message', type: 'string', default: "'Use the email and password…'", description: 'The line under the heading.' },
    { name: 'forgotLink', type: 'string', default: "'/reset-password'", description: 'Router path of Forgot password.' },
    { name: 'signUpLink', type: 'string', default: "'/sign-up'", description: 'Router path of Create an account.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'signedIn', type: 'string', default: '', description: 'The email, after signIn returns ok. Navigate from here.' },
  ];
}
