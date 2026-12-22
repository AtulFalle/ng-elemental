import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElToast, type ElToastColor } from '@ng-elemental/ui/toast/toast';
import { ElToastService } from '@ng-elemental/ui/toast/toast.service';
import { ElToaster, type ElToasterPosition } from '@ng-elemental/ui/toast/toaster';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-toast-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElToast,
    ElToaster,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './toast-doc.html',
  styleUrl: './page.scss',
})
export class ToastDocPage {
  private readonly toast = inject(ElToastService);
  private exportToastId: string | null = null;

  constructor() {
    // The toaster on this page goes away on navigation; don't leave toasts queued for the next one.
    inject(DestroyRef).onDestroy(() => this.toast.clear());
  }

  protected readonly installTab = signal('cli');
  protected readonly position = signal<ElToasterPosition>('bottom-end');
  protected readonly exporting = signal(false);

  protected readonly positions: { value: ElToasterPosition; label: string }[] = [
    { value: 'top-start', label: 'Top start' },
    { value: 'top-end', label: 'Top end' },
    { value: 'bottom-start', label: 'Bottom start' },
    { value: 'bottom-end', label: 'Bottom end' },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add toast`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon button`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the enter and leave animation)
ui/toast/toast.ts
ui/toast/toast.html
ui/toast/toast.scss
ui/toast/toaster.ts
ui/toast/toaster.html
ui/toast/toaster.scss
ui/toast/toast.service.ts`;

  protected readonly importSnippet = `import { ElToaster } from './ui/toast/toaster';
import { ElToastService } from './ui/toast/toast.service';`;

  protected readonly usageSnippet = `<!-- app.html, once -->
<el-toaster />
<router-outlet />

// any component
private readonly toast = inject(ElToastService);

this.toast.show('Invoice INV-2041 sent', { color: 'success' });`;

  protected readonly heroCode = `<el-button (click)="send()">Send invoice</el-button>

send(): void {
  this.toast.show('A copy went to billing@northpeak.io.', {
    color: 'success',
    title: 'Invoice INV-2041 sent',
  });
}`;

  protected readonly positionCode = `<el-toaster position="top-end" />`;

  protected readonly colorsCode = `this.toast.show('Payment of €1,240.00 received for INV-2038.', { color: 'success' });
this.toast.show('The card ending 4242 was declined.', { color: 'error', title: 'Charge failed' });
this.toast.show('3 invoices are still drafts.', { color: 'warning' });
this.toast.show('Exports now include the VAT column.', { color: 'info' });
this.toast.show('Link to INV-2041 copied.');`;

  protected readonly stickyCode = `start(): void {
  this.exportId = this.toast.show('Building 214 invoices into a CSV.', {
    title: 'Export started',
    duration: 0,
    dismissible: false,
  });
}

finish(): void {
  this.toast.dismiss(this.exportId);
  this.toast.show('invoices-2026-12.csv is in your downloads.', {
    color: 'success',
    title: 'Export ready',
  });
}`;

  protected readonly staticCode = `<el-toast color="success" title="Invoice INV-2041 sent" [dismissible]="false">
  A copy went to billing@northpeak.io.
</el-toast>
<el-toast icon="credit-card" title="Card expires in March">
  Add a new card before 1 March to keep the Pro plan.
</el-toast>`;

  protected readonly scopedTokensCode = `.app-shell {
  --el-color-inverse-surface: #1f2430;
  --el-color-inverse-on-surface: #f4f5f7;
}`;

  protected readonly optionProps: PropDefinition[] = [
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Background and icon. neutral uses the inverse surface.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Bold first line above the message. Left out when empty.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Milliseconds before the toast removes itself. 0 keeps it until dismiss() or the close button.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
  ];

  protected readonly toasterProps: PropDefinition[] = [
    {
      name: 'position',
      type: "'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'",
      default: "'bottom-end'",
      description: 'Viewport corner the stack sits in, 1rem from both edges. start and end follow the text direction.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Slide and fade toasts in, and close the gap when one leaves. false shows and hides at once.',
    },
  ];

  protected readonly toastProps: PropDefinition[] = [
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Background and default icon.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Bold first line above the message.',
    },
    {
      name: 'icon',
      type: 'string | undefined',
      default: 'undefined',
      description: "Icon object or name. Undefined uses the tone's icon, an empty string hides it.",
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button. It emits dismissed; the toast stays until you remove it.',
    },
  ];

  protected send(): void {
    this.toast.show('A copy went to billing@northpeak.io.', {
      color: 'success',
      title: 'Invoice INV-2041 sent',
    });
  }

  protected showAt(position: ElToasterPosition, label: string): void {
    this.position.set(position);
    this.toast.show(`Shown at ${label.toLowerCase()}.`, { title: 'Draft saved' });
  }

  protected show(color: ElToastColor): void {
    const samples: Record<ElToastColor, { message: string; title: string }> = {
      success: { message: 'Payment of €1,240.00 received for INV-2038.', title: '' },
      error: { message: 'The card ending 4242 was declined.', title: 'Charge failed' },
      warning: { message: '3 invoices are still drafts.', title: '' },
      info: { message: 'Exports now include the VAT column.', title: '' },
      neutral: { message: 'Link to INV-2041 copied.', title: '' },
    };
    this.toast.show(samples[color].message, { color, title: samples[color].title });
  }

  protected startExport(): void {
    this.exportToastId = this.toast.show('Building 214 invoices into a CSV.', {
      title: 'Export started',
      duration: 0,
      dismissible: false,
    });
    this.exporting.set(true);
  }

  protected finishExport(): void {
    if (this.exportToastId) {
      this.toast.dismiss(this.exportToastId);
      this.exportToastId = null;
    }
    this.exporting.set(false);
    this.toast.show('invoices-2026-12.csv is in your downloads.', {
      color: 'success',
      title: 'Export ready',
    });
  }
}
