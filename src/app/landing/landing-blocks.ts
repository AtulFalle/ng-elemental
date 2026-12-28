import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBillingBlock } from '@ng-elemental/ui/block/billing/billing';
import { ElDashboardBlock } from '@ng-elemental/ui/block/dashboard/dashboard';
import { ElSettingsBlock } from '@ng-elemental/ui/block/settings/settings';
import { ElSignInBlock } from '@ng-elemental/ui/block/sign-in/sign-in';
import { ElButton } from '@ng-elemental/ui/button/button';
import { BLOCK_PAGES } from '../docs/nav';
import { LandingScaled } from './landing-scaled';

const SHOWN = ['sign-in', 'dashboard', 'settings', 'billing'] as const;

/**
 * "Start from a finished page": four blocks rendered live at a smaller scale. They follow
 * the theme like the rest of the page and are inert inside the frame.
 */
@Component({
  selector: 'app-landing-blocks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBillingBlock,
    ElButton,
    ElDashboardBlock,
    ElSettingsBlock,
    ElSignInBlock,
    LandingScaled,
  ],
  template: `
    <ul class="blocks">
      @for (block of blocks; track block.name) {
        <li class="blocks__item">
          <app-landing-scaled class="blocks__frame" [width]="64" [height]="36">
            @switch (block.name) {
              @case ('sign-in') {
                <el-sign-in-block />
              }
              @case ('dashboard') {
                <el-dashboard-block />
              }
              @case ('settings') {
                <el-settings-block />
              }
              @case ('billing') {
                <el-billing-block />
              }
            }
          </app-landing-scaled>
          <div class="blocks__meta">
            <h3 class="blocks__name">
              <a [routerLink]="block.path">{{ block.label }}</a>
            </h3>
            <el-button
              variant="ghost"
              size="sm"
              [iconStart]="copied() === block.name ? 'check' : 'copy'"
              [ariaLabel]="'Copy the command that adds the ' + block.label.toLowerCase()"
              (click)="copy(block.name)"
              >{{ copied() === block.name ? 'Copied' : 'Copy block' }}</el-button
            >
          </div>
          <p class="blocks__text">{{ block.description }}</p>
        </li>
      }
    </ul>
  `,
  styles: `
    .blocks {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(30rem, 100%), 1fr));
      gap: var(--el-space-6) var(--el-space-4);
      margin: 2rem 0 0;
      padding: 0;
      list-style: none;
    }

    .blocks__item {
      display: flex;
      flex-direction: column;
      gap: var(--el-space-2);
      min-width: 0;
    }

    .blocks__frame {
      border: var(--el-border-width) solid var(--docs-border);
      border-radius: var(--el-radius-md);
    }

    .blocks__meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-2);
      margin-top: var(--el-space-2);
    }

    .blocks__name {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      line-height: 1.5rem;

      a {
        color: var(--docs-fg);
        text-underline-offset: 0.25rem;
      }
    }

    .blocks__text {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.375rem;
      color: var(--docs-muted);
    }
  `,
})
export class LandingBlocks {
  protected readonly blocks = SHOWN.flatMap((name) =>
    BLOCK_PAGES.filter((page) => page.path === `/docs/blocks/${name}`).map((page) => ({
      ...page,
      name,
    })),
  );
  protected readonly copied = signal('');

  protected copy(name: string): void {
    void navigator.clipboard
      ?.writeText(`npx @ng-elemental/cli add block/${name}`)
      .then(() => this.copied.set(name));
  }
}
