import { Component, DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { inject as injectAnalytics } from '@vercel/analytics';
import { filter } from 'rxjs';

const SITE_ORIGIN = 'https://ng-elemental.co.in';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  template: '<router-outlet />',
})
export class App {
  private readonly document = inject(DOCUMENT);

  constructor() {
    if (typeof window !== 'undefined') {
      injectAnalytics();
    }

    // The same pages also answer on ng-elemental.vercel.app; search engines should list this address.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.setCanonical(event.urlAfterRedirects));
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = SITE_ORIGIN + url.split(/[?#]/)[0];
  }
}
