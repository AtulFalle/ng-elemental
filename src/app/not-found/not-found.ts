import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ElEmptyState } from '@ng-elemental/ui/empty-state/empty-state';
import { DOCS_VERSION } from '../docs/nav';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ElEmptyState, DocsSearch, DocsThemeToggle],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class NotFoundPage {
  protected readonly version = DOCS_VERSION;

  private readonly segments = toSignal(inject(ActivatedRoute).url, {
    initialValue: [],
  });

  protected readonly path = computed(() => '/' + this.segments().join('/'));
}
