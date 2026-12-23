import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { recipeTimers } from './recipe-timers';

export const recipeSlideTemplate = `<span class="docs-recipe-slide" [class.docs-recipe-slide--on]="on()">
  <el-button variant="primary" (click)="play()">
    Continue
    <span class="docs-recipe-slide__arrows" aria-hidden="true">
      <span class="docs-recipe-slide__arrow">
        <el-icon name="arrow-right" size="sm" />
      </span>
      <span class="docs-recipe-slide__arrow">
        <el-icon name="arrow-right" size="sm" />
      </span>
    </span>
  </el-button>
</span>`;

/** Slides the arrow out to the right and a new one in from the left on click. */
@Component({
  selector: 'app-docs-recipe-slide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElIcon],
  template: recipeSlideTemplate,
  styleUrl: './recipe-slide.scss',
})
export class DocsRecipeSlide {
  private readonly later = recipeTimers();
  protected readonly on = signal(false);

  protected play(): void {
    if (this.on()) {
      return;
    }
    this.on.set(true);
    this.later(() => this.on.set(false), 650);
  }
}
