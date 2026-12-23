import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';
import { SiteBrand } from '../ui/site-brand';
import { SiteFooter } from '../ui/site-footer';

/**
 * Header, one column of prose and the footer, for pages that are not docs.
 * Styles are not encapsulated so they reach the projected prose; every rule is
 * under `.site-page`.
 */
@Component({
  selector: 'app-site-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [DocsSearch, DocsThemeToggle, SiteBrand, SiteFooter],
  template: `
    <div class="site-page">
      <header class="site-page__nav">
        <app-site-brand />
        <div class="site-page__actions">
          <app-docs-search />
          <app-docs-theme-toggle />
        </div>
      </header>
      <main class="site-page__main"><ng-content /></main>
      <app-site-footer />
    </div>
  `,
  styleUrl: './site-page.scss',
})
export class SitePage {}
