import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElSettingsBlock,
  type ElAccountSettings,
  type ElSettingsResult,
} from '@ng-elemental/ui/block/settings/settings';
import template from '@ng-elemental/ui/block/settings/settings.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-settings-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElSettingsBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './settings-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class SettingsBlockDocPage {
  protected readonly template = template;
  protected readonly savedName = signal('');

  /** Refuses addresses at example.com, to show the failure message. */
  protected readonly demoSave = (settings: ElAccountSettings): Promise<ElSettingsResult> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            settings.email.endsWith('@example.com')
              ? { ok: false, message: 'That email is used by another account.' }
              : { ok: true },
          ),
        700,
      ),
    );

  protected readonly addCode = 'npx @ng-elemental/cli add block/settings';

  protected readonly filesCode = `src/app/ui/block/settings/settings.ts
src/app/ui/block/settings/settings.html
src/app/ui/block/settings/settings.scss
+ alert, button, field, input, select, skeleton, slide-toggle and what they use, if missing`;

  protected readonly pageCode = `// settings-page.ts
import { Component, inject, resource } from '@angular/core';
import {
  ElSettingsBlock,
  type ElAccountSettings,
} from './ui/block/settings/settings';
import { AccountService } from './account.service';

@Component({
  imports: [ElSettingsBlock],
  template: \`
    @if (account.value(); as settings) {
      <el-settings-block [settings]="settings" [save]="save" (deleteAccount)="confirmDelete()" />
    } @else {
      <el-settings-block
        [loading]="account.isLoading()"
        [error]="account.error() ? 'Check your connection and try again.' : ''"
        (retry)="account.reload()"
      />
    }\`,
})
export class SettingsPage {
  private readonly service = inject(AccountService);
  protected readonly account = resource({ loader: () => this.service.settings() });

  protected readonly save = async (settings: ElAccountSettings) => {
    const response = await this.service.update(settings);
    return response.ok
      ? { ok: true as const }
      : { ok: false as const, message: await response.text() };
  };

  protected confirmDelete() {
    // Open a confirmation, then delete and sign out.
  }
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'settings', type: 'ElAccountSettings', default: 'example account', description: 'name, email, timeZone and the three email switches. The form starts from them, and again when they change.' },
    { name: 'save', type: '(settings) => Promise<ElSettingsResult>', default: 'waits, then succeeds', description: 'Saves the form. { ok: false, message } shows the message above the form and keeps the edits.' },
    { name: 'timeZones', type: 'ElSettingsOption[]', default: 'eight cities', description: 'value and label of each time zone in the select.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholders instead of the form while the settings load.' },
    { name: 'error', type: 'string', default: "''", description: 'Why the settings didn\u2019t load. Shows the message and Try again instead of the form.' },
    { name: 'heading', type: 'string', default: "'Settings'", description: 'The page title, an h1.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'saved', type: 'ElAccountSettings', default: '', description: 'The settings, after save returns ok.' },
    { name: 'deleteAccount', type: 'void', default: '', description: 'Delete account was pressed. Confirm before you delete anything.' },
    { name: 'retry', type: 'void', default: '', description: 'Try again, after error. Load the settings again.' },
  ];
}
