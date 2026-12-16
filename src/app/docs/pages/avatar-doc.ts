import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface TicketReply {
  readonly name: string;
  readonly initials: string;
}

@Component({
  selector: 'app-avatar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './avatar-doc.html',
  styleUrl: './page.scss',
})
export class AvatarDocPage {
  protected readonly installTab = signal('cli');

  protected readonly ticketReplies: readonly TicketReply[] = [
    { name: 'Tomás Ortega', initials: 'TO' },
    { name: 'Lena Fischer', initials: 'LF' },
  ];

  protected readonly heroCode = `<el-avatar src="/avatars/priya.jpg" alt="Priya Raman" />
<el-avatar initials="TO" alt="Tomás Ortega" />
<el-avatar alt="Unassigned" />`;

  protected readonly addCode = `npx @ng-elemental/cli add avatar`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/avatar/avatar.ts
ui/avatar/avatar.html
ui/avatar/avatar.scss`;

  protected readonly importSnippet = `import { ElAvatar } from './ui/avatar/avatar';`;

  protected readonly usageSnippet = `<el-avatar initials="TO" alt="Tomás Ortega" />`;

  protected readonly fallbackCode = `<!-- Photo fails, initials show -->
<el-avatar src="/avatars/missing-photo.jpg" initials="TO" alt="Tomás Ortega" />
<!-- Photo fails, no initials, the user icon shows -->
<el-avatar src="/avatars/missing-photo.jpg" alt="Lena Fischer" />`;

  protected readonly sizesCode = `<el-avatar size="sm" initials="LF" alt="Lena Fischer" />
<el-avatar size="md" initials="LF" alt="Lena Fischer" />
<el-avatar size="lg" initials="LF" alt="Lena Fischer" />
<el-avatar size="sm" alt="Unassigned" />
<el-avatar size="md" alt="Unassigned" />
<el-avatar size="lg" alt="Unassigned" />`;

  protected readonly iconCode = `<el-avatar icon="robot" alt="Release bot" />
<el-avatar icon="users" alt="Billing team" />
<el-avatar icon="headset" alt="Support queue" />`;

  protected readonly decorativeCode = `@for (reply of ticketReplies; track reply.name) {
  <div class="ticket-reply">
    <el-avatar size="sm" [initials]="reply.initials" alt="" />
    <span>{{ reply.name }} replied to ticket #4821</span>
  </div>
}`;

  protected readonly scopedTokensCode = `.ticket-assignees el-avatar {
  --el-color-primary-container: var(--el-color-surface-container-high);
  --el-color-primary: var(--el-color-on-surface);
  --el-color-outline: var(--el-color-outline-variant);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'src',
      type: 'string',
      default: "''",
      description:
        'Image URL, trimmed. Shown until it fails to load, then initials or the icon take over.',
    },
    {
      name: 'alt',
      type: 'string',
      default: "''",
      description:
        'Accessible name. The image alt, or aria-label on initials and icon marks. Empty hides the avatar from screen readers.',
    },
    {
      name: 'initials',
      type: 'string',
      default: "''",
      description:
        'Text shown when there is no usable image. Rendered as given in upper case; not shortened.',
    },
    {
      name: 'icon',
      type: 'string',
      default: "''",
      description:
        "Font Awesome name without the fa- prefix. Shown when there is no image and no initials. Falls back to 'user'.",
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Diameter: 2rem, 2.5rem or 3rem. Also sets the icon size.',
    },
  ];
}
