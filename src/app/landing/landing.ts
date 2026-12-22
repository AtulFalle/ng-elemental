import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBackground } from '@ng-elemental/ui/background/background';
import { ElMagnet } from '@ng-elemental/ui/magnet/magnet';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSplitText } from '@ng-elemental/ui/split-text/split-text';
import { COMPONENT_GROUPS, COMPONENT_PAGES, DOCS_VERSION } from '../docs/nav';
import { DocsMotionChoice } from '../docs/ui/docs-motion-choice';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsSnippet } from '../docs/ui/docs-snippet';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';
import { LandingExamples } from './landing-examples';
import { LandingMotion } from './landing-motion';
import { LandingTerminal } from './landing-terminal';
import { LandingWall } from './landing-wall';
import { SiteBrand } from '../ui/site-brand';
import { SiteMark } from '../ui/site-mark';

/** `--el-color-primary`, `-on-primary` and `-primary-hover` for the examples. */
const COLOURS: Record<string, readonly [string, string, string]> = {
  Blue: [
    'light-dark(#1d4ed8, #93c5fd)',
    'light-dark(#ffffff, #172554)',
    'light-dark(#1e40af, #bfdbfe)',
  ],
  Green: [
    'light-dark(#047857, #6ee7b7)',
    'light-dark(#ffffff, #022c22)',
    'light-dark(#065f46, #a7f3d0)',
  ],
  Orange: [
    'light-dark(#c2410c, #fdba74)',
    'light-dark(#ffffff, #431407)',
    'light-dark(#9a3412, #fed7aa)',
  ],
};

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SiteBrand,
    SiteMark,
    RouterLink,
    ElBackground,
    ElMagnet,
    ElReveal,
    ElRevealGroup,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSplitText,
    DocsMotionChoice,
    DocsSearch,
    DocsSnippet,
    DocsThemeToggle,
    LandingExamples,
    LandingMotion,
    LandingTerminal,
    LandingWall,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {
  protected readonly version = DOCS_VERSION;
  protected readonly total = COMPONENT_PAGES.length;

  protected readonly colours = ['Neutral', ...Object.keys(COLOURS)];
  protected readonly colour = signal('Neutral');
  protected readonly palette = computed(() => COLOURS[this.colour()] ?? []);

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
      text: 'They are ordinary Angular files. Nothing overwrites your changes.',
      code: 'src/app/ui/card/card.scss',
    },
  ];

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
        'The MCP server lets an editor agent search the components, read their source and add them.',
    },
  ];

  protected readonly groups = COMPONENT_GROUPS.map((title) => ({
    title,
    items: COMPONENT_PAGES.filter((page) => page.group === title).sort((a, b) =>
      a.label.localeCompare(b.label),
    ),
  }));
}
