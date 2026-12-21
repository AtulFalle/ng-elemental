import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  input,
  model,
  TemplateRef,
} from '@angular/core';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { CodeBlock } from './code-block';

export type DocsExampleMode = 'preview' | 'code' | 'standards';

/** A working example with its code. The first one on a page gets a taller frame (page.scss). */
@Component({
  selector: 'app-docs-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, ElTabs, ElTab, ElTabContent, CodeBlock],
  templateUrl: './docs-example.html',
  styleUrl: './docs-example.scss',
})
export class DocsExample {
  readonly code = input('');
  readonly language = input('html');
  readonly mode = model<DocsExampleMode>('preview');
  readonly standards = contentChild<TemplateRef<unknown>>('standards');

  protected setMode(value: string): void {
    if (value === 'preview' || value === 'code' || value === 'standards') {
      this.mode.set(value);
    }
  }
}
