export class ElDialogRef<R = unknown> {
  readonly afterClosed: Promise<R | undefined>;

  private settled = false;
  private resolveClosed!: (value: R | undefined) => void;

  constructor(
    private readonly destroyOverlay: () => void,
    private readonly setDismissibleFn?: (dismissible: boolean) => void,
  ) {
    this.afterClosed = new Promise((resolve) => {
      this.resolveClosed = resolve;
    });
  }

  /**
   * Turns closing with Escape and the backdrop off (`false`) and back on, for
   * example while the work a dialog started is still running.
   */
  setDismissible(dismissible: boolean): void {
    this.setDismissibleFn?.(dismissible);
  }

  close(result?: R): void {
    if (this.settled) {
      return;
    }

    this.settled = true;
    this.destroyOverlay();
    this.resolveClosed(result);
  }
}
