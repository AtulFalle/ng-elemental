import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOC_NAV } from '../docs/nav';

/** "Browse everything": one card per docs sidebar group, with its page count, generated from `DOC_NAV`. */
@Component({
  selector: 'app-landing-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <ul class="landing-index">
      @for (group of groups; track group.title) {
        <li class="landing-index__card">
          <h3 class="landing-index__title">
            <a class="landing-index__link" [routerLink]="group.first">{{ group.title }}</a>
          </h3>
          <p class="landing-index__count">
            {{ group.count }} {{ group.count === 1 ? 'page' : 'pages' }}
          </p>
          <p class="landing-index__sample">{{ group.sample }}</p>
        </li>
      }
    </ul>
  `,
  styleUrl: './landing-index.scss',
})
export class LandingIndex {
  protected readonly groups = DOC_NAV.map(({ title, items }) => {
    const pages = items.filter((item) => item.label !== 'Overview');
    return {
      title,
      first: items[0].path,
      count: pages.length,
      sample: pages
        .slice(0, 4)
        .map((item) => item.label)
        .join(', ') + (pages.length > 4 ? ' …' : ''),
    };
  });
}
