import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { elPasswordScore, ElSignUpBlock, type ElSignUpResult } from './sign-up';

const meta: Meta<ElSignUpBlock> = {
  title: 'Blocks/Sign Up',
  component: ElSignUpBlock,
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElSignUpBlock>;

const quick = (result: ElSignUpResult) => () => Promise.resolve(result);

/** new-password lets a password manager suggest and save a generated password. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/^Full name/)).toHaveAttribute('autocomplete', 'name');
    await expect(canvas.getByLabelText(/^Work email/)).toHaveAttribute('autocomplete', 'username');
    await expect(canvas.getByLabelText(/^Password/)).toHaveAttribute('autocomplete', 'new-password');
    await expect(canvas.getByRole('link', { name: 'terms' })).toBeVisible();
  },
};

/** The meter follows what is typed. */
export const Strength: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(elPasswordScore('')).toBe(0);
    await expect(elPasswordScore('abc')).toBe(0);
    await expect(elPasswordScore('Tr4ckpad-Lamp-Owl')).toBe(4);
    await userEvent.type(canvas.getByLabelText(/^Password/), 'Tr4ckpad-Lamp-Owl');
    await waitFor(() => expect(canvasElement.textContent).toContain('Strong'));
  },
};

/** Empty and short values are caught before anything is sent. */
export const Validation: Story = {
  args: { signUp: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Password/), 'short');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(await canvas.findByText('Enter your name.')).toBeVisible();
    await expect(canvas.getByText('Use at least 10 characters.')).toBeVisible();
    await expect(canvas.getByText('Accept the terms to continue.')).toBeVisible();
    await expect(args.signUp).not.toHaveBeenCalled();
  },
};

/** A message the service ties to a field appears under that field. */
export const EmailTaken: Story = {
  name: 'Email taken',
  args: {
    signUp: quick({ ok: false, field: 'email', message: 'An account with this email exists. Sign in instead.' }),
    signedUp: fn(),
  },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Full name/), 'Priya Raman');
    await userEvent.type(canvas.getByLabelText(/^Work email/), 'priya@northfield.co');
    await userEvent.type(canvas.getByLabelText(/^Password/), 'Tr4ckpad-Lamp-Owl');
    await userEvent.click(canvas.getByRole('checkbox'));
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(
      await canvas.findByText('An account with this email exists. Sign in instead.'),
    ).toBeVisible();
    await expect(args.signedUp).not.toHaveBeenCalled();
  },
};

/** After a successful call the block emits the email. */
export const SignedUp: Story = {
  name: 'Signed up',
  args: { signUp: quick({ ok: true }), signedUp: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText(/^Full name/), 'Priya Raman');
    await userEvent.type(canvas.getByLabelText(/^Work email/), 'priya@northfield.co');
    await userEvent.type(canvas.getByLabelText(/^Password/), 'Tr4ckpad-Lamp-Owl');
    await userEvent.click(canvas.getByRole('checkbox'));
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(args.signedUp).toHaveBeenCalledWith('priya@northfield.co'));
  },
};

/** At 20rem nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-sign-up-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-sign-up-block />
      </div>`,
    moduleMetadata: { imports: [ElSignUpBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
