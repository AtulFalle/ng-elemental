import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  elSourceSite,
  ElSourceIcon,
  type ElSource,
} from '../citation/citation';
import {
  ElCollapsible,
  ElCollapsibleContent,
  ElCollapsibleTrigger,
} from '../collapsible/collapsible';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';

/** "Used 1 source", "Used 5 sources". */
export function elSourcesLabel(count: number): string {
  return `Used ${count} ${count === 1 ? 'source' : 'sources'}`;
}

/**
 * The sources an answer used, as a list that folds under one line ("Used 5 sources").
 * Each item has the number its citations show, a link to the source and its site.
 *
 * ```html
 * <el-sources [sources]="sources" />
 * ```
 */
@Component({
  selector: 'el-sources',
  imports: [
    ElCollapsible,
    ElCollapsibleContent,
    ElCollapsibleTrigger,
    ElIcon,
    NgTemplateOutlet,
  ],
  templateUrl: './sources.html',
  styleUrl: './sources.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sources',
    '[class.el-sources--open]': 'open()',
  },
})
export class ElSources {
  /** The sources, in the order their citations number them. */
  readonly sources = input<readonly ElSource[]>([]);
  /** Open or closed, two-way with `[(open)]`. */
  readonly open = model(false);
  /** Title of the toggle. Empty uses `elSourcesLabel(count)`: "Used 5 sources". */
  readonly label = input('');
  /** Accessible name of the list. */
  readonly listLabel = input('Sources');

  protected readonly iconTemplate = contentChild(ElSourceIcon, {
    read: TemplateRef,
  });
  protected readonly chevronIcon = elIconChevronDown;
  protected readonly title = computed(
    () => this.label() || elSourcesLabel(this.sources().length),
  );
  protected readonly items = computed(() =>
    this.sources().map((source, i) => ({
      source,
      index: i + 1,
      site: elSourceSite(source),
    })),
  );
}
