import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElConfirmService, type ElConfirmOptions } from './confirm';

@Component({
  selector: 'el-confirm-story',
  imports: [ElButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<el-button variant="outline" (click)="ask()">{{
      trigger()
    }}</el-button>
    <output data-testid="result">{{ result() }}</output>`,
})
class ConfirmStory {
  private readonly confirmService = inject(ElConfirmService);
  readonly trigger = input('Delete invoice');
  readonly options = input<ElConfirmOptions>({ title: 'Delete invoice?' });
  readonly result = signal('');

  async ask(): Promise<void> {
    this.result.set('');
    const ok = await this.confirmService.confirm(this.options());
    this.result.set(ok ? 'confirmed' : 'cancelled');
  }
}

const body = () => within(document.body);
const dialog = () => body().findByRole('alertdialog');
const settle = () => new Promise((resolve) => setTimeout(resolve, 350));
/**
 * What the browser fires on the dialog for Escape. The story runner's key presses
 * do not reach the dialog's close handling, so the event is sent directly; the
 * real key is checked in the docs app.
 */
const pressEscape = (panel: HTMLElement) => {
  const cancel = new Event('cancel', { cancelable: true });
  panel.dispatchEvent(cancel);
  if (!cancel.defaultPrevented) {
    (panel as HTMLDialogElement).close();
  }
};

const meta: Meta = {
  title: 'Components/Confirm',
  // The dialog lives on document.body; wait for each one to leave before the next story.
  beforeEach: async () => {
    await settle();
  },
};
export default meta;
type Story = StoryObj;

const story =
  (trigger: string, options: ElConfirmOptions): Story['render'] =>
  () => ({
    props: { trigger, options },
    moduleMetadata: { imports: [ConfirmStory] },
    template: `<el-confirm-story [trigger]="trigger" [options]="options" />`,
  });

/** An alertdialog named by the question; focus starts on Cancel. */
export const Default: Story = {
  render: story('Delete invoice', {
    title: 'Delete invoice INV-2041?',
    message: 'It is removed for everyone and cannot be restored.',
    confirmLabel: 'Delete invoice',
    tone: 'danger',
  }),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Delete invoice' }),
    );
    const panel = await dialog();
    await expect(panel).toHaveAccessibleName('Delete invoice INV-2041?');
    await expect(panel).toHaveAccessibleDescription(
      'It is removed for everyone and cannot be restored.',
    );
    const cancel = within(panel).getByRole('button', { name: 'Cancel' });
    await waitFor(() => expect(cancel).toHaveFocus());
    // No close button: the answer is one of the two buttons.
    await expect(
      within(panel).queryByRole('button', { name: 'Close' }),
    ).toBeNull();
    await userEvent.click(
      within(panel).getByRole('button', { name: 'Delete invoice' }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('result')).toHaveTextContent('confirmed'),
    );
  },
};

/** Escape cancels, and a click on the backdrop does nothing. */
export const EscapeAndBackdrop: Story = {
  name: 'Escape and backdrop',
  render: story('Discard draft', {
    title: 'Discard this draft?',
    confirmLabel: 'Discard',
  }),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Discard draft' }),
    );
    const panel = await dialog();
    // A click on the dialog element itself, outside the panel box, is a backdrop click.
    panel.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle();
    await expect(panel).toBeVisible();
    await expect(canvas.getByTestId('result')).toHaveTextContent('');
    pressEscape(panel);
    await waitFor(() =>
      expect(canvas.getByTestId('result')).toHaveTextContent('cancelled'),
    );
  },
};

/** The confirm button works once the exact name is typed. */
export const TypeToConfirm: Story = {
  name: 'Type the name to confirm',
  render: story('Delete project', {
    title: 'Delete project acme-web?',
    message: 'Its 14 deployments and all their logs are deleted too.',
    confirmLabel: 'Delete project',
    tone: 'danger',
    confirmText: 'acme-web',
  }),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Delete project' }),
    );
    const panel = await dialog();
    const confirm = within(panel).getByRole('button', {
      name: 'Delete project',
    });
    await expect(confirm).toBeDisabled();
    const field = within(panel).getByRole('textbox', {
      name: 'Type acme-web to confirm',
    });
    await userEvent.type(field, 'Acme-web');
    await expect(confirm).toBeDisabled();
    await userEvent.clear(field);
    await userEvent.type(field, 'acme-web{Enter}');
    await waitFor(() =>
      expect(canvas.getByTestId('result')).toHaveTextContent('confirmed'),
    );
  },
};

let attempts = 0;

/** With `action` the confirm button shows a spinner until the work is done; a failure keeps the dialog open. */
export const Loading: Story = {
  render: story('Sign out everywhere', {
    title: 'Sign out of all devices?',
    message:
      'You stay signed in here. Other browsers and apps sign out within a minute.',
    confirmLabel: 'Sign out everywhere',
    errorMessage: 'The server did not answer. Try again.',
    action: () =>
      new Promise<void>((resolve, reject) =>
        setTimeout(
          () => (attempts++ === 0 ? reject(new Error('timeout')) : resolve()),
          300,
        ),
      ),
  }),
  play: async ({ canvas }) => {
    attempts = 0;
    await userEvent.click(
      canvas.getByRole('button', { name: 'Sign out everywhere' }),
    );
    const panel = await dialog();
    const confirm = within(panel).getByRole('button', {
      name: /Sign out everywhere/,
    });
    await userEvent.click(confirm);
    await waitFor(() => expect(confirm).toHaveAttribute('aria-busy', 'true'));
    await expect(
      within(panel).getByRole('button', { name: 'Cancel' }),
    ).toBeDisabled();
    // Escape does nothing while the work runs.
    pressEscape(panel);
    await expect(panel).toBeVisible();
    await expect((panel as HTMLDialogElement).open).toBe(true);
    await expect(await within(panel).findByRole('alert')).toHaveTextContent(
      'The server did not answer. Try again.',
    );
    await expect(confirm).not.toHaveAttribute('aria-busy');
    await userEvent.click(confirm);
    await waitFor(() =>
      expect(canvas.getByTestId('result')).toHaveTextContent('confirmed'),
    );
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    props: {
      trigger: 'حذف',
      options: {
        title: 'حذف الفاتورة INV-2041؟',
        message: 'لا يمكن استعادتها بعد الحذف.',
        confirmLabel: 'حذف',
        cancelLabel: 'إلغاء',
        tone: 'danger',
      },
    },
    moduleMetadata: { imports: [ConfirmStory] },
    template: `<div dir="rtl" style="width: 288px"><el-confirm-story [trigger]="trigger" [options]="options" /></div>`,
  }),
  play: async ({ canvas }) => {
    // The dialog is added to the body, so the page direction is what it follows.
    document.documentElement.dir = 'rtl';
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'حذف' }));
      const panel = await dialog();
      const cancel = within(panel).getByRole('button', { name: 'إلغاء' });
      const confirm = within(panel).getByRole('button', { name: 'حذف' });
      await waitFor(() => expect(cancel).toHaveFocus());
      // Cancel comes first, so in right-to-left text it is on the right.
      await expect(cancel.getBoundingClientRect().left).toBeGreaterThan(
        confirm.getBoundingClientRect().left,
      );
      await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth);
      await userEvent.click(cancel);
      await waitFor(() =>
        expect(canvas.getByTestId('result')).toHaveTextContent('cancelled'),
      );
    } finally {
      document.documentElement.dir = '';
    }
  },
};
