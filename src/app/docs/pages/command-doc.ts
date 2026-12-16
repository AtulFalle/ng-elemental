import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElCommand,
  ElCommandEmpty,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
} from '@ng-elemental/ui/command/command';
import { ElDialog } from '@ng-elemental/ui/dialog/dialog';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const REPOSITORIES = [
  'billing-service',
  'billing-web',
  'checkout-api',
  'design-tokens',
  'docs-site',
  'inventory-sync',
  'mobile-app',
  'notifications-worker',
  'search-indexer',
  'warehouse-ui',
];

@Component({
  selector: 'app-command-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCommand,
    ElCommandEmpty,
    ElCommandGroup,
    ElCommandItem,
    ElCommandShortcut,
    ElDialog,
    ElIcon,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './command-doc.html',
  styleUrl: './page.scss',
})
export class CommandDocPage {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly installTab = signal('cli');
  protected readonly lastCommand = signal('');
  protected readonly paletteOpen = signal(false);
  protected readonly paletteChoice = signal('');
  protected readonly keywordChoice = signal('');

  protected readonly repoQuery = signal('');
  protected readonly repoLoading = signal(false);
  protected readonly repoResults = signal<readonly string[]>(REPOSITORIES);
  protected readonly repoChoice = signal('');
  private repoTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly repoSummary = computed(() =>
    this.repoChoice() ? `Opened ${this.repoChoice()}` : 'Nothing opened yet',
  );

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.repoTimer));
  }

  protected onRepoQuery(query: string): void {
    this.repoQuery.set(query);
    this.repoLoading.set(true);
    clearTimeout(this.repoTimer);
    // Stands in for an HTTP call: results arrive 400 ms after the last keystroke.
    this.repoTimer = setTimeout(() => {
      const term = query.trim().toLowerCase();
      this.repoResults.set(REPOSITORIES.filter((name) => name.includes(term)));
      this.repoLoading.set(false);
    }, 400);
  }

  protected onPaletteSelected(value: string): void {
    this.paletteChoice.set(value);
    this.paletteOpen.set(false);
  }

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add command`;

  protected readonly manualFilesCode = `ui/command/command.ts
ui/command/command.html
ui/command/command.scss
ui/command/command-item.ts
ui/command/command-item.html
ui/command/command-item.scss
ui/command/command-group.ts
ui/command/command-group.html
ui/command/command-group.scss
ui/command/command-empty.ts
ui/command/command-shortcut.ts
ui/command/command.token.ts
ui/icon/…  (dependency, added by the CLI)`;

  protected readonly importSnippet = `import {
  ElCommand,
  ElCommandEmpty,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
} from './ui/command/command';`;

  protected readonly usageSnippet = `<el-command ariaLabel="Project commands" (selected)="run($event)">
  <el-command-item value="new-issue">New issue</el-command-item>
  <el-command-item value="settings">Settings</el-command-item>
</el-command>`;

  protected readonly heroCode = `<el-command ariaLabel="Project commands" (selected)="run($event)">
  <el-command-group heading="Issues">
    <el-command-item value="new-issue">
      <el-icon name="plus" size="sm" />
      New issue
      <span elCommandShortcut>C</span>
    </el-command-item>
    <el-command-item value="assign-me">
      <el-icon name="user" size="sm" />
      Assign to me
      <span elCommandShortcut>I</span>
    </el-command-item>
  </el-command-group>
  <el-command-group heading="Navigate">
    <el-command-item value="go-inbox">Go to inbox <span elCommandShortcut>G I</span></el-command-item>
    <el-command-item value="go-settings">Go to settings <span elCommandShortcut>G S</span></el-command-item>
  </el-command-group>
  <p elCommandEmpty>No command matches that.</p>
</el-command>`;

  protected readonly paletteCode = `<el-button (click)="open.set(true)">Open palette</el-button>

<el-dialog [(open)]="open" title="Jump to" size="md">
  <div elDialogContent>
    @if (open()) {
      <el-command autofocus ariaLabel="Jump to" (selected)="go($event)">
        …
      </el-command>
    }
  </div>
</el-dialog>`;

  protected readonly shortcutCode = `@Component({
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class AppShell {
  readonly open = signal(false);

  onKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.open.update((value) => !value);
    }
  }
}`;

  protected readonly keywordsCode = `<el-command ariaLabel="Account settings">
  <el-command-item value="billing" [keywords]="['invoice', 'card', 'payment']">
    Billing
  </el-command-item>
  <el-command-item value="security" [keywords]="['password', '2fa', 'sessions']">
    Security
  </el-command-item>
  <el-command-item value="export" disabled>Export data (admins only)</el-command-item>
</el-command>`;

  protected readonly asyncCode = `<el-command
  ariaLabel="Repositories"
  placeholder="Search repositories"
  [filter]="false"
  [loading]="loading()"
  [query]="query()"
  (queryChange)="search($event)"
  (selected)="openRepo($event)"
>
  @for (repo of results(); track repo) {
    <el-command-item [value]="repo">{{ repo }}</el-command-item>
  }
  <p elCommandEmpty>No repository named “{{ query() }}”.</p>
</el-command>`;

  protected readonly scopedTokensCode = `.app-palette {
  --el-color-surface: #fbfaf7;
  --el-color-hover: rgb(15 23 42 / 6%);
  --el-color-primary: #0f766e;
}`;

  protected readonly commandProps: PropDefinition[] = [
    {
      name: 'query',
      type: 'string',
      default: "''",
      description:
        'Search text via [(query)]. Bind it to run your own search when filter is false.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Type a command or search'",
      description: 'Placeholder for the search field.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Commands'",
      description: 'Accessible name for both the search field and the listbox.',
    },
    {
      name: 'filter',
      type: 'boolean',
      default: 'true',
      description:
        'Hide items that do not contain every word of the query. Set false when the host filters.',
    },
    {
      name: 'loop',
      type: 'boolean',
      default: 'true',
      description: 'Arrow keys wrap from the last item to the first.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Shows loadingText, sets aria-busy on the list, and announces it.',
    },
    {
      name: 'loadingText',
      type: 'string',
      default: "'Loading results'",
      description: 'Text shown and announced while loading.',
    },
    {
      name: 'autofocus',
      type: 'boolean',
      default: 'false',
      description:
        'Focus the search field on first render. el-dialog also honours it when opening.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the search field and every item.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: 'auto',
      description: 'Id of the search input, for an external el-label.',
    },
    {
      name: '(selected)',
      type: 'string',
      default: '—',
      description: 'Value of the item chosen with Enter or a click.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Emitted by (selected) on the item and on el-command.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'text content',
      description:
        'Text matched against the query. Set it when the item renders more than its name.',
    },
    {
      name: 'keywords',
      type: 'string[]',
      default: '[]',
      description: 'Extra search terms that are not displayed.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description:
        'Still listed and announced (aria-disabled), but skipped by arrow keys and not selectable.',
    },
    {
      name: '(selected)',
      type: 'string',
      default: '—',
      description: 'Fires for this item only. Useful for per-item handlers.',
    },
  ];

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description:
        'Visible title and accessible name of the group. The group hides when none of its items match.',
    },
  ];

  protected readonly slotProps: PropDefinition[] = [
    {
      name: '[elCommandEmpty]',
      type: 'attribute',
      default: "'No results'",
      description: 'Content shown when nothing matches and loading is false.',
    },
    {
      name: '[elCommandShortcut]',
      type: 'attribute',
      default: '—',
      description:
        'Trailing hint inside an item, such as a keyboard shortcut. Hidden from screen readers.',
    },
  ];
}
