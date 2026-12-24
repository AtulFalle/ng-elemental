import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElSignInBlock, type ElSignInResult } from './sign-in';

const meta: Meta<ElSignInBlock> = {
  title: 'Blocks/Sign In',
  component: ElSignInBlock,
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElSignInBlock>;

const quick = (result: ElSignInResult) => () => Promise.resolve(result);

/** Named fields with the autocomplete values password managers look for. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    const email = canvas.getByLabelText(/^Email/);
    await expect(email).toHaveAttribute('autocomplete', 'username');
    await expect(email).toHaveAttribute('type', 'email');
    const password = canvas.getByLabelText(/^Password/);
    await expect(password).toHaveAttribute('autocomplete', 'current-password');
    await expect(canvasElement.querySelector('form')).toHaveAttribute('method', 'post');
    await expect(canvas.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/reset-password$/),
    );
  },
};

/** Submitting empty fields shows a message under each one and calls nothing. */
export const Validation: Story = {
  args: { signIn: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await expect(await canvas.findByText('Enter your email.')).toBeVisible();
    await expect(canvas.getByText('Enter your password.')).toBeVisible();
    await expect(args.signIn).not.toHaveBeenCalled();
  },
};

/** A refused sign-in shows the service's message above the form. */
export const WrongPassword: Story = {
  name: 'Wrong password',
  args: { signIn: quick({ ok: false, message: "That email and password don't match an account." }) },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Email/), 'priya@northfield.co');
    await userEvent.type(canvas.getByLabelText(/^Password/), 'not-it');
    await userEvent.keyboard('{Enter}');
    const alert = await canvas.findByRole('alert');
    await expect(alert).toHaveTextContent("That email and password don't match an account.");
  },
};

/** After a successful call the block emits the email. */
export const SignedIn: Story = {
  name: 'Signed in',
  args: { signIn: quick({ ok: true }), signedIn: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Email/), 'priya@northfield.co');
    await userEvent.type(canvas.getByLabelText(/^Password/), 'correct horse');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Keep me signed in' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(args.signedIn).toHaveBeenCalledWith('priya@northfield.co'));
  },
};

/** Keyboard only: every control in reading order. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByLabelText(/^Email/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByLabelText(/^Password/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Show password' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox', { name: 'Keep me signed in' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Forgot password?' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Sign in' })).toHaveFocus();
  },
};

/** At 20rem nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-sign-in-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-sign-in-block />
      </div>`,
    moduleMetadata: { imports: [ElSignInBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
