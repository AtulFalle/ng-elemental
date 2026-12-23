import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBackground } from '@ng-elemental/ui/background/background';
import { ElMagnet } from '@ng-elemental/ui/magnet/magnet';
import { ElReveal } from '@ng-elemental/ui/reveal/reveal';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSplitText } from '@ng-elemental/ui/split-text/split-text';
import { COMPONENT_PAGES } from '../docs/nav';
import { DocsMotionChoice } from '../docs/ui/docs-motion-choice';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';
import { LandingExamples } from './landing-examples';
import { LandingFacts } from './landing-facts';
import { LandingIndex } from './landing-index';
import { LandingMotion } from './landing-motion';
import { LandingSteps } from './landing-steps';
import { LandingTerminal } from './landing-terminal';
import { LandingWall } from './landing-wall';
import { SiteBrand } from '../ui/site-brand';
import { SiteFooter } from '../ui/site-footer';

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
    SiteFooter,
    RouterLink,
    ElBackground,
    ElMagnet,
    ElReveal,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSplitText,
    DocsMotionChoice,
    DocsSearch,
    DocsThemeToggle,
    LandingExamples,
    LandingFacts,
    LandingIndex,
    LandingMotion,
    LandingSteps,
    LandingTerminal,
    LandingWall,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {
  protected readonly total = COMPONENT_PAGES.length;

  protected readonly colours = ['Neutral', ...Object.keys(COLOURS)];
  protected readonly colour = signal('Neutral');
  protected readonly palette = computed(() => COLOURS[this.colour()] ?? []);
}
