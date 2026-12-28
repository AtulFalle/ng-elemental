import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { CodeBlock } from '../docs/ui/code-block';

interface CliStep {
  readonly id: string;
  readonly text: string;
  readonly command: string;
  readonly output: string;
}

// Output pasted from a run of the CLI built from master (2.0.0) in a new Angular app.
const STEPS: readonly CliStep[] = [
  {
    id: 'init',
    text: 'Copies the theme tokens and the font, and adds them to your global styles.',
    command: 'npx @ng-elemental/cli init',
    output: `Created elemental.json
Components directory: src/app/ui
Added theme to src/app/ui/theme
Added Inter to src/app/ui/font-inter (self-hosted, OFL licence included)
Updated src/styles.scss with theme tokens and the font`,
  },
  {
    id: 'add',
    text: 'Copies a component and the ones it builds on, then prints the import line.',
    command: 'npx @ng-elemental/cli add button',
    output: `Added icon to src/app/ui/icon (needed by button)
Added motion to src/app/ui/motion (needed by button)
Added loader to src/app/ui/loader (needed by button)
Added button to src/app/ui/button

  import { ElButton } from './ui/button/button';`,
  },
  {
    id: 'update',
    text: 'Lists newer versions. Files you changed show a diff before anything is replaced.',
    command: 'npx @ng-elemental/cli update',
    output: `Components in src/app/ui:

  button      2.0.0             up to date
  font-inter  2.0.0             up to date
  icon        2.0.0             up to date
  loader      2.0.0             up to date
  motion      2.0.0             up to date
  theme       2.0.0             up to date

Everything is up to date.`,
  },
  {
    id: 'verify',
    text: 'Checks for missing files, dependencies and tokens. Exits with code 1 in CI when something is missing.',
    command: 'npx @ng-elemental/cli verify',
    output: `Checked 6 components in src/app/ui against 2.0.0.

No problems found.`,
  },
];

/** Mirrors the Cursor entry in packages/mcp/src/lib/clients.ts, as on /docs/mcp. */
const MCP_CONFIG = `{
  "mcpServers": {
    "ng-elemental": {
      "command": "npx",
      "args": ["-y", "@ng-elemental/mcp"]
    }
  }
}`;

/** "Install with the CLI or your coding agent". */
@Component({
  selector: 'app-landing-tooling',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CodeBlock, ElTab, ElTabContent, ElTabs],
  template: `
    <div class="tooling">
      <div class="tooling__part">
        <h3 class="tooling__title">CLI</h3>
        <el-tabs [(value)]="step" ariaLabel="CLI commands">
          @for (item of steps; track item.id) {
            <el-tab [value]="item.id" [label]="item.id">
              <ng-template elTabContent>
                <p class="tooling__text">{{ item.text }}</p>
                <app-code-block [code]="item.command" language="shell" />
                <app-code-block class="tooling__output" [code]="item.output" language="text" />
              </ng-template>
            </el-tab>
          }
        </el-tabs>
        <a class="tooling__link" routerLink="/docs/cli">Every command and flag</a>
      </div>
      <div class="tooling__part">
        <h3 class="tooling__title">MCP server</h3>
        <p class="tooling__text">
          Lets an editor agent search the components, read their source and examples, and get
          the CLI command that adds them. This writes <code>.cursor/mcp.json</code>:
        </p>
        <app-code-block code="npx @ng-elemental/mcp init --client cursor" language="shell" />
        <app-code-block [code]="config" language="json" />
        <a class="tooling__link" routerLink="/docs/mcp">Claude Code, VS Code and other clients</a>
      </div>
    </div>
  `,
  styles: `
    .tooling {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr));
      gap: 2rem;
      margin-top: 2rem;
    }

    .tooling__part {
      display: flex;
      flex-direction: column;
      gap: var(--el-space-3);
      min-width: 0;
    }

    .tooling__title {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      line-height: 1.5rem;
    }

    .tooling__text {
      margin: var(--el-space-3) 0;
      color: var(--docs-muted);
    }

    .tooling__part > .tooling__text {
      margin: 0;
    }

    .tooling__output {
      display: block;
      margin-top: var(--el-space-2);
    }

    .tooling__link {
      align-self: flex-start;
      font-weight: 500;
      color: var(--docs-fg);
      text-underline-offset: 0.25rem;
    }
  `,
})
export class LandingTooling {
  protected readonly steps = STEPS;
  protected readonly step = signal('add');
  protected readonly config = MCP_CONFIG;
}
