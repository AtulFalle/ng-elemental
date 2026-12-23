import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SitePage } from './site-page';

/** Describes what the site does today. Update it with any change to analytics, fonts, storage or hosting. */
@Component({
  selector: 'app-privacy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SitePage],
  templateUrl: './privacy.html',
})
export class PrivacyPage {}
