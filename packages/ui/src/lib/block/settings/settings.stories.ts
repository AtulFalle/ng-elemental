import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ElSettingsBlock, type ElSettingsResult } from './settings';

const meta: Meta<ElSettingsBlock> = {
  title: 'Blocks/Settings',
  component: ElSettingsBlock,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElSettingsBlock>;

const quick = (result: ElSettingsResult) => () => Promise.resolve(result);

/** Profile, time zone and three email switches, filled from the saved settings. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    await expect(canvas.getByLabelText(/^Name/)).toHaveValue('Priya Raman');
    await expect(canvas.getByRole('textbox', { name: 'Email' })).toHaveAttribute('autocomplete', 'email');
    await expect(canvas.getByRole('combobox', { name: 'Time zone' })).toHaveTextContent('Kolkata');
    const switches = canvas.getAllByRole('switch');
    await expect(switches).toHaveLength(3);
    await expect(canvas.getByRole('switch', { name: /Billing/ })).toBeChecked();
    await expect(canvas.getByRole('switch', { name: /Product updates/ })).not.toBeChecked();
    await expect(canvasElement.querySelector('form')).toHaveAttribute('method', 'post');
    await expect(canvas.getByRole('button', { name: 'Discard' })).toBeDisabled();
  },
};

/** An edit enables Discard; saving calls `save` with the whole form and says so. */
export const Save: Story = {
  args: { save: fn(quick({ ok: true })), saved: fn() },
  play: async ({ args, canvas }) => {
    const name = canvas.getByLabelText(/^Name/);
    await userEvent.clear(name);
    await userEvent.type(name, 'Priya R.');
    await userEvent.click(canvas.getByRole('switch', { name: /Product updates/ }));
    await expect(canvas.getByRole('button', { name: 'Discard' })).toBeEnabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(await canvas.findByText('Changes saved.')).toBeVisible();
    await expect(args.save).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Priya R.', productEmails: true, timeZone: 'Asia/Kolkata' }),
    );
    await expect(args.saved).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Discard' })).toBeDisabled());

    // The next edit hides the line again.
    await userEvent.type(name, 'x');
    await waitFor(() => expect(canvas.queryByText('Changes saved.')).toBeNull());
  },
};

/** Discard puts the saved values back. */
export const Discard: Story = {
  play: async ({ canvas }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.clear(email);
    await userEvent.type(email, 'priya@harbor.io');
    await userEvent.click(canvas.getByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(email).toHaveValue('priya@northfield.co'));
  },
};

/** An empty name and a malformed email are caught before the call. */
export const Validation: Story = {
  args: { save: fn(quick({ ok: true })) },
  play: async ({ args, canvas }) => {
    await userEvent.clear(canvas.getByLabelText(/^Name/));
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.clear(email);
    await userEvent.type(email, 'priya@');
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(await canvas.findByText('Enter your name.')).toBeVisible();
    await expect(canvas.getByText('Enter an email like name@company.com.')).toBeVisible();
    await expect(args.save).not.toHaveBeenCalled();
  },
};

/** A refusal from the server shows above the form and keeps the edits. */
export const Refused: Story = {
  args: { save: quick({ ok: false, message: 'That email is used by another account.' }) },
  play: async ({ canvas }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.clear(email);
    await userEvent.type(email, 'priya@harbor.io');
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'That email is used by another account.',
    );
    await expect(email).toHaveValue('priya@harbor.io');
  },
};

/** Placeholders instead of the form while the settings load. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading settings');
    await expect(canvas.queryByRole('textbox')).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Delete account' })).toBeNull();
  },
};

/** When loading fails: the message and Try again, which emits `retry`. */
export const LoadError: Story = {
  name: 'Load error',
  args: { error: 'Check your connection and try again.', retry: fn() },
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole('alert');
    await expect(alert).toHaveTextContent("Your settings didn't load");
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await expect(args.retry).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByRole('textbox')).toBeNull();
  },
};

/** Delete account only emits; the page confirms. */
export const DeleteAccount: Story = {
  name: 'Delete account',
  args: { deleteAccount: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete account' }));
    await expect(args.deleteAccount).toHaveBeenCalledTimes(1);
  },
};

/** At 20rem the sections stack and nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-settings-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-settings-block />
      </div>`,
    moduleMetadata: { imports: [ElSettingsBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
