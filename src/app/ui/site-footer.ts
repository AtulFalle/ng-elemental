import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOCS_VERSION } from '../docs/nav';
import { SiteMark } from './site-mark';

/** One line at the end of the landing, contact and privacy pages. */
@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SiteMark],
  template: `
    <footer class="site-footer">
      <span class="site-footer__brand">
        <app-site-mark />
        NgElemental {{ version }}, MIT licence
      </span>
      <nav class="site-footer__links" aria-label="Footer">
        <a
          href="https://github.com/AtulFalle/ng-elemental"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
        <a
          href="https://www.npmjs.com/package/@ng-elemental/cli"
          target="_blank"
          rel="noopener"
          >npm</a
        >
        <a routerLink="/docs">Docs</a>
        <a routerLink="/contact">Contact</a>
        <a routerLink="/privacy">Privacy</a>
      </nav>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 82rem;
      box-sizing: border-box;
      margin: 4rem auto 0;
      padding: 0 2rem 2rem;
      color: var(--docs-muted);
      font-size: 0.8125rem;
    }

    .site-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--el-space-2) var(--el-space-6);
      padding-top: var(--el-space-6);
      border-top: var(--el-border-width) solid var(--docs-border);
    }

    .site-footer__brand {
      display: inline-flex;
      align-items: center;
      gap: var(--el-space-2);
    }

    .site-footer__links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--el-space-1) var(--el-space-5);
    }

    a {
      color: var(--docs-muted);
      text-decoration: none;
    }

    a:hover {
      color: var(--docs-fg);
    }

    a:focus-visible {
      outline: var(--el-border-width-thick) solid var(--docs-accent);
      outline-offset: var(--el-border-width-thick);
      border-radius: 0.25rem;
    }

    @media (width < 40rem) {
      :host {
        padding-inline: 1rem;
      }
    }
  `,
})
export class SiteFooter {
  protected readonly version = DOCS_VERSION;
}
