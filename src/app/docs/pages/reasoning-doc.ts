import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElMarkdown } from '@ng-elemental/ui/markdown/markdown';
import { ElReasoning } from '@ng-elemental/ui/reasoning/reasoning';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const THOUGHTS = `The customer says **INV-2041** was charged twice on 3 December.

- Both charges are €49.00 with reference 7731
- The second came 4 seconds after a gateway timeout, so it is a retry

Duplicate charges are refunded in full without approval, so I can refund the second one now.`;

const ANSWER = `I refunded the second charge of **€49.00**. It reaches your card in 5 to 10 business days.`;

@Component({
  selector: 'app-reasoning-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElMarkdown,
    ElReasoning,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './reasoning-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ReasoningDocPage {
  protected readonly installTab = signal('cli');
  protected readonly thoughts = THOUGHTS;
  protected readonly answerText = ANSWER;

  protected readonly reasoning = signal(THOUGHTS);
  protected readonly thinking = signal(false);
  protected readonly answer = signal(ANSWER);
  protected readonly seconds = signal(6);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected ask(): void {
    clearInterval(this.timer);
    this.reasoning.set('');
    this.answer.set('');
    this.thinking.set(true);
    const started = Date.now();
    let end = 0;
    this.timer = setInterval(() => {
      end += 5;
      if (end <= THOUGHTS.length) {
        this.reasoning.set(THOUGHTS.slice(0, end));
        return;
      }
      if (this.thinking()) {
        this.seconds.set((Date.now() - started) / 1000);
        this.thinking.set(false);
      }
      const length = end - THOUGHTS.length;
      this.answer.set(ANSWER.slice(0, length));
      if (length >= ANSWER.length) {
        clearInterval(this.timer);
      }
    }, 60);
  }

  protected readonly heroCode = `<el-reasoning [duration]="6">
  <el-markdown [source]="thoughts" />
</el-reasoning>
<el-markdown [source]="answer" />`;

  protected readonly addCode = `npx @ng-elemental/cli add reasoning`;

  protected readonly manualFilesCode = `ui/reasoning/reasoning.ts
ui/reasoning/reasoning.html
ui/reasoning/reasoning.scss
ui/collapsible, ui/icon, ui/shiny-text and ui/motion`;

  protected readonly importSnippet = `import { ElReasoning } from './ui/reasoning/reasoning';`;

  protected readonly usageSnippet = `<el-reasoning [streaming]="thinking()" [duration]="seconds()">
  {{ reasoning() }}
</el-reasoning>`;

  protected readonly streamCode = `<el-reasoning [streaming]="thinking()" [duration]="seconds()">
  <el-markdown [source]="reasoning()" [streaming]="thinking()" />
</el-reasoning>
<el-markdown [source]="answer()" />

// component: set thinking to false when the first answer chunk arrives
onAnswerStart() {
  this.seconds.set((Date.now() - this.started) / 1000);
  this.thinking.set(false);
}`;

  protected readonly translateCode = `<el-reasoning
  [streaming]="thinking()"
  thinkingLabel="Réflexion"
  [doneLabel]="'A réfléchi pendant ' + seconds() + ' s'"
>…</el-reasoning>`;

  protected readonly props: PropDefinition[] = [
    { name: 'streaming', type: 'boolean', default: 'false', description: 'The reasoning is still arriving. Opens the block; turning false folds it once.' },
    { name: 'duration', type: 'number | null', default: 'null', description: 'Seconds spent thinking, for "Thought for 12 s".' },
    { name: 'thinkingLabel', type: 'string', default: "'Thinking'", description: 'Title while streaming.' },
    { name: 'doneLabel', type: 'string', default: "''", description: 'Title once done. Empty uses elReasoningDoneLabel(duration).' },
    { name: 'open', type: 'boolean (model)', default: 'false', description: 'Open or closed, two-way with [(open)].' },
  ];
}
