import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { highlight } from './highlight';

/**
 * Coloured code with a copy button (docs/website-design.md 6.5): no header bar, no language
 * label. The colours are the `--docs-code-*` roles in styles.scss.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  templateUrl: './code-block.html',
  styleUrl: './code-block.scss',
})
export class CodeBlock {
  readonly code = input.required<string>();
  /** A hint for the colours. `text` turns them off; the rest is read from the code. */
  readonly language = input('');

  protected readonly tokens = computed(() =>
    highlight(this.code(), this.language()),
  );
  protected readonly copied = signal(false);
  /**
   * The code is wider or taller than its box, so the keyboard has to reach it. The box is then a
   * named `group`, not a `region`: a page has many code blocks, and landmarks need unique names.
   */
  protected readonly scrolls = signal(false);

  private readonly pre = viewChild.required<ElementRef<HTMLElement>>('pre');

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.tokens();
      const pre = this.pre().nativeElement;
      const observer = new ResizeObserver(() =>
        this.scrolls.set(
          pre.scrollWidth > pre.clientWidth ||
            pre.scrollHeight > pre.clientHeight,
        ),
      );
      observer.observe(pre);
      onCleanup(() => observer.disconnect());
    });
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.code());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}
