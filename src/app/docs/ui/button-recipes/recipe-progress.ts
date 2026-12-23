import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { recipeTimers } from './recipe-timers';

export const recipeProgressTemplate = `<span
  class="docs-recipe-progress"
  [class.docs-recipe-progress--running]="state() === 'running'"
  [class.docs-recipe-progress--success]="state() === 'success'"
>
  <el-button
    variant="outline"
    [attr.aria-busy]="state() === 'running' ? 'true' : null"
    (click)="run()"
  >
    <span class="docs-recipe-swap" aria-live="polite">
      <span
        class="docs-recipe-swap__layer"
        [class.docs-recipe-swap__layer--in]="state() !== 'success'"
      >
        <span class="docs-recipe-progress__wipe">
          <span class="docs-recipe-progress__wipe-base">
            <el-icon name="send" size="sm" />
            Publish
          </span>
          <span class="docs-recipe-progress__wipe-over" aria-hidden="true">
            <el-icon name="send" size="sm" />
            Publish
          </span>
        </span>
      </span>
      <span
        class="docs-recipe-swap__layer"
        [class.docs-recipe-swap__layer--in]="state() === 'success'"
      >
        <el-icon name="circle-check" size="sm" />
        Published
      </span>
    </span>
  </el-button>
</span>`;

/** Fills the outline button from the left while publishing, then shows "Published". */
@Component({
  selector: 'app-docs-recipe-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElIcon],
  template: recipeProgressTemplate,
  styleUrl: './recipe-progress.scss',
})
export class DocsRecipeProgress {
  private readonly later = recipeTimers();
  protected readonly state = signal<'idle' | 'running' | 'success'>('idle');

  protected run(): void {
    if (this.state() !== 'idle') {
      return;
    }
    this.state.set('running');
    this.later(() => {
      this.state.set('success');
      this.later(() => this.state.set('idle'), 1800);
    }, 1100);
  }
}
