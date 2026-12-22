import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ScrollFocus } from './scroll-focus';
import type { PropDefinition } from '../nav';

@Component({
  selector: 'app-props-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFocus],
  template: `
    <div class="docs-props-table" appScrollFocus="Props">
      <table>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          @for (prop of props(); track prop.name) {
            <tr>
              <td><code>{{ prop.name }}</code></td>
              <td><code>{{ prop.type }}</code></td>
              <td><code>{{ prop.default }}</code></td>
              <td>{{ prop.description }}</td>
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
      min-width: 36rem;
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
      font-size: 0.75rem;
    }

    td:first-child code {
      font-weight: 600;
    }

    td:not(:last-child) {
      color: var(--docs-muted);
    }

    td:first-child {
      color: var(--docs-fg);
    }
  `,
})
export class PropsTable {
  readonly props = input.required<PropDefinition[]>();
}
