import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { recipeTimers } from './recipe-timers';

export const recipeSaveTemplate = `<el-button
  variant="primary"
  [attr.aria-busy]="state() === 'loading' ? 'true' : null"
  (click)="run()"
>
  <span class="docs-recipe-swap" aria-live="polite">
    <span
      class="docs-recipe-swap__layer"
      [class.docs-recipe-swap__layer--in]="state() === 'idle'"
    >
      <el-icon name="cloud-upload" size="sm" />
      Save
    </span>
    <span
      class="docs-recipe-swap__layer"
      [class.docs-recipe-swap__layer--in]="state() === 'loading'"
    >
      <el-icon class="docs-recipe-save__spin" name="spinner" size="sm" />
      Saving
    </span>
    <span
      class="docs-recipe-swap__layer"
      [class.docs-recipe-swap__layer--in]="state() === 'success'"
    >
      <el-icon name="check" size="sm" />
      Saved
    </span>
  </span>
</el-button>`;

/** Save, then a spinner with "Saving", then "Saved" with a check. */
@Component({
  selector: 'app-docs-recipe-save',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElIcon],
  template: recipeSaveTemplate,
  styleUrl: './recipe-save.scss',
})
export class DocsRecipeSave {
  private readonly later = recipeTimers();
  protected readonly state = signal<'idle' | 'loading' | 'success'>('idle');

  protected run(): void {
    if (this.state() !== 'idle') {
      return;
    }
    this.state.set('loading');
    this.later(() => {
      this.state.set('success');
      this.later(() => this.state.set('idle'), 1800);
    }, 1200);
  }
}
