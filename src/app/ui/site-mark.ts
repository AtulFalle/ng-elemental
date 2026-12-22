import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The mark: a block with one piece taken out. Drawn on a 16 by 16 grid with whole-number edges,
 * so it stays sharp at 16 px. `public/favicon.svg` has the same shapes. Takes the text colour and
 * a size of 1em times 1.25.
 */
@Component({
  selector: 'app-site-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path
        d="M2.5 3h3A1.5 1.5 0 0 1 7 4.5V8a1 1 0 0 0 1 1h3.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 13.5v-9A1.5 1.5 0 0 1 2.5 3Z"
      />
      <rect x="9" y="1" width="6" height="6" rx="1.5" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }

    svg {
      display: block;
      width: 1.25em;
      height: 1.25em;
    }
  `,
})
export class SiteMark {}
