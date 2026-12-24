import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injectable,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElDialogRef, ElDialogService } from '../dialog/dialog.service';
import { EL_DIALOG_DATA } from '../dialog/dialog.token';
import { ElField } from '../field/field';
import { ElInput } from '../input/input';

/** `danger` paints the confirm button red, for deleting or discarding. */
export type ElConfirmTone = 'default' | 'danger';

export interface ElConfirmOptions {
  /** The question, such as "Delete invoice INV-2041?". */
  title: string;
  /** What happens if the user goes on, such as "It cannot be restored." */
  message?: string;
  /** Text of the button that goes on. Name the action: "Delete", not "OK". */
  confirmLabel?: string;
  /** Text of the safe button, which has focus first. Default "Cancel". */
  cancelLabel?: string;
  tone?: ElConfirmTone;
  /**
   * Text the user has to type before the confirm button works, such as a
   * project name. Compared exactly, case included.
   */
  confirmText?: string;
  /** Label of the field for `confirmText`. `{text}` is the text to type. */
  confirmTextLabel?: string;
  /**
   * Work to run when the user confirms. The confirm button shows a spinner
   * and the dialog stays open, and cannot be closed, until it finishes. If it
   * throws, `errorMessage` shows and the user can try again or cancel.
   */
  action?: () => unknown;
  /** Shown when `action` throws. Default "That did not work. Try again." */
  errorMessage?: string;
}

/** The content of the dialog `ElConfirmService.confirm` opens. */
@Component({
  selector: 'el-confirm-dialog',
  imports: [ElButton, ElField, ElInput],
  templateUrl: './confirm.html',
  styleUrl: './confirm.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-confirm',
  },
})
export class ElConfirmDialog {
  protected readonly options = inject(EL_DIALOG_DATA) as ElConfirmOptions & {
    messageId: string;
  };
  private readonly ref = inject<ElDialogRef<boolean>>(ElDialogRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cancelButton = viewChild<ElButton, ElementRef<HTMLElement>>(
    'safeButton',
    { read: ElementRef },
  );

  protected readonly typed = signal('');
  protected readonly busy = signal(false);
  protected readonly failed = signal(false);

  protected readonly confirmLabel = this.options.confirmLabel || 'Confirm';
  protected readonly cancelLabel = this.options.cancelLabel || 'Cancel';
  protected readonly danger = this.options.tone === 'danger';
  protected readonly textLabel = (
    this.options.confirmTextLabel || 'Type {text} to confirm'
  )
    .split('{text}')
    .join(this.options.confirmText ?? '');
  protected readonly matches = computed(
    () =>
      !this.options.confirmText || this.typed() === this.options.confirmText,
  );

  constructor() {
    // The safe button has focus first, so Enter does not confirm by accident.
    afterNextRender(() => {
      this.cancelButton()?.nativeElement.querySelector('button')?.focus();
    });
  }

  protected cancel(): void {
    if (!this.busy()) {
      this.ref.close(false);
    }
  }

  protected async confirm(event?: Event): Promise<void> {
    event?.preventDefault();
    if (!this.matches() || this.busy()) {
      return;
    }
    const action = this.options.action;
    if (!action) {
      this.ref.close(true);
      return;
    }
    this.busy.set(true);
    this.failed.set(false);
    this.ref.setDismissible(false);
    try {
      await action();
      this.ref.close(true);
    } catch {
      this.failed.set(true);
      this.busy.set(false);
      this.ref.setDismissible(true);
      this.host.nativeElement
        .querySelector<HTMLElement>('.el-confirm__actions button')
        ?.focus();
    }
  }
}

let nextConfirmId = 0;

/**
 * Asks before something that cannot be undone, such as deleting, discarding
 * or signing out, without writing a dialog each time.
 *
 * ```ts
 * const ok = await confirm.confirm({
 *   title: 'Delete invoice INV-2041?',
 *   message: 'It is removed for everyone and cannot be restored.',
 *   confirmLabel: 'Delete invoice',
 *   tone: 'danger',
 * });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ElConfirmService {
  private readonly dialogs = inject(ElDialogService);

  /**
   * Opens the question as an `alertdialog`. Resolves `true` when the user
   * confirms (after `action` finished, if there is one) and `false` when they
   * cancel or press Escape. A click on the backdrop does nothing.
   */
  confirm(options: ElConfirmOptions): Promise<boolean> {
    const messageId = `el-confirm-message-${nextConfirmId++}`;
    const ref = this.dialogs.open<ElConfirmDialog, unknown, boolean>(
      ElConfirmDialog,
      {
        data: { ...options, messageId },
        title: options.title,
        size: 'sm',
        role: 'alertdialog',
        closable: false,
        closeOnBackdrop: false,
        closeOnEscape: true,
        ariaDescribedBy: options.message ? messageId : undefined,
      },
    );
    return ref.afterClosed.then((result) => result === true);
  }
}
