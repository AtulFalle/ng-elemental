import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideElIcons } from '@ng-elemental/ui/icon/icon';
import { elIcons } from '@ng-elemental/ui/icon/icons';
import { provideElTheme } from '@ng-elemental/ui/theme/theme';
import { provideElMotion } from '@ng-elemental/ui/motion/motion';
import { storedMotionChoice } from './docs/ui/docs-motion-choice';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      appRoutes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'top',
      }),
    ),
    provideElMotion({ reducedMotion: storedMotionChoice() }),
    provideElTheme({ mode: 'light' }),
    provideElIcons(...elIcons),
    provideClientHydration(withEventReplay()),
  ],
};
