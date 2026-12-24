import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElTwoFactorBlock,
  type ElTwoFactorAttempt,
  type ElTwoFactorResult,
} from '@ng-elemental/ui/block/two-factor/two-factor';
import template from '@ng-elemental/ui/block/two-factor/two-factor.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** The preview's stand-ins for an auth service. */
const DEMO_CODE = '246810';
const DEMO_RECOVERY = 'demo-1234';

@Component({
  selector: 'app-two-factor-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTwoFactorBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './two-factor-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class TwoFactorBlockDocPage {
  protected readonly template = template;
  protected readonly demoCode = DEMO_CODE;
  protected readonly demoRecovery = DEMO_RECOVERY;
  protected readonly verified = signal<ElTwoFactorAttempt | null>(null);

  protected readonly demoVerify = (attempt: ElTwoFactorAttempt): Promise<ElTwoFactorResult> =>
    new Promise((resolve) =>
      setTimeout(() => {
        const right = attempt.method === 'code' ? DEMO_CODE : DEMO_RECOVERY;
        resolve(
          attempt.code.toLowerCase() === right
            ? { ok: true }
            : {
                ok: false,
                message:
                  attempt.method === 'code'
                    ? "That code didn't work. Check your app for the current one."
                    : "That recovery code didn't work, or it was used already.",
              },
        );
      }, 700),
    );

  protected readonly demoResend = (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, 500));

  protected readonly addCode = 'npx @ng-elemental/cli add block/two-factor';

  protected readonly filesCode = `src/app/ui/block/two-factor/two-factor.ts
src/app/ui/block/two-factor/two-factor.html
src/app/ui/block/two-factor/two-factor.scss
+ alert, button, checkbox, field, input, otp-input and icon, if missing`;

  protected readonly pageCode = `// two-factor-page.ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  ElTwoFactorBlock,
  type ElTwoFactorAttempt,
} from './ui/block/two-factor/two-factor';
import { AuthService } from './auth.service';

@Component({
  imports: [ElTwoFactorBlock],
  template: \`<el-two-factor-block [verify]="verify" (verified)="router.navigateByUrl('/')" />\`,
})
export class TwoFactorPage {
  private readonly auth = inject(AuthService);
  protected readonly router = inject(Router);

  protected readonly verify = async ({ method, code, trustDevice }: ElTwoFactorAttempt) => {
    const response = await this.auth.verifySecondFactor({ method, code, trustDevice });
    if (response.ok) {
      return { ok: true as const };
    }
    if (response.status === 429) {
      return { ok: false as const, locked: true, message: 'Too many wrong codes. Sign in again in 15 minutes.' };
    }
    return { ok: false as const, message: "That code didn't work. Check your app for the current one." };
  };
}`;

  protected readonly smsCode = `<el-two-factor-block
  message="Enter the 6-digit code we sent to the phone ending in 42."
  [verify]="verify"
  [resendCode]="resend"
  [resendDelay]="30"
/>`;

  protected readonly props: PropDefinition[] = [
    { name: 'verify', type: '(attempt) => Promise<ElTwoFactorResult>', default: 'waits, then succeeds', description: 'Checks { method, code, trustDevice }. { ok: false, message } shows under the field; add locked: true to show it above the form and disable the form.' },
    { name: 'resendCode', type: '(() => Promise<void>) | null', default: 'null', description: 'Sends a new code by SMS or email and shows Send a new code. Leave it null for authenticator apps.' },
    { name: 'resendDelay', type: 'number', default: '30', description: 'Seconds before another code can be asked for.' },
    { name: 'codeLength', type: 'number', default: '6', description: 'Digits in a code. The code is sent as soon as the last one is in.' },
    { name: 'trustDays', type: 'number', default: '30', description: 'Days in the Trust this device label. 0 hides the checkbox.' },
    { name: 'heading', type: 'string', default: "'Two-step verification'", description: 'The page title, an h1.' },
    { name: 'message', type: 'string', default: "'Enter the 6-digit code…'", description: 'The line under the heading. Say where the code comes from.' },
    { name: 'signInLink', type: 'string', default: "'/sign-in'", description: 'Router path of Sign in with another account.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'verified', type: 'ElTwoFactorAttempt', default: '', description: 'The attempt that verify accepted. Navigate from here.' },
  ];
}
