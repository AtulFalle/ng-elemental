import { InjectionToken } from '@angular/core';

export type ElCarouselSize = 'sm' | 'md' | 'lg';

export interface ElCarouselContext {
  isSlideActive(slide: object): boolean;
  /** "2 of 5", the accessible name of a slide. */
  slideLabel(slide: object): string;
}

export const EL_CAROUSEL = new InjectionToken<ElCarouselContext>('ElCarousel');
