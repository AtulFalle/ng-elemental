import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import {
  elIconChevronRight,
  elIconCopy,
  elIconFile,
  elIconGlobe,
  elIconKey,
  elIconSend,
} from '@ng-elemental/ui/icon/icons';
import {
  ElItem,
  ElItemActions,
  ElItemDescription,
  ElItemGroup,
  ElItemMedia,
  ElItemTitle,
} from '@ng-elemental/ui/item/item';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElTabContent, ElTab, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-item-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElButton,
    ElIcon,
    ElItem,
    ElItemGroup,
    ElItemMedia,
    ElItemTitle,
    ElItemDescription,
    ElItemActions,
    ElSlideToggle,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './item-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  styles: `
    .docs-item-demo {
      display: grid;
      gap: var(--el-space-3);
      width: 100%;
      max-width: 32rem;
    }

    /* The page underlines its own links; a row title is styled by el-item. */
    .docs-page .docs-item-demo a {
      color: inherit;
      text-decoration: none;
    }

    /* el-item draws the focus ring around the whole row. */
    .docs-page .docs-item-demo a:focus-visible {
      outline: none;
    }
  `,
})
export class ItemDocPage {
  protected readonly installTab = signal('cli');
  protected readonly emails = signal(true);
  protected readonly copied = signal('');
  protected readonly picked = signal('');
  protected readonly member = signal('');

  protected readonly icons = {
    send: elIconSend,
    key: elIconKey,
    chevron: elIconChevronRight,
    file: elIconFile,
    globe: elIconGlobe,
    copy: elIconCopy,
  };

  protected readonly heroCode = `<el-item-group>
  <el-item>
    <el-icon elItemMedia [icon]="sendIcon" />
    <label elItemTitle for="email-switch">Email notifications</label>
    <span elItemDescription>Weekly summary and mentions</span>
    <div elItemActions>
      <el-slide-toggle inputId="email-switch" [(checked)]="emails" />
    </div>
  </el-item>
  <el-item>
    <el-icon elItemMedia [icon]="keyIcon" />
    <span elItemTitle>Two-factor sign-in</span>
    <span elItemDescription>Authenticator app added 3 Dec</span>
    <div elItemActions>
      <el-button variant="outline" size="sm">Manage</el-button>
    </div>
  </el-item>
  <el-item>
    <el-avatar elItemMedia="plain" initials="ML" />
    <button elItemTitle type="button" (click)="openMember('maya')">Maya Lindqvist</button>
    <span elItemDescription>maya@example.com · Admin</span>
    <el-icon elItemActions [icon]="chevronIcon" size="sm" aria-hidden="true" />
  </el-item>
</el-item-group>`;

  protected readonly addCode = `npx @ng-elemental/cli add item`;

  protected readonly manualFilesCode = `ui/item/item.ts
ui/item/item.html
ui/item/item.scss
ui/item/item-group.ts
ui/item/item-group.scss
ui/item/item.token.ts`;

  protected readonly importSnippet = `import {
  ElItem,
  ElItemActions,
  ElItemDescription,
  ElItemGroup,
  ElItemMedia,
  ElItemTitle,
} from './ui/item/item';`;

  protected readonly usageSnippet = `<el-item>
  <span elItemTitle>Storage</span>
  <span elItemDescription>18.2 GB of 50 GB used</span>
</el-item>`;

  protected readonly variantsCode = `<el-item>…</el-item>
<el-item variant="outline">…</el-item>
<el-item variant="muted">…</el-item>
<el-item variant="outline" size="sm">…</el-item>`;

  protected readonly linkCode = `<el-item variant="outline">
  <el-icon elItemMedia [icon]="globeIcon" />
  <a elItemTitle href="/domains/example">example.com</a>
  <span elItemDescription>Primary domain · renews 4 Mar</span>
  <div elItemActions>
    <el-button variant="outline" size="sm" ariaLabel="Copy example.com" (click)="copy()">
      <el-icon [icon]="copyIcon" size="sm" /> Copy
    </el-button>
  </div>
</el-item>`;

  protected readonly buttonCode = `<el-item-group [separators]="false">
  <el-item size="sm">
    <el-icon elItemMedia [icon]="fileIcon" />
    <button elItemTitle type="button" (click)="pick('q4-report.pdf')">q4-report.pdf</button>
    <span elItemDescription>2.4 MB · edited yesterday</span>
  </el-item>
  …
</el-item-group>`;

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'variant',
      type: "'plain' | 'outline' | 'muted'",
      default: "'plain'",
      description: 'No frame, a border, or a tinted surface.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: 'sm for dense lists such as pickers: smaller media, text and padding.',
    },
  ];

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'separators',
      type: 'boolean',
      default: 'true',
      description: 'A line between rows. Without it the rows have a small gap.',
    },
  ];

  protected readonly slotProps: PropDefinition[] = [
    {
      name: 'elItemMedia',
      type: "'icon' | 'image' | 'plain' | ''",
      default: "'' (icon)",
      description:
        'At the start of the row. icon puts it in a 40 px tinted square (32 px in sm), image crops it to 48 px (40 px), plain leaves it as it is, for an avatar.',
    },
    {
      name: 'elItemTitle',
      type: 'directive',
      default: '',
      description:
        'The title. On an <a> or a <button> the whole row clicks it; on a <label for> it names a switch in the actions.',
    },
    {
      name: 'elItemDescription',
      type: 'directive',
      default: '',
      description: 'The line under the title, in the muted text colour.',
    },
    {
      name: 'elItemActions',
      type: 'directive',
      default: '',
      description: 'At the end of the row, above a whole-row link, so its buttons stay separate.',
    },
  ];
}
