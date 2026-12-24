import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElResetPasswordBlock, type ElResetPasswordResult } from './reset-password';

const meta: Meta<ElResetPasswordBlock> = {
  title: 'Blocks/Reset Password',
  component: ElResetPasswordBlock,
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElResetPasswordBlock>;

const quick = (result: ElResetPasswordResult) => () => Promise.resolve(result);

/** Without a token: one email field with the autocomplete value password managers read. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Reset your password' }),
    ).toBeVisible();
    const email = canvas.getByLabelText(/^Email/);
    await expect(email).toHaveAttribute('autocomplete', 'username');
    await expect(email).toHaveAttribute('type', 'email');
    await expect(canvasElement.querySelector('form')).toHaveAttribute('method', 'post');
    await expect(canvas.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/sign-in$/),
    );
  },
};

/** An empty or malformed email shows a message and calls nothing. */
export const Validation: Story = {
  args: { requestReset: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send reset link' }));
    await expect(await canvas.findByText('Enter your email.')).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Email/), 'priya@');
    await expect(await canvas.findByText('Enter an email like name@company.com.')).toBeVisible();
    await expect(args.requestReset).not.toHaveBeenCalled();
  },
};

/**
 * After the link is sent, the same words show whether or not the address has an
 * account, focus moves to the new heading, and the link can be sent again.
 */
export const LinkSent: Story = {
  name: 'Link sent',
  args: { requestReset: fn(quick({ ok: true })), linkSent: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Email/), 'priya@northfield.co');
    await userEvent.keyboard('{Enter}');
    const heading = await canvas.findByRole('heading', { level: 1, name: 'Check your email' });
    await waitFor(() => expect(heading).toHaveFocus());
    await expect(args.linkSent).toHaveBeenCalledWith('priya@northfield.co');
    await expect(canvas.getByText('priya@northfield.co')).toBeVisible();
    await expect(canvas.getByText(/works for 30 minutes/)).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Send again' }));
    await expect(await canvas.findByText('We sent the link again.')).toBeVisible();
    await expect(args.requestReset).toHaveBeenCalledTimes(2);

    await userEvent.click(canvas.getByRole('button', { name: 'Use another email' }));
    await expect(canvas.getByLabelText(/^Email/)).toHaveValue('priya@northfield.co');
  },
};

/** A refusal, such as too many requests, shows above the form. */
export const Refused: Story = {
  args: {
    requestReset: quick({ ok: false, message: 'Too many requests. Try again in 10 minutes.' }),
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Email/), 'priya@northfield.co');
    await userEvent.keyboard('{Enter}');
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'Too many requests. Try again in 10 minutes.',
    );
  },
};

/** With a token from the link: a new password twice, and a hidden username for password managers. */
export const ChoosePassword: Story = {
  name: 'Choose password',
  args: { token: 'k3J9-demo', email: 'priya@northfield.co' },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Choose a new password' }),
    ).toBeVisible();
    await expect(canvas.getByLabelText(/^New password/)).toHaveAttribute(
      'autocomplete',
      'new-password',
    );
    await expect(canvas.getByLabelText(/^Confirm new password/)).toHaveAttribute(
      'autocomplete',
      'new-password',
    );
    const username = canvasElement.querySelector<HTMLInputElement>('input[autocomplete="username"]');
    await expect(username).not.toBeNull();
    await expect(username?.value).toBe('priya@northfield.co');
    await expect(username).toHaveAttribute('tabindex', '-1');
  },
};

/** A short password and two that differ are caught before the call. */
export const PasswordRules: Story = {
  name: 'Password rules',
  args: { token: 'k3J9-demo', resetPassword: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^New password/), 'short');
    await userEvent.type(canvas.getByLabelText(/^Confirm new password/), 'shorter');
    await userEvent.click(canvas.getByRole('button', { name: 'Save password' }));
    await expect(await canvas.findByText('Use at least 10 characters.')).toBeVisible();
    await expect(canvas.getByText("The two passwords don't match.")).toBeVisible();
    await expect(args.resetPassword).not.toHaveBeenCalled();
  },
};

/** Saving calls resetPassword with the token and shows the way to sign in. */
export const PasswordChanged: Story = {
  name: 'Password changed',
  args: { token: 'k3J9-demo', resetPassword: fn(quick({ ok: true })), passwordReset: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^New password/), 'larch-orbit-71');
    await userEvent.type(canvas.getByLabelText(/^Confirm new password/), 'larch-orbit-71');
    await userEvent.click(canvas.getByRole('button', { name: 'Save password' }));
    await expect(
      await canvas.findByRole('heading', { level: 1, name: 'Password changed' }),
    ).toBeVisible();
    await expect(args.resetPassword).toHaveBeenCalledWith({
      token: 'k3J9-demo',
      password: 'larch-orbit-71',
    });
    await expect(args.passwordReset).toHaveBeenCalled();
    await expect(canvas.getByRole('link', { name: 'Sign in' })).toBeVisible();
  },
};

/** An expired link: the service's message shows above the form. */
export const ExpiredLink: Story = {
  name: 'Expired link',
  args: {
    token: 'old',
    resetPassword: quick({ ok: false, message: 'This link has expired. Ask for a new one.' }),
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^New password/), 'larch-orbit-71');
    await userEvent.type(canvas.getByLabelText(/^Confirm new password/), 'larch-orbit-71');
    await userEvent.keyboard('{Enter}');
    await expect(await canvas.findByRole('alert')).toHaveTextContent('This link has expired.');
  },
};

/** Keyboard only: every control in reading order. */
export const Keyboard: Story = {
  args: { token: 'k3J9-demo', email: 'priya@northfield.co' },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByLabelText(/^New password/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getAllByRole('button', { name: 'Show password' })[0]).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByLabelText(/^Confirm new password/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getAllByRole('button', { name: 'Show password' })[1]).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Save password' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Back to sign in' })).toHaveFocus();
  },
};

/** At 20rem nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-reset-password-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-reset-password-block token="k3J9" />
      </div>`,
    moduleMetadata: { imports: [ElResetPasswordBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
