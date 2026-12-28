import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
  numberAttribute,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  ElHoverCard,
  type ElHoverCardPlacement,
} from '../hover-card/hover-card';
import { ElIcon } from '../icon/icon';
import { elIconGlobe } from '../icon/icons';

/** One source an answer draws on. */
export interface ElSource {
  /** Shown as the link text and in the hover card. */
  readonly title: string;
  /** Where the source lives. Without one the citation is a button, not a link. */
  readonly url?: string;
  /** Short origin, such as `help.example.com` or `internal`. */
  readonly site?: string;
  /** A line or two from the source, shown in the hover card. */
  readonly snippet?: string;
  /** Image URL of the site's icon. A globe is shown when there is none. */
  readonly favicon?: string;
}

/** Context of an `elSourceIcon` template: the source and its 1-based number. */
export interface ElSourceIconContext {
  readonly $implicit: ElSource;
  readonly index: number;
}

/**
 * Replaces the favicon or globe in front of a source's site:
 * `<ng-template elSourceIcon let-source>…</ng-template>`.
 */
@Directive({ selector: 'ng-template[elSourceIcon]' })
export class ElSourceIcon {
  static ngTemplateContextGuard(
    _dir: ElSourceIcon,
    ctx: unknown,
  ): ctx is ElSourceIconContext {
    return true;
  }
}

/** Fills `{index}` and `{title}` in a label template. */
export function elCitationLabel(
  template: string,
  index: number,
  title: string,
): string {
  return template
    .replace(/\{index\}/g, String(index))
    .replace(/\{title\}/g, title);
}

/** The site of a source: `site` if given, else the host name of `url`. */
export function elSourceSite(source: ElSource): string {
  if (source.site) {
    return source.site;
  }
  if (!source.url) {
    return '';
  }
  try {
    return new URL(source.url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * A numbered citation inside an answer. It is a link to the source (a button when the
 * source has no URL), named "Source 2: Refund policy", and opens a hover card with the
 * site, title and snippet on hover or keyboard focus. Escape closes the card.
 *
 * ```html
 * Refunds take 5 to 10 days <el-citation [index]="2" [source]="sources[1]" />.
 * ```
 */
@Component({
  selector: 'el-citation',
  imports: [ElHoverCard, ElIcon, NgTemplateOutlet],
  templateUrl: './citation.html',
  styleUrl: './citation.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-citation' },
})
export class ElCitation {
  /** The source this citation points to. */
  readonly source = input.required<ElSource>();
  /** Its number in the answer, starting at 1. */
  readonly index = input.required({ transform: numberAttribute });
  /** Accessible name. `{index}` and `{title}` are filled in. */
  readonly label = input('Source {index}: {title}');
  /** Where the card opens. */
  readonly placement = input<ElHoverCardPlacement>('bottom');
  /** Ms after hover or keyboard focus before the card opens. */
  readonly openDelay = input(300, { transform: numberAttribute });

  protected readonly iconTemplate = contentChild(ElSourceIcon, {
    read: TemplateRef,
  });
  protected readonly globe = elIconGlobe;
  protected readonly name = computed(() =>
    elCitationLabel(this.label(), this.index(), this.source().title),
  );
  protected readonly site = computed(() => elSourceSite(this.source()));
}
