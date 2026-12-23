import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElConfirmService } from '@ng-elemental/ui/confirm/confirm';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-confirm-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './confirm-doc.html',
  styleUrls: ['./page.scss'],
})
export class ConfirmDocPage {
  private readonly confirmService = inject(ElConfirmService);
  protected readonly installTab = signal('cli');

  protected readonly invoiceStatus = signal('');
  protected readonly projectStatus = signal('');
  protected readonly signOutStatus = signal('');
  private signOutTries = 0;

  protected async deleteInvoice(): Promise<void> {
    const ok = await this.confirmService.confirm({
      title: 'Delete invoice INV-2041?',
      message: 'It is removed for everyone and cannot be restored.',
      confirmLabel: 'Delete invoice',
      tone: 'danger',
    });
    this.invoiceStatus.set(ok ? 'Invoice INV-2041 deleted.' : 'Kept.');
  }

  protected async deleteProject(): Promise<void> {
    const ok = await this.confirmService.confirm({
      title: 'Delete project acme-web?',
      message:
        'Its 14 deployments, environment variables and logs are deleted too.',
      confirmLabel: 'Delete project',
      tone: 'danger',
      confirmText: 'acme-web',
    });
    this.projectStatus.set(ok ? 'Project acme-web deleted.' : 'Kept.');
  }

  protected async signOutEverywhere(): Promise<void> {
    const ok = await this.confirmService.confirm({
      title: 'Sign out of all devices?',
      message:
        'You stay signed in here. Other browsers and apps sign out within a minute.',
      confirmLabel: 'Sign out everywhere',
      errorMessage: 'The server did not answer. Try again.',
      // The demo fails the first time, to show the error and the retry.
      action: () =>
        new Promise<void>((resolve, reject) =>
          setTimeout(
            () =>
              this.signOutTries++ % 2 === 0
                ? reject(new Error('timeout'))
                : resolve(),
            1200,
          ),
        ),
    });
    this.signOutStatus.set(
      ok ? 'Signed out on 3 other devices.' : 'Nothing changed.',
    );
  }

  protected readonly heroCode = `private readonly confirm = inject(ElConfirmService);

async deleteInvoice() {
  const ok = await this.confirm.confirm({
    title: 'Delete invoice INV-2041?',
    message: 'It is removed for everyone and cannot be restored.',
    confirmLabel: 'Delete invoice',
    tone: 'danger',
  });
  if (ok) {
    await this.invoices.delete('INV-2041');
  }
}`;

  protected readonly addCode = `npx @ng-elemental/cli add confirm`;

  protected readonly manualFilesCode = `ui/confirm/confirm.ts
ui/confirm/confirm.html
ui/confirm/confirm.scss`;

  protected readonly importSnippet = `import { ElConfirmService } from './ui/confirm/confirm';`;

  protected readonly typeCode = `await this.confirm.confirm({
  title: 'Delete project acme-web?',
  message: 'Its 14 deployments, environment variables and logs are deleted too.',
  confirmLabel: 'Delete project',
  tone: 'danger',
  confirmText: 'acme-web',
});`;

  protected readonly actionCode = `const ok = await this.confirm.confirm({
  title: 'Sign out of all devices?',
  message: 'You stay signed in here. Other browsers and apps sign out within a minute.',
  confirmLabel: 'Sign out everywhere',
  errorMessage: 'The server did not answer. Try again.',
  action: () => firstValueFrom(this.sessions.revokeOthers()),
});
// ok is true only after revokeOthers() finished.`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'title',
      type: 'string',
      default: '',
      description:
        'The question, which names the dialog. Say what and which: "Delete invoice INV-2041?".',
    },
    {
      name: 'message',
      type: 'string',
      default: '',
      description:
        'What happens if the user goes on. Screen readers read it with the title.',
    },
    {
      name: 'confirmLabel',
      type: 'string',
      default: "'Confirm'",
      description: 'Name the action, "Delete invoice", not "OK" or "Yes".',
    },
    {
      name: 'cancelLabel',
      type: 'string',
      default: "'Cancel'",
      description: 'The safe button. It has focus when the dialog opens.',
    },
    {
      name: 'tone',
      type: "'default' | 'danger'",
      default: "'default'",
      description: 'danger makes the confirm button the destructive one.',
    },
    {
      name: 'confirmText',
      type: 'string',
      default: '',
      description:
        'Text to type before the confirm button works, compared exactly. For actions that delete a lot.',
    },
    {
      name: 'confirmTextLabel',
      type: 'string',
      default: "'Type {text} to confirm'",
      description: 'Label of that field. {text} is the text to type.',
    },
    {
      name: 'action',
      type: '() => unknown',
      default: '',
      description:
        'Work to run on confirm. The button shows a spinner and the dialog cannot be closed until it finishes; if it throws, errorMessage shows and the user can retry or cancel.',
    },
    {
      name: 'errorMessage',
      type: 'string',
      default: "'That did not work. Try again.'",
      description: 'Shown, and read out, when action throws.',
    },
  ];
}
