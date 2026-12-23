import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { recipeTimers } from './recipe-timers';

export const recipeCopyTemplate = `<span class="docs-recipe-copy" [class.docs-recipe-copy--done]="copied()">
  <el-button variant="secondary" [ariaLabel]="label()" (click)="copy()">
    <span class="docs-recipe-copy__morph" aria-live="polite">
      <span class="docs-recipe-copy__icon" aria-hidden="true">
        <span class="docs-recipe-copy__face docs-recipe-copy__face--from">
          <el-icon name="copy" size="sm" />
        </span>
        <span class="docs-recipe-copy__face docs-recipe-copy__face--to">
          <el-icon name="check" size="sm" />
        </span>
      </span>
      <span class="docs-recipe-copy__text">
        <span
          class="docs-recipe-copy__face docs-recipe-copy__face--from"
          [attr.aria-hidden]="copied() ? 'true' : null"
        >
          Copy
        </span>
        <span
          class="docs-recipe-copy__face docs-recipe-copy__face--to"
          [attr.aria-hidden]="copied() ? null : 'true'"
        >
          Copied
        </span>
      </span>
    </span>
  </el-button>
</span>`;

/** Copies the add command, and rolls the icon and label up to "Copied" for two seconds. */
@Component({
  selector: 'app-docs-recipe-copy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElIcon],
  template: recipeCopyTemplate,
  styleUrl: './recipe-copy.scss',
})
export class DocsRecipeCopy {
  private readonly later = recipeTimers();
  protected readonly copied = signal(false);
  protected readonly label = computed(() =>
    this.copied() ? 'Copied' : 'Copy',
  );

  protected async copy(): Promise<void> {
    if (this.copied()) {
      return;
    }
    try {
      await navigator.clipboard.writeText('npx @ng-elemental/cli add button');
    } catch {
      // The label still changes if clipboard permission is denied.
    }
    this.copied.set(true);
    this.later(() => this.copied.set(false), 2000);
  }
}
