import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElResetPasswordBlock,
  type ElNewPassword,
  type ElResetPasswordResult,
} from '@ng-elemental/ui/block/reset-password/reset-password';
import template from '@ng-elemental/ui/block/reset-password/reset-password.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-reset-password-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElResetPasswordBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './reset-password-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class ResetPasswordBlockDocPage {
  protected readonly template = template;
  protected readonly sentTo = signal('');
  protected readonly saved = signal(false);

  protected readonly demoRequest = (): Promise<ElResetPasswordResult> =>
    new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 700));

  protected readonly demoReset = (details: ElNewPassword): Promise<ElResetPasswordResult> =>
    new Promise((resolve) => setTimeout(() => resolve(details.token ? { ok: true } : { ok: false, message: 'This link is not valid.' }), 700));

  protected readonly addCode = 'npx @ng-elemental/cli add block/reset-password';

  protected readonly filesCode = `src/app/ui/block/reset-password/reset-password.ts
src/app/ui/block/reset-password/reset-password.html
src/app/ui/block/reset-password/reset-password.scss
+ alert, button, field, input, password-input and icon, if missing`;

  protected readonly routeCode = `// app.routes.ts: one route serves both halves.
// /reset-password asks for the email; the emailed link opens
// /reset-password?token=…&email=… and asks for the new password.
import { provideRouter, withComponentInputBinding } from '@angular/router';

export const routes = [
  { path: 'reset-password', component: ResetPasswordPage },
];

// app.config.ts
providers: [provideRouter(routes, withComponentInputBinding())]`;

  protected readonly pageCode = `// reset-password-page.ts
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import {
  ElResetPasswordBlock,
  type ElNewPassword,
} from './ui/block/reset-password/reset-password';
import { AuthService } from './auth.service';

@Component({
  imports: [ElResetPasswordBlock],
  template: \`
    <el-reset-password-block
      [token]="token() ?? ''"
      [email]="email() ?? ''"
      [requestReset]="requestReset"
      [resetPassword]="resetPassword"
    />\`,
})
export class ResetPasswordPage {
  private readonly auth = inject(AuthService);
  /** From the query string, with withComponentInputBinding(). */
  readonly token = input<string>();
  readonly email = input<string>();

  protected readonly requestReset = async (email: string) => {
    const response = await this.auth.sendResetLink(email);
    // Succeed for unknown emails too, so the page doesn't reveal who has an account.
    return response.status === 429
      ? { ok: false as const, message: 'Too many requests. Try again in 10 minutes.' }
      : { ok: true as const };
  };

  protected readonly resetPassword = async ({ token, password }: ElNewPassword) => {
    const response = await this.auth.resetPassword(token, password);
    return response.ok
      ? { ok: true as const }
      : { ok: false as const, message: 'This link has expired. Ask for a new one.' };
  };
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'token', type: 'string', default: "''", description: 'The token from the emailed link. Empty shows the email form; set, it shows the new password form.' },
    { name: 'email', type: 'string', default: "''", description: 'The account email when the token is known. It fills a hidden username field, so password managers update the right entry.' },
    { name: 'requestReset', type: '(email) => Promise<ElResetPasswordResult>', default: 'waits, then succeeds', description: 'Sends the link. Return { ok: true } for unknown emails too; { ok: false, message } shows the message above the form.' },
    { name: 'resetPassword', type: '({ token, password }) => Promise<ElResetPasswordResult>', default: 'waits, then succeeds', description: 'Saves the new password. { ok: false, message } shows the message above the form, for example an expired link.' },
    { name: 'minPasswordLength', type: 'number', default: '10', description: 'Shortest new password accepted, also said above the form.' },
    { name: 'linkLifetime', type: 'string', default: "'30 minutes'", description: 'How long the link works, as said on Check your email. Empty leaves the sentence out.' },
    { name: 'signInLink', type: 'string', default: "'/sign-in'", description: 'Router path of Back to sign in and of Sign in after the change.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'linkSent', type: 'string', default: '', description: 'The email, after requestReset returns ok.' },
    { name: 'passwordReset', type: 'void', default: '', description: 'After resetPassword returns ok. Navigate from here, or let the block show its Sign in link.' },
  ];
}
