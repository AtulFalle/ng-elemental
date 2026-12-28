import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BLOCK_PAGES, COMPONENT_PAGES } from '../docs/nav';
import { DocsMotionChoice } from '../docs/ui/docs-motion-choice';
import { DocsSearch } from '../docs/ui/docs-search';
import { DocsSnippet } from '../docs/ui/docs-snippet';
import { DocsThemeToggle } from '../docs/ui/docs-theme-toggle';
import { SiteBrand } from '../ui/site-brand';
import { SiteFooter } from '../ui/site-footer';
import { LandingBlocks } from './landing-blocks';
import { LandingFacts } from './landing-facts';
import { LandingIndex } from './landing-index';
import { LandingMosaic } from './landing-mosaic';
import { LandingMotion } from './landing-motion';
import { LandingParts } from './landing-parts';
import { LandingPlayground } from './landing-playground';
import { LandingScreens } from './landing-screens';
import { LandingTheme } from './landing-theme';
import { LandingTooling } from './landing-tooling';

/** The home page. Follows docs/website-design.md section 6.2. */
@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [LandingTheme],
  imports: [
    SiteBrand,
    SiteFooter,
    RouterLink,
    DocsMotionChoice,
    DocsSearch,
    DocsSnippet,
    DocsThemeToggle,
    LandingBlocks,
    LandingFacts,
    LandingIndex,
    LandingMosaic,
    LandingMotion,
    LandingParts,
    LandingPlayground,
    LandingScreens,
    LandingTooling,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {
  protected readonly componentCount = COMPONENT_PAGES.filter(
    (page) => page.group !== 'Motion',
  ).length;
  protected readonly motionCount = COMPONENT_PAGES.filter(
    (page) => page.group === 'Motion',
  ).length;
  protected readonly blockCount = BLOCK_PAGES.length;
  protected readonly addCode = 'npx @ng-elemental/cli add button';
}
