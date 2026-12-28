import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';

/** "What you get" on the landing page: six facts, each with a term and one or two sentences. */
@Component({
  selector: 'app-landing-facts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElReveal, ElRevealGroup],
  template: `
    <dl class="landing-facts" elRevealGroup>
      @for (fact of facts; track fact.term) {
        <div elReveal>
          <dt class="landing-facts__term">{{ fact.term }}</dt>
          <dd class="landing-facts__detail">{{ fact.detail }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    .landing-facts {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
      gap: 2rem 3rem;
      margin: 2rem 0 0;
    }

    .landing-facts__term {
      font-weight: 600;
    }

    .landing-facts__detail {
      margin: 0.25rem 0 0;
      color: var(--docs-muted);
    }
  `,
})
export class LandingFacts {
  protected readonly facts = [
    {
      term: 'No package at runtime',
      detail:
        'The library is not in your dependencies. An update never changes your app; you add a newer version when you want it.',
    },
    {
      term: 'Built with current Angular',
      detail:
        'Standalone components, signal inputs and models, OnPush. Works in zoneless apps.',
    },
    {
      term: 'Keyboard and screen readers',
      detail:
        'Component pages list roles and keys, and the tests press them. Motion stops for people who ask for less.',
    },
    {
      term: 'Themed with CSS variables',
      detail:
        'Change a colour once, or only inside one panel. Light and dark are in the same variable.',
    },
    {
      term: 'Plain SCSS',
      detail:
        'No utility classes and no build plugin. Each component has one stylesheet you can read.',
    },
    {
      term: 'Works with coding agents',
      detail:
        'The MCP server lets an editor agent search the components, read their source and get the command that adds them.',
    },
  ];
}
