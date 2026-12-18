import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElUserProfile } from '@ng-elemental/ui/user-profile/user-profile';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElKeyValue } from '@ng-elemental/ui/key-value/key-value';
import { ElKeyValueItem } from '@ng-elemental/ui/key-value/key-value-item';
import { ElSkeleton } from '@ng-elemental/ui/skeleton/skeleton';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';

interface TeamMember {
  name: string;
  initials: string;
  email: string;
  role: string;
  location: string;
}

@Component({
  selector: 'app-user-profile-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElUserProfile,
    ElAvatar,
    ElButton,
    ElCard,
    ElKeyValue,
    ElKeyValueItem,
    ElSkeleton,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
  ],
  templateUrl: './user-profile-doc.html',
  styleUrls: ['./page.scss', './user-profile-doc.scss'],
})
export class UserProfileDocPage {
  protected readonly lastCopied = signal('');

  protected readonly team: TeamMember[] = [
    {
      name: 'Mara Okafor',
      initials: 'MO',
      email: 'mara.okafor@northwind.io',
      role: 'Engineering manager',
      location: 'Leeds',
    },
    {
      name: 'Tomás Ibarra',
      initials: 'TI',
      email: 'tomas.ibarra@northwind.io',
      role: 'Staff engineer',
      location: 'Valencia',
    },
    {
      name: 'Priya Raman',
      initials: 'PR',
      email: 'priya.raman@northwind.io',
      role: 'Product designer',
      location: 'Bengaluru',
    },
  ];

  protected readonly profileCode = `<el-user-profile name="Mara Okafor" subtitle="Engineering manager" email="mara@example.com" />`;
  protected readonly profileInstall = `npx @ng-elemental/cli add user-profile`;
  protected readonly profileImport = `import { ElUserProfile } from './ui/user-profile/user-profile';`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add card
npx @ng-elemental/cli add avatar
npx @ng-elemental/cli add key-value
npx @ng-elemental/cli add button`;

  protected readonly importSnippet = `import { ElAvatar } from './ui/avatar/avatar';
import { ElButton } from './ui/button/button';
import { ElCard } from './ui/card/card';
import { ElKeyValue, ElKeyValueItem } from './ui/key-value/key-value';`;

  protected readonly cardCode = `<article class="profile-card" aria-labelledby="profile-mara">
<el-card>
  <div elCardHeader class="profile-card__header">
    <el-avatar size="lg" initials="MO" alt="" />
    <div>
      <h3 id="profile-mara" class="profile-card__name">Mara Okafor</h3>
      <p class="profile-card__role">Engineering manager · Platform</p>
    </div>
  </div>
  <div elCardContent>
    <el-key-value ariaLabel="Contact details" keyWidth="7rem" size="sm">
      <el-key-value-item label="Email" copyable>mara.okafor@northwind.io</el-key-value-item>
      <el-key-value-item label="Location">Leeds, UK</el-key-value-item>
      <el-key-value-item label="Local time">14:05 (GMT)</el-key-value-item>
      <el-key-value-item label="Employee ID" copyable mono>EMP-20419</el-key-value-item>
      <el-key-value-item label="Reports to">Dana Whitfield</el-key-value-item>
    </el-key-value>
  </div>
  <div elCardFooter>
    <el-button size="sm" variant="secondary">View full profile</el-button>
    <el-button size="sm">Message</el-button>
  </div>
</el-card>
</article>`;

  protected readonly cardScss = `.profile-card {
  width: 100%;
  max-width: 26rem;
}

.profile-card__header {
  display: flex;
  align-items: center;
  gap: var(--el-space-3);
}

.profile-card__name {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.profile-card__role {
  margin: 0;
  color: var(--el-color-on-surface-variant);
  font-size: 0.875rem;
}`;

  protected readonly listCode = `<ul class="member-list" aria-label="Platform team">
  @for (member of team; track member.email) {
    <li class="member-list__row">
      <el-avatar size="sm" [initials]="member.initials" alt="" />
      <div class="member-list__who">
        <span class="member-list__name">{{ member.name }}</span>
        <span class="member-list__email">{{ member.email }}</span>
      </div>
      <el-key-value class="member-list__meta" layout="stacked" size="sm">
        <el-key-value-item label="Role">{{ member.role }}</el-key-value-item>
        <el-key-value-item label="Location">{{ member.location }}</el-key-value-item>
      </el-key-value>
    </li>
  }
</ul>`;

  protected readonly listScss = `.member-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.member-list__row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 18rem);
  align-items: center;
  gap: var(--el-space-3);
  padding-block: var(--el-space-3);
  border-block-end: var(--el-border-width) solid var(--el-color-outline-variant);
}

.member-list__who {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.member-list__email {
  overflow: hidden;
  color: var(--el-color-on-surface-variant);
  font-size: 0.8125rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Below 36rem the meta drops under the name. */
@media (max-width: 36rem) {
  .member-list__row {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .member-list__meta {
    grid-column: 2;
  }
}`;

  protected readonly loadingCode = `<section class="profile-card" aria-busy="true" aria-label="Loading profile">
<el-card>
  <div elCardHeader class="profile-card__header">
    <el-skeleton variant="circular" width="3rem" height="3rem" />
    <div class="profile-card__lines">
      <el-skeleton width="9rem" />
      <el-skeleton width="12rem" />
    </div>
  </div>
  <div elCardContent>
    <el-skeleton [lines]="4" />
  </div>
</el-card>
</section>`;
}
