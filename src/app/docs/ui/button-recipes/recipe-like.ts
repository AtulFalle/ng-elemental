import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { recipeTimers } from './recipe-timers';

interface Particle {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly delay: string;
  readonly color: string;
  readonly diamond: boolean;
}

const WARNING = 'var(--el-color-warning)';
const ERROR = 'var(--el-color-error)';
const SUCCESS = 'var(--el-color-success)';

export const recipeLikeTemplate = `<span class="docs-recipe-like" [class.docs-recipe-like--on]="liked()">
  <el-button
    variant="icon"
    [iconStart]="liked() ? 'heart-filled' : 'heart'"
    [ariaLabel]="liked() ? 'Unlike' : 'Like'"
    (click)="toggle()"
  />
  @if (burst() > 0) {
    <span class="docs-recipe-like__particles" aria-hidden="true">
      @for (particle of particles; track burst() + '-' + particle.id) {
        <span
          class="docs-recipe-like__particle"
          [class.docs-recipe-like__particle--diamond]="particle.diamond"
          [style.--docs-recipe-x.px]="particle.x"
          [style.--docs-recipe-y.px]="particle.y"
          [style.--docs-recipe-size.px]="particle.size"
          [style.--docs-recipe-delay]="particle.delay"
          [style.--docs-recipe-color]="particle.color"
        ></span>
      }
    </span>
  }
</span>`;

/** A like button that throws a short burst of particles each time it is pressed. */
@Component({
  selector: 'app-docs-recipe-like',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  template: recipeLikeTemplate,
  styleUrl: './recipe-like.scss',
})
export class DocsRecipeLike {
  private readonly later = recipeTimers();
  protected readonly liked = signal(false);
  protected readonly burst = signal(0);

  protected readonly particles: readonly Particle[] = [
    {
      id: 1,
      x: 8,
      y: -28,
      size: 5,
      delay: '0ms',
      color: WARNING,
      diamond: false,
    },
    {
      id: 2,
      x: 24,
      y: -18,
      size: 4,
      delay: '40ms',
      color: ERROR,
      diamond: true,
    },
    {
      id: 3,
      x: 28,
      y: 6,
      size: 6,
      delay: '80ms',
      color: WARNING,
      diamond: false,
    },
    {
      id: 4,
      x: 16,
      y: 24,
      size: 4,
      delay: '50ms',
      color: SUCCESS,
      diamond: false,
    },
    {
      id: 5,
      x: -10,
      y: 26,
      size: 5,
      delay: '90ms',
      color: WARNING,
      diamond: true,
    },
    {
      id: 6,
      x: -26,
      y: 8,
      size: 4,
      delay: '30ms',
      color: ERROR,
      diamond: false,
    },
    {
      id: 7,
      x: -24,
      y: -16,
      size: 6,
      delay: '70ms',
      color: SUCCESS,
      diamond: false,
    },
    {
      id: 8,
      x: -6,
      y: -30,
      size: 3,
      delay: '20ms',
      color: WARNING,
      diamond: true,
    },
  ];

  protected toggle(): void {
    this.liked.update((value) => !value);
    this.burst.update((id) => id + 1);
    const id = this.burst();
    this.later(() => {
      if (this.burst() === id) {
        this.burst.set(0);
      }
    }, 800);
  }
}
