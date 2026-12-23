import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocsRecipeCopy } from './button-recipes/recipe-copy';
import { DocsRecipeLike } from './button-recipes/recipe-like';
import { DocsRecipeProgress } from './button-recipes/recipe-progress';
import { DocsRecipeSave } from './button-recipes/recipe-save';
import { DocsRecipeSlide } from './button-recipes/recipe-slide';
import { DocsRecipeTrace } from './button-recipes/recipe-trace';

/**
 * The status-change recipes on the Button page. Each recipe is its own component with its own
 * styles, so no single stylesheet goes over the 4 kB component budget.
 */
@Component({
  selector: 'app-docs-button-recipes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DocsRecipeCopy,
    DocsRecipeLike,
    DocsRecipeProgress,
    DocsRecipeSave,
    DocsRecipeSlide,
    DocsRecipeTrace,
  ],
  templateUrl: './docs-button-recipes.html',
  styleUrl: './docs-button-recipes.scss',
})
export class DocsButtonRecipes {}
