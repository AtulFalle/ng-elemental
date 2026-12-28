import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElMarkdown } from './markdown';

/** A support reply with every block the renderer reads. */
export const MARKDOWN_REPLY = `### Refund for order #4821

The charge of **$48.00** was made twice on 12 March. I have refunded the second one; it reaches your card in *3 to 5 working days*.

What happens next:

1. The bank shows a pending credit today.
2. The credit settles:
   - Visa and Mastercard: 3 days
   - American Express: up to 5 days
3. You get an email from \`billing@northwind.example\` when it lands.

| Charge | Date | Amount | Status |
| :--- | :--- | ---: | :---: |
| Order #4821 | 12 Mar | $48.00 | Kept |
| Duplicate | 12 Mar | $48.00 | ~~Charged~~ Refunded |

> If the credit is not there by 19 March, reply to this message and I will ask the bank for a trace.

- [x] Duplicate charge refunded
- [ ] Credit visible on your statement

To check the status yourself, run:

\`\`\`sh
npx billing refund status --order 4821
\`\`\`

---

The full policy is at [Refunds and returns](https://example.com/help/refunds "Help centre").`;

/** Streams `text` into an `el-markdown` in 5-character chunks, the way a model reply arrives. */
@Component({
  selector: 'el-markdown-stream-demo',
  imports: [ElButton, ElMarkdown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 1rem; max-width: 40rem">
      <div style="display: flex; gap: 0.5rem">
        <el-button size="sm" (click)="start()" [disabled]="streaming()"
          >Stream the reply</el-button
        >
        <el-button size="sm" variant="ghost" (click)="reset()">Reset</el-button>
      </div>
      <el-markdown [source]="source()" [streaming]="streaming()" />
    </div>
  `,
})
export class MarkdownStreamDemo {
  readonly text = input(MARKDOWN_REPLY);
  /** Milliseconds between chunks. */
  readonly interval = input(20);

  protected readonly source = signal('');
  protected readonly streaming = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  start(): void {
    this.reset();
    this.streaming.set(true);
    let end = 0;
    this.timer = setInterval(() => {
      end += 5;
      const text = this.text();
      this.source.set(text.slice(0, end));
      if (end >= text.length) {
        clearInterval(this.timer);
        this.streaming.set(false);
      }
    }, this.interval());
  }

  reset(): void {
    clearInterval(this.timer);
    this.source.set('');
    this.streaming.set(false);
  }
}
