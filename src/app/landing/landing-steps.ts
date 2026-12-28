import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';
import { DocsSnippet } from '../docs/ui/docs-snippet';

/** "How it works" on the landing page: three numbered steps, each with its command. */
@Component({
  selector: 'app-landing-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElReveal, ElRevealGroup, DocsSnippet],
  template: `
    <ol class="landing-steps" elRevealGroup>
      @for (step of steps; track step.title) {
        <li class="landing-steps__item" elReveal>
          <h3 class="landing-steps__title">{{ step.title }}</h3>
          <p class="landing-steps__text">{{ step.text }}</p>
          <app-docs-snippet [code]="step.code" />
        </li>
      }
    </ol>
  `,
  styleUrl: './landing-steps.scss',
})
export class LandingSteps {
  protected readonly steps = [
    {
      title: 'Set up once',
      text: 'Adds the colour, spacing and motion variables to your styles.',
      code: 'npx @ng-elemental/cli init',
    },
    {
      title: 'Add what you need',
      text: 'Copies the files, and the components they build on.',
      code: 'npx @ng-elemental/cli add card table',
    },
    {
      title: 'Edit them like your own',
      text: 'They are ordinary Angular files. Running update shows a diff before it touches a file you changed.',
      code: 'src/app/ui/card/card.scss',
    },
  ];
}
