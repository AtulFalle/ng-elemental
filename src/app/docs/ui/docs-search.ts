import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  ElCommand,
  ElCommandEmpty,
  ElCommandGroup,
  ElCommandItem,
} from '@ng-elemental/ui/command/command';
import { ElDialog } from '@ng-elemental/ui/dialog/dialog';
import { ElEmptyState } from '@ng-elemental/ui/empty-state/empty-state';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { DOC_NAV } from '../nav';

@Component({
  selector: 'app-docs-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElCommand,
    ElCommandEmpty,
    ElCommandGroup,
    ElCommandItem,
    ElDialog,
    ElEmptyState,
    ElIcon,
  ],
  templateUrl: './docs-search.html',
  styleUrl: './docs-search.scss',
  host: {
    class: 'docs-search',
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class DocsSearch {
  private readonly router = inject(Router);

  protected readonly sections = DOC_NAV;

  protected readonly dialogOpen = signal(false);
  protected readonly isMac = DocsSearch.detectMac();
  protected readonly shortcutHint = this.isMac ? '⌘ K' : 'Ctrl K';

  protected openSearch(): void {
    this.dialogOpen.set(true);
  }

  protected closeSearch(): void {
    this.dialogOpen.set(false);
  }

  protected onDialogOpenChange(open: boolean): void {
    this.dialogOpen.set(open);
  }

  protected onSelected(path: string): void {
    if (!this.dialogOpen() || !path) {
      return;
    }
    void this.router.navigateByUrl(path);
    this.closeSearch();
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') {
      return;
    }

    if (this.dialogOpen()) {
      event.preventDefault();
      this.closeSearch();
      return;
    }

    const target = event.target;
    if (target instanceof HTMLElement) {
      const tag = target.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }
    }

    event.preventDefault();
    this.openSearch();
  }

  private static detectMac(): boolean {
    if (typeof navigator === 'undefined') {
      return false;
    }
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ??
      navigator.platform ??
      '';
    return /Mac|iPhone|iPad|iPod/i.test(platform) || /Mac/i.test(navigator.userAgent);
  }
}
