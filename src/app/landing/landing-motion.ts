import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBackground } from '@ng-elemental/ui/background/background';
import { ElBorderBeam } from '@ng-elemental/ui/border-beam/border-beam';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import {
  ElCardStack,
  ElStackCard,
} from '@ng-elemental/ui/card-stack/card-stack';
import { ElClickSpark } from '@ng-elemental/ui/click-spark/click-spark';
import { ElDecryptText } from '@ng-elemental/ui/decrypt-text/decrypt-text';
import { ElDock, ElDockItem } from '@ng-elemental/ui/dock/dock';
import { ElMarquee, ElMarqueeItem } from '@ng-elemental/ui/marquee/marquee';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';
import { ElRotatingText } from '@ng-elemental/ui/rotating-text/rotating-text';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
import { ElTilt } from '@ng-elemental/ui/tilt/tilt';

/** Motion components, each running in its own tile. */
@Component({
  selector: 'app-landing-motion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBackground,
    ElBorderBeam,
    ElButton,
    ElCard,
    ElCardStack,
    ElStackCard,
    ElClickSpark,
    ElDecryptText,
    ElDock,
    ElDockItem,
    ElMarquee,
    ElMarqueeItem,
    ElReveal,
    ElRevealGroup,
    ElRotatingText,
    ElShinyText,
    ElTilt,
  ],
  templateUrl: './landing-motion.html',
  styleUrl: './landing-motion.scss',
})
export class LandingMotion {
  protected readonly apps = [
    { label: 'Inbox', icon: 'inbox' },
    { label: 'Calendar', icon: 'calendar' },
    { label: 'Files', icon: 'folder' },
    { label: 'Invoices', icon: 'file-invoice' },
    { label: 'Settings', icon: 'gear' },
  ];
  protected readonly openApp = signal('Files');

  protected readonly tips = [
    { title: 'Add a due date', text: 'Overdue invoices then sort to the top.' },
    { title: 'Send a reminder', text: 'One click, with the PDF attached.' },
    { title: 'Export for tax', text: 'A CSV with one row per payment.' },
  ];

  protected readonly customers = [
    'Northfield Dental',
    'Lumen Physio',
    'Oak Street Bakery',
    'Kestrel Cycles',
    'Atlas Print',
  ];
}
