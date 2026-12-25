import { inject, Injectable, PendingTasks } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Same as the `<title>` in `index.html`. */
const DEFAULT_TITLE = 'NgElemental — Copy-paste Angular components';

/** Titles the docs pages from their sidebar labels; every other page has the default title. */
@Injectable({ providedIn: 'root' })
export class DocsTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly pendingTasks = inject(PendingTasks);
  private path = '';

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const path = snapshot.url.split(/[?#]/)[0];
    this.path = path;
    if (!/^\/docs(\/|$)/.test(path)) {
      this.title.setTitle(DEFAULT_TITLE);
      return;
    }
    // Loaded here to keep the page list out of the initial bundle. Prerendering waits for the task.
    this.pendingTasks.run(async () => {
      const { docPageName } = await import('./nav');
      if (path !== this.path) return;
      const name = docPageName(path);
      this.title.setTitle(name ? `${name} · NgElemental` : DEFAULT_TITLE);
    });
  }
}
