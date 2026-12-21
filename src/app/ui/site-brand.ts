import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOCS_VERSION } from '../docs/nav';
import { SiteMark } from './site-mark';

/** Mark, name and version, linked to the home page. The start of every header. */
@Component({
  selector: 'app-site-brand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SiteMark],
  template: `
    <a routerLink="/" class="site-brand">
      <app-site-mark />
      <span class="site-brand__name">NgElemental</span>
    </a>
    <span class="site-brand__version">{{ version }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      gap: var(--el-space-2);
    }

    .site-brand {
      display: inline-flex;
      align-items: center;
      gap: var(--el-space-2);
      border-radius: 0.25rem;
      color: var(--docs-fg);
      font-size: 1rem;
      text-decoration: none;
    }

    .site-brand:focus-visible {
      outline: var(--el-border-width-thick) solid var(--docs-accent);
      outline-offset: var(--el-space-1);
    }

    .site-brand__name {
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .site-brand__version {
      color: var(--docs-muted);
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
    }

    @media (max-width: 47.99rem) {
      .site-brand__version {
        display: none;
      }
    }

    /* The docs header has a menu button and three more next to it. On the narrowest
    phones the mark stands alone; the name stays for screen readers. */
    @media (max-width: 22rem) {
      .site-brand__name {
        position: absolute;
        width: 0.0625rem;
        height: 0.0625rem;
        overflow: hidden;
        clip-path: inset(50%);
      }
    }
  `,
})
export class SiteBrand {
  protected readonly version = DOCS_VERSION;
}
