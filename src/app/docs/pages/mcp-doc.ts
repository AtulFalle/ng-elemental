import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { CodeBlock } from '../ui/code-block';
import { DocsSnippet } from '../ui/docs-snippet';
import { ScrollFocus } from '../ui/scroll-focus';

interface McpClientSetup {
  id: string;
  label: string;
  initCode: string;
  file: string;
  config: string;
}

interface McpToolRow {
  name: string;
  description: string;
}

const JSON_ENTRY = `"ng-elemental": {
  "command": "npx",
  "args": ["-y", "@ng-elemental/mcp"]
}`;

/** Mirrors packages/mcp/src/lib/clients.ts. */
const CLIENTS: McpClientSetup[] = [
  {
    id: 'cursor',
    label: 'Cursor',
    initCode: 'npx @ng-elemental/mcp init --client cursor',
    file: '.cursor/mcp.json',
    config: `{
  "mcpServers": {
    ${JSON_ENTRY.split('\n').join('\n    ')}
  }
}`,
  },
  {
    id: 'claude',
    label: 'Claude Code',
    initCode: 'npx @ng-elemental/mcp init --client claude',
    file: '.mcp.json',
    config: `{
  "mcpServers": {
    ${JSON_ENTRY.split('\n').join('\n    ')}
  }
}`,
  },
  {
    id: 'vscode',
    label: 'VS Code',
    initCode: 'npx @ng-elemental/mcp init --client vscode',
    file: '.vscode/mcp.json',
    config: `{
  "servers": {
    ${JSON_ENTRY.split('\n').join('\n    ')}
  }
}`,
  },
  {
    id: 'codex',
    label: 'Codex',
    initCode: 'npx @ng-elemental/mcp init --client codex',
    file: '.codex/config.toml',
    config: `[mcp_servers.ng-elemental]
command = "npx"
args = ["-y", "@ng-elemental/mcp"]`,
  },
];

/** Mirrors the tools registered in packages/mcp/src/lib/server.ts. */
const TOOLS: McpToolRow[] = [
  {
    name: 'get_guidelines',
    description:
      'Coding and styling rules for pages that use El* components. Agents are told to call it first.',
  },
  {
    name: 'search_components',
    description: 'Matches for a name or intent, such as "dropdown" or "modal".',
  },
  {
    name: 'list_components',
    description: 'The whole catalog, optionally filtered by kind.',
  },
  {
    name: 'get_component',
    description:
      'Usage, dependencies, import path and a wire-in checklist for one component.',
  },
  {
    name: 'get_component_source',
    description: 'The TypeScript, HTML and SCSS files the CLI would copy.',
  },
  {
    name: 'get_component_examples',
    description: "The component's Storybook stories.",
  },
  {
    name: 'search_icons',
    description: 'Icons of the set by name or meaning, with the const to import.',
  },
  {
    name: 'install_components',
    description:
      'The CLI commands to add one or more components, including npm packages they need.',
  },
  {
    name: 'init_project',
    description:
      'Creates elemental.json and copies the theme, like init --yes.',
  },
];

@Component({
  selector: 'app-mcp-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, DocsSnippet, ElTab, ElTabContent, ElTabs, ScrollFocus],
  templateUrl: './mcp-doc.html',
  styleUrls: ['./page.scss', './guide.scss'],
})
export class McpDocPage {
  protected readonly clients = CLIENTS;
  protected readonly tools = TOOLS;
  protected readonly clientTab = signal(CLIENTS[0].id);

  protected readonly hostedUrl = 'https://ng-elemental.vercel.app/mcp';

  protected readonly urlInitCode = `npx @ng-elemental/mcp init --client cursor --url ${this.hostedUrl}`;

  protected readonly catalogStatusExample = `[
  {
    "name": "line-chart",
    "title": "Line Chart",
    "published": false,
    …
  }
]`;

  protected readonly catalogStatusOutput = `Catalog 1.4.0 with changes that are not published yet. The published CLI is 1.4.0.
Warning: line-chart is not in the published CLI. \`npx @ng-elemental/cli add line-chart\` fails until the next release; tell the user instead of copying files by hand.`;

  protected readonly samplePrompt =
    'Add a date range filter to the invoices page using NgElemental.';
}
