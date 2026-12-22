import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ScrollFocus } from './scroll-focus';
import type { TokenDefinition } from '../theme-tokens';

@Component({
  selector: 'app-tokens-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFocus],
  template: `
    <div class="docs-props-table" appScrollFocus="Tokens">
      <table>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          @for (token of tokens(); track token.name) {
            <tr>
              <td><code>{{ token.name }}</code></td>
              <td>{{ token.description }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .docs-props-table {
      overflow-x: auto;
      margin-block: var(--el-space-3);
      border: var(--el-border-width) solid var(--docs-border);
      border-radius: var(--el-radius-sm);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
      line-height: 1.25rem;
    }

    th,
    td {
      padding: var(--el-space-2) var(--el-space-3);
      text-align: start;
      border-bottom: var(--el-border-width) solid var(--docs-border);
      vertical-align: top;
    }

    tr:last-child td {
      border-bottom: none;
    }

    th {
      font-weight: 600;
      background: var(--docs-surface-muted);
      color: var(--docs-fg);
    }

    td code {
      font-family: var(--el-font-mono);
      font-size: 0.8125rem;
      background: var(--docs-code-inline-bg);
      padding: 0.125rem 0.375rem;
      border-radius: 0.25rem;
      white-space: nowrap;
    }
  `,
})
export class TokensTable {
  readonly tokens = input.required<TokenDefinition[]>();
}
