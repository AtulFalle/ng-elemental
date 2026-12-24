import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  ElCodeBlock,
  type ElCodeHighlighter,
} from '@ng-elemental/ui/code-block/code-block';
import { highlight } from './highlight';

/** The site's own colours for the library's `el-code-block`; `plain` pieces keep the text colour. */
const docsHighlighter: ElCodeHighlighter = (code, language) =>
  highlight(code, language).map((token) =>
    token.kind === 'plain' ? { text: token.text } : token,
  );

/**
 * `el-code-block` with the site's highlighter and colours (docs/website-design.md 6.5): no
 * header bar, no language label. The colours are the `--docs-code-*` roles in styles.scss.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElCodeBlock],
  template: `<el-code-block
    class="docs-code-block"
    [code]="code()"
    [language]="language()"
    [highlighter]="highlighter"
  />`,
  styleUrl: './code-block.scss',
})
export class CodeBlock {
  readonly code = input.required<string>();
  /** A hint for the colours. `text` turns them off; the rest is read from the code. */
  readonly language = input('');

  protected readonly highlighter = docsHighlighter;
}
