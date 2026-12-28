import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBorderBeam } from '@ng-elemental/ui/border-beam/border-beam';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCountUp } from '@ng-elemental/ui/count-up/count-up';
import { ElDock, ElDockItem } from '@ng-elemental/ui/dock/dock';
import { ElLoader } from '@ng-elemental/ui/loader/loader';
import { ElMarquee, ElMarqueeItem } from '@ng-elemental/ui/marquee/marquee';
import { ElSplitText } from '@ng-elemental/ui/split-text/split-text';

/** "Motion that respects your users": six motion components, each in its own tile. */
@Component({
  selector: 'app-landing-motion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBorderBeam,
    ElButton,
    ElCountUp,
    ElDock,
    ElDockItem,
    ElLoader,
    ElMarquee,
    ElMarqueeItem,
    ElSplitText,
  ],
  templateUrl: './landing-motion.html',
  styleUrl: './landing-motion.scss',
})
export class LandingMotion {
  protected readonly apps = [
    { label: 'Inbox', icon: 'inbox' },
    { label: 'Calendar', icon: 'calendar' },
    { label: 'Files', icon: 'folder' },
    { label: 'Invoices', icon: 'receipt' },
    { label: 'Settings', icon: 'settings' },
  ];
  protected readonly openApp = signal('Invoices');

  protected readonly customers = [
    'Northfield Dental',
    'Lumen Physio',
    'Oak Street Bakery',
    'Kestrel Cycles',
    'Atlas Print',
  ];

  protected readonly euro: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };
  protected readonly total = signal(42_920);
}
