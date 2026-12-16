import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';

/**
 * Multi-line code with an icon-only copy button (docs/website-design.md 6.5): no header
 * bar, no language label. The button shows on hover and keyboard focus, and always on
 * touch screens.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  template: `
    <div class="docs-code-block">
      <pre><code>{{ code() }}</code></pre>
      <el-button
        class="docs-code-block__copy"
        variant="icon"
        size="sm"
        [iconStart]="copied() ? 'check' : 'copy'"
        [ariaLabel]="copied() ? 'Copied' : 'Copy'"
        (click)="copy()"
      />
      <span class="docs-code-block__status" aria-live="polite">{{
        copied() ? 'Copied' : ''
      }}</span>
    </div>
  `,
  styles: `
    .docs-code-block {
      position: relative;
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface-container);
    }

    .docs-code-block__copy {
      position: absolute;
      top: var(--el-space-2);
      right: var(--el-space-2);
      opacity: 0;
    }

    .docs-code-block:hover .docs-code-block__copy,
    .docs-code-block__copy:focus-within {
      opacity: 1;
    }

    @media (hover: none) {
      .docs-code-block__copy {
        opacity: 1;
      }
    }

    .docs-code-block__status {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    pre {
      margin: 0;
      padding: var(--el-space-4) calc(var(--el-space-8) + var(--el-space-4))
        var(--el-space-4) var(--el-space-4);
      overflow-x: auto;
    }

    code {
      font-family: var(--el-font-mono);
      font-size: 0.8125rem;
      line-height: 1.375rem;
      color: var(--el-color-on-surface);
      white-space: pre;
    }
  `,
})
export class CodeBlock {
  readonly code = input.required<string>();
  /** Kept for callers; the language is not shown (the code shows what it is). */
  readonly language = input('typescript');

  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.code());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}
