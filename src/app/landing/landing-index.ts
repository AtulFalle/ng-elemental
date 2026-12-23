import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';
import { COMPONENT_GROUPS, COMPONENT_PAGES } from '../docs/nav';

/** Every component page, by sidebar group, generated from `COMPONENT_PAGES`. */
@Component({
  selector: 'app-landing-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ElReveal, ElRevealGroup],
  template: `
    <div class="landing-index" elRevealGroup>
      @for (group of groups; track group.title) {
        <div class="landing-index__group" elReveal>
          <h3 class="landing-index__title">{{ group.title }}</h3>
          <ul class="landing-index__list">
            @for (item of group.items; track item.path) {
              <li>
                <a class="landing-index__link" [routerLink]="item.path">{{
                  item.label
                }}</a>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styleUrl: './landing-index.scss',
})
export class LandingIndex {
  protected readonly groups = COMPONENT_GROUPS.map((title) => ({
    title,
    items: COMPONENT_PAGES.filter((page) => page.group === title).sort((a, b) =>
      a.label.localeCompare(b.label),
    ),
  }));
}
