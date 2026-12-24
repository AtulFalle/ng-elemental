import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElTwoFactorBlock, type ElTwoFactorResult } from './two-factor';

const meta: Meta<ElTwoFactorBlock> = {
  title: 'Blocks/Two Factor',
  component: ElTwoFactorBlock,
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElTwoFactorBlock>;

const quick = (result: ElTwoFactorResult) => () => Promise.resolve(result);

/** One code field that phones can fill from an SMS. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Two-step verification' }),
    ).toBeVisible();
    const code = canvas.getByLabelText(/^Verification code/);
    await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(code).toHaveAttribute('inputmode', 'numeric');
    await expect(canvasElement.querySelector('form')).toHaveAttribute('method', 'post');
    await expect(
      canvas.getByRole('checkbox', { name: 'Trust this device for 30 days' }),
    ).toBeInTheDocument();
    // Authenticator apps need no resend.
    await expect(canvas.queryByRole('button', { name: 'Send a new code' })).toBeNull();
  },
};

/** The last digit submits the code without pressing Verify. */
export const Verified: Story = {
  args: { verify: fn(quick({ ok: true })), verified: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Trust this device/ }));
    await userEvent.type(canvas.getByLabelText(/^Verification code/), '482913');
    await waitFor(() =>
      expect(args.verified).toHaveBeenCalledWith({
        method: 'code',
        code: '482913',
        trustDevice: true,
      }),
    );
    await expect(args.verify).toHaveBeenCalledTimes(1);
  },
};

/** A short code shows a message under the field and calls nothing. */
export const Validation: Story = {
  args: { verify: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
    await expect(await canvas.findByText('Enter the 6-digit code.')).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Verification code/), '482');
    await expect(await canvas.findByText('Enter all 6 digits.')).toBeVisible();
    await expect(args.verify).not.toHaveBeenCalled();
  },
};

/** A wrong code: the service's message shows under the field. */
export const WrongCode: Story = {
  name: 'Wrong code',
  args: { verify: quick({ ok: false, message: "That code didn't work. Check your app for a new one." }) },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Verification code/), '111111');
    await expect(
      await canvas.findByText("That code didn't work. Check your app for a new one."),
    ).toBeVisible();
    await expect(canvas.getByLabelText(/^Verification code/)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  },
};

/** Too many attempts: the message shows above the form and everything is disabled. */
export const Locked: Story = {
  args: {
    verify: quick({
      ok: false,
      locked: true,
      message: 'Too many wrong codes. Sign in again in 15 minutes.',
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Verification code/), '111111');
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Too many wrong codes.');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Verify' })).toBeDisabled());
    await expect(canvas.getByLabelText(/^Verification code/)).toBeDisabled();
  },
};

/** The recovery code replaces the boxes, takes focus, and is sent trimmed. */
export const RecoveryCode: Story = {
  name: 'Recovery code',
  args: { verify: fn(quick({ ok: true })), trustDays: 0 },
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('checkbox')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Use a recovery code' }));
    const recovery = await canvas.findByLabelText(/^Recovery code/);
    await waitFor(() => expect(recovery).toHaveFocus());
    await expect(canvas.queryByLabelText(/^Verification code/)).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
    await expect(await canvas.findByText('Enter one of your recovery codes.')).toBeVisible();

    await userEvent.type(recovery, ' 7hq2-m4kx ');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(args.verify).toHaveBeenCalledWith({
        method: 'recovery',
        code: '7hq2-m4kx',
        trustDevice: false,
      }),
    );
    await expect(canvas.getByRole('button', { name: 'Use the code from your app' })).toBeVisible();
  },
};

/** Codes by SMS: Send a new code, then a wait before the next one. */
export const Resend: Story = {
  args: {
    message: 'Enter the 6-digit code we sent to the phone ending in 42.',
    resendCode: fn(() => Promise.resolve()),
    resendDelay: 30,
  },
  play: async ({ args, canvas }) => {
    const resend = canvas.getByRole('button', { name: 'Send a new code' });
    await userEvent.click(resend);
    await expect(args.resendCode).toHaveBeenCalledTimes(1);
    await expect(await canvas.findByText(/You can ask again in \d+ s\./)).toBeVisible();
    await waitFor(() => expect(resend).toBeDisabled());
  },
};

/** Keyboard only: every control in reading order. */
export const Keyboard: Story = {
  args: { resendCode: () => Promise.resolve() },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByLabelText(/^Verification code/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox', { name: /Trust this device/ })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Verify' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Send a new code' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Use a recovery code' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Sign in with another account' })).toHaveFocus();
  },
};

/** At 20rem nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-two-factor-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-two-factor-block [codeLength]="8" />
      </div>`,
    moduleMetadata: { imports: [ElTwoFactorBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
