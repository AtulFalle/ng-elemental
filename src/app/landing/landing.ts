import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { DOC_NAV, DOCS_VERSION } from '../docs/nav';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsSnippet } from '../docs/ui/docs-snippet';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';

interface Fact {
  term: string;
  detail: string;
}

const byLabel = (a: { label: string }, b: { label: string }) =>
  a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElInput,
    ElLabel,
    DocsSearch,
    DocsSnippet,
    DocsThemeToggle,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {
  protected readonly version = DOCS_VERSION;

  protected readonly installCode = `npx @ng-elemental/cli init
npx @ng-elemental/cli add button input label`;

  protected readonly usageCode = `<el-label htmlFor="email">Work email</el-label>
<el-input inputId="email" type="email"
          placeholder="maya@northwind.dev" />
<el-button variant="primary" type="submit">Send invite</el-button>`;

  protected readonly facts: Fact[] = [
    {
      term: 'Source, not a package',
      detail:
        'Files land in your repo, so you can read, debug and change every line. Nothing to upgrade behind your back.',
    },
    {
      term: 'Angular 21+',
      detail:
        'Standalone components, signal inputs and models, OnPush change detection.',
    },
    {
      term: 'Keyboard and screen readers',
      detail:
        'Each component page lists its roles and keys. Storybook play tests cover keyboard and pointer use.',
    },
    {
      term: 'Theming with CSS variables',
      detail:
        'Change --el-color-primary once, or scope tokens to one panel. Light and dark use light-dark(), no extra CSS.',
    },
    {
      term: 'No Tailwind, no runtime dependency',
      detail:
        'Plain SCSS per component. Font Awesome is only needed if you use icons.',
    },
    {
      term: 'MCP server for coding agents',
      detail:
        'Point Cursor, Claude Code or VS Code at /mcp and the agent can search the catalog and run the same add commands.',
    },
  ];

  protected readonly groups = DOC_NAV.filter(
    (section) => section.title === 'Layout' || section.title === 'Components',
  ).map((section) => ({
    title: section.title,
    items: [...section.items].sort(byLabel),
  }));
}
