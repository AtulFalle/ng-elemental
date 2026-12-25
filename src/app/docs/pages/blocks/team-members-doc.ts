import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElTeamMembersBlock,
  type ElTeamInvite,
  type ElTeamInviteResult,
  type ElTeamMember,
} from '@ng-elemental/ui/block/team-members/team-members';
import template from '@ng-elemental/ui/block/team-members/team-members.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-team-members-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTeamMembersBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './team-members-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class TeamMembersBlockDocPage {
  protected readonly template = template;

  protected readonly onlyMe: readonly ElTeamMember[] = [
    { id: 'u1', name: 'Priya Raman', email: 'priya@northfield.co', role: 'owner' },
  ];

  /** Refuses addresses outside northfield.co, to show the failure message. */
  protected readonly demoInvite = (invite: ElTeamInvite): Promise<ElTeamInviteResult> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            invite.email.endsWith('@northfield.co')
              ? { ok: true }
              : { ok: false, message: 'Only northfield.co addresses can join this workspace.' },
          ),
        600,
      ),
    );

  protected readonly lastChange = signal('');

  protected readonly addCode = 'npx @ng-elemental/cli add block/team-members';

  protected readonly filesCode = `src/app/ui/block/team-members/team-members.ts
src/app/ui/block/team-members/team-members.html
src/app/ui/block/team-members/team-members.scss
+ alert, avatar, button, empty-state, field, input, select, skeleton and what they use, if missing`;

  protected readonly pageCode = `// team-page.ts
import { Component, inject, resource } from '@angular/core';
import {
  ElTeamMembersBlock,
  type ElTeamInvite,
  type ElTeamMember,
  type ElTeamRole,
} from './ui/block/team-members/team-members';
import { TeamService } from './team.service';

@Component({
  imports: [ElTeamMembersBlock],
  template: \`
    <el-team-members-block
      [members]="team.value()?.members ?? []"
      [currentUserId]="team.value()?.me ?? ''"
      [seats]="team.value()?.seats ?? 0"
      [loading]="team.isLoading()"
      [error]="team.error() ? 'Check your connection and try again.' : ''"
      (retry)="team.reload()"
      [invite]="invite"
      [changeRole]="changeRole"
      [removeMember]="remove"
    />\`,
})
export class TeamPage {
  private readonly service = inject(TeamService);
  protected readonly team = resource({ loader: () => this.service.team() });

  protected readonly invite = async (invite: ElTeamInvite) => {
    const response = await this.service.invite(invite);
    // Return the stored member, so the row has your id.
    return response.ok
      ? { ok: true as const, member: await response.json() }
      : { ok: false as const, message: await response.text() };
  };

  protected readonly changeRole = async (member: ElTeamMember, role: ElTeamRole) =>
    (await this.service.setRole(member.id, role)).ok
      ? { ok: true as const }
      : { ok: false as const, message: \`\${member.name}'s role didn't change. Try again.\` };

  protected readonly remove = async (member: ElTeamMember) =>
    (await this.service.remove(member.id)).ok
      ? { ok: true as const }
      : { ok: false as const, message: \`\${member.name} wasn't removed. Try again.\` };
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'members', type: 'ElTeamMember[]', default: 'four examples', description: 'id, name, email, role (owner, admin, member) and pending for invitations not accepted yet.' },
    { name: 'currentUserId', type: 'string', default: "'u1'", description: 'The signed-in person. Their row says You and has no controls.' },
    { name: 'seats', type: 'number', default: '10', description: 'Seats on the plan. Shows how many are used and stops the invite form when they run out. 0 means no limit.' },
    { name: 'invite', type: '(invite) => Promise<ElTeamInviteResult>', default: 'waits, then succeeds', description: 'Sends the invitation. Return { ok: true, member } with your stored member, or { ok: false, message }.' },
    { name: 'changeRole', type: '(member, role) => Promise<ElTeamResult>', default: 'waits, then succeeds', description: 'Saves a new role. The row changes at once and goes back if this fails.' },
    { name: 'removeMember', type: '(member) => Promise<ElTeamResult>', default: 'waits, then succeeds', description: 'Removes the person, or withdraws the invitation, after they confirm in the row.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholder rows while the list loads.' },
    { name: 'error', type: 'string', default: "''", description: 'Why the list didn\u2019t load. Shows the message and Try again instead.' },
    { name: 'heading', type: 'string', default: "'Team members'", description: 'The page title, an h1.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'invited', type: 'ElTeamMember', default: '', description: 'The new row, after invite returns ok.' },
    { name: 'roleChanged', type: '{ member, role }', default: '', description: 'After changeRole returns ok.' },
    { name: 'removed', type: 'ElTeamMember', default: '', description: 'After removeMember returns ok.' },
    { name: 'retry', type: 'void', default: '', description: 'Try again, after error. Load the list again.' },
  ];
}
