import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElBorderBeam } from '@ng-elemental/ui/border-beam/border-beam';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElSparkline } from '@ng-elemental/ui/charts/sparkline/sparkline';
import { ElCommand } from '@ng-elemental/ui/command/command';
import { ElCommandGroup } from '@ng-elemental/ui/command/command-group';
import { ElCommandItem } from '@ng-elemental/ui/command/command-item';
import { ElCommandShortcut } from '@ng-elemental/ui/command/command-shortcut';
import { ElInput, ElInputPrefix } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElLoader } from '@ng-elemental/ui/loader/loader';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElStat } from '@ng-elemental/ui/stat/stat';

const euro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

/**
 * The hero's live screens: an invoice form, a revenue figure, a command menu, a team
 * list and a deploy status. Sample data for a fictional bookkeeping app.
 */
@Component({
  selector: 'app-landing-mosaic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElAvatar,
    ElBadge,
    ElBorderBeam,
    ElButton,
    ElCommand,
    ElCommandGroup,
    ElCommandItem,
    ElCommandShortcut,
    ElInput,
    ElInputPrefix,
    ElLabel,
    ElLoader,
    ElSelect,
    ElSelectItem,
    ElShinyText,
    ElSlideToggle,
    ElSparkline,
    ElStat,
  ],
  templateUrl: './landing-mosaic.html',
  styleUrl: './landing-mosaic.scss',
})
export class LandingMosaic {
  protected readonly customers = ['Atlas Print', 'Kestrel Cycles', 'Lumen Physio'];
  protected readonly customer = signal('Atlas Print');
  protected readonly amount = signal('480');
  protected readonly remind = signal(true);
  protected readonly sent = signal('');

  /** Received per week, last 12 weeks (sample data). */
  protected readonly weeks = [
    7.2, 8.1, 7.8, 9.4, 8.9, 10.2, 9.6, 11.1, 10.4, 11.8, 12.6, 12.1,
  ];
  protected readonly received = computed(() =>
    euro.format(this.weeks.reduce((sum, week) => sum + week, 0) * 1000),
  );
  protected readonly thousands = (value: number) => euro.format(value * 1000);

  protected readonly team = [
    { name: 'Priya Raman', initials: 'PR', role: 'Owner', colour: 'info' as const },
    { name: 'Tomás Vega', initials: 'TV', role: 'Editor', colour: 'neutral' as const },
    { name: 'Hana Sato', initials: 'HS', role: 'Invited', colour: 'warning' as const },
  ];

  protected readonly picked = signal('');

  protected readonly steps = [
    { name: 'Build', state: '41 s', colour: 'success' as const },
    { name: 'Tests, 312 passed', state: '1 min 8 s', colour: 'success' as const },
    { name: 'Upload to the CDN', state: 'Running', colour: 'info' as const },
  ];

  protected discard(): void {
    this.customer.set('Atlas Print');
    this.amount.set('480');
    this.remind.set(true);
    this.sent.set('');
  }

  protected send(event: Event): void {
    event.preventDefault();
    const amount = Math.round(Number(this.amount()));
    this.sent.set(
      amount > 0
        ? `Sent ${euro.format(amount)} to ${this.customer()}${this.remind() ? ', reminder on' : ''}.`
        : 'Enter an amount above 0.',
    );
  }
}
