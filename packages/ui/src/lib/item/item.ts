import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
} from '@angular/core';
import { EL_ITEM_GROUP } from './item.token';

export { EL_ITEM_GROUP } from './item.token';
export { ElItemGroup } from './item-group';

export type ElItemVariant = 'plain' | 'outline' | 'muted';
export type ElItemSize = 'sm' | 'md';
/** `icon` sits in a tinted square, `image` is a cropped thumbnail, `plain` adds nothing (an avatar). */
export type ElItemMediaKind = 'icon' | 'image' | 'plain';

/** Media at the start of the row: an icon, an avatar or an image. */
@Directive({
  selector: '[elItemMedia]',
  host: {
    class: 'el-item-media',
    '[class.el-item-media--icon]': 'kind() === "icon"',
    '[class.el-item-media--image]': 'kind() === "image"',
  },
})
export class ElItemMedia {
  readonly elItemMedia = input<ElItemMediaKind | ''>('');
  protected kind(): ElItemMediaKind {
    return this.elItemMedia() || 'icon';
  }
}

/**
 * The row's title. Put it on an `<a>` (with `href` or `routerLink`) or a `<button>` and the
 * whole row clicks it, while buttons in `elItemActions` stay separate.
 */
@Directive({
  selector: '[elItemTitle]',
  host: { class: 'el-item-title' },
})
export class ElItemTitle {}

/** One or two lines under the title. */
@Directive({
  selector: '[elItemDescription]',
  host: { class: 'el-item-description' },
})
export class ElItemDescription {}

/** Buttons, switches or a chevron at the end of the row. */
@Directive({
  selector: '[elItemActions]',
  host: { class: 'el-item-actions' },
})
export class ElItemActions {}

/**
 * One row with media, a title, a description and actions: the building block of settings
 * lists, pickers and search results.
 */
@Component({
  selector: 'el-item',
  templateUrl: './item.html',
  styleUrl: './item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-item',
    '[attr.role]': 'inGroup ? "listitem" : null',
    '[class.el-item--outline]': 'variant() === "outline"',
    '[class.el-item--muted]': 'variant() === "muted"',
    '[class.el-item--sm]': 'size() === "sm"',
  },
})
export class ElItem {
  protected readonly inGroup = inject(EL_ITEM_GROUP, { optional: true }) !== null;

  /** `plain` has no frame, `outline` a border, `muted` a tinted surface. */
  readonly variant = input<ElItemVariant>('plain');
  /** `sm` for dense lists such as pickers, `md` for settings and results. */
  readonly size = input<ElItemSize>('md');
}
