import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ElButton } from '../../button/button';
import { ElIcon } from '../../icon/icon';
import { elIconArrowLeft, elIconChevronRight } from '../../icon/icons';

let nextId = 0;

/** A page the reader may have meant, listed under the message. */
export interface ElNotFoundLink {
  label: string;
  description: string;
  /** Router path, such as `/invoices`. */
  link: string;
}

/**
 * The page an app shows for an address it doesn't know. Route your `**` path to it.
 * It is a block: change the copy, the links and the layout in your own copy.
 */
@Component({
  selector: 'el-not-found-block',
  imports: [ElButton, ElIcon, RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-not-found-block-host' },
})
export class ElNotFoundBlock {
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  protected readonly headingId = `el-not-found-block-${nextId++}`;
  protected readonly backIcon = elIconArrowLeft;
  protected readonly linkIcon = elIconChevronRight;

  readonly heading = input("We can't find that page");
  readonly message = input(
    'The link may be out of date, or the page has moved. Check the address, or pick one of the pages below.',
  );
  /** The address that was asked for, shown under the message. Leave empty to hide it. */
  readonly path = input('');
  /** Where the main button goes. */
  readonly homeLink = input('/');
  readonly homeLabel = input('Go to the dashboard');
  readonly links = input<readonly ElNotFoundLink[]>([
    {
      label: 'Invoices',
      description: 'Send invoices and record payments',
      link: '/invoices',
    },
    {
      label: 'Customers',
      description: 'Contacts, addresses and payment terms',
      link: '/customers',
    },
    {
      label: 'Help centre',
      description: 'Guides and answers from support',
      link: '/help',
    },
  ]);

  /** Goes back in history; with no page to go back to (a link opened in a new tab), goes home. */
  protected back(): void {
    if (typeof history !== 'undefined' && history.length > 1) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl(this.homeLink());
  }
}
