import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CodeBlock } from './code-block';

/** A code block with room above and below, for commands and short code in running text. */
@Component({
  selector: 'app-docs-snippet',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-code-block [code]="code()" />`,
  styles: `
    app-code-block {
      display: block;
      margin-block: var(--el-space-3);
    }
  `,
})
export class DocsSnippet {
  readonly code = input.required<string>();
}
