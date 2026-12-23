import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';

export const recipeTraceTemplate = `<span class="docs-recipe-trace">
  <svg
    class="docs-recipe-trace__svg"
    viewBox="0 0 100 40"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      class="docs-recipe-trace__path"
      pathLength="100"
      d="M 99 1 V 39 H 1 V 1 Z"
    />
  </svg>
  <el-button variant="outline">Hover me</el-button>
</span>`;

/** A dash runs once around the outline on hover or keyboard focus. CSS only. */
@Component({
  selector: 'app-docs-recipe-trace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  template: recipeTraceTemplate,
  styleUrl: './recipe-trace.scss',
})
export class DocsRecipeTrace {}
