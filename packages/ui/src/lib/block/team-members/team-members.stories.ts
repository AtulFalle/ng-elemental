import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  ElTeamMembersBlock,
  type ElTeamInviteResult,
  type ElTeamMember,
  type ElTeamResult,
} from './team-members';

const meta: Meta<ElTeamMembersBlock> = {
  title: 'Blocks/Team Members',
  component: ElTeamMembersBlock,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElTeamMembersBlock>;

const quick = <T,>(result: T) => () => Promise.resolve(result);
const ok: ElTeamResult = { ok: true };

/** Four people: you as owner, an admin, a member and an invitation not accepted yet. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Team members' })).toBeVisible();
    const list = canvas.getByRole('list', { name: /Members/ });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    await expect(within(list).getByText('You')).toBeVisible();
    await expect(within(list).getByText('Invited')).toBeVisible();
    // The owner (you) has no controls; the others do.
    await expect(canvas.queryByRole('combobox', { name: 'Role for Priya Raman' })).toBeNull();
    await expect(canvas.getByRole('combobox', { name: 'Role for Tomás Okafor' })).toHaveTextContent(
      'Admin',
    );
    await expect(canvas.getByText('4 of 10 seats used.')).toBeVisible();
  },
};

/** An invitation adds an Invited row, clears the field and is read out. */
export const Invite: Story = {
  args: { invite: fn(quick<ElTeamInviteResult>({ ok: true })), invited: fn() },
  play: async ({ args, canvas }) => {
    const email = canvas.getByLabelText(/^Email/);
    await userEvent.type(email, 'ana@northfield.co');
    await userEvent.click(canvas.getByRole('button', { name: 'Send invite' }));
    await expect(await canvas.findByText('Invitation sent to ana@northfield.co.')).toBeInTheDocument();
    await expect(args.invite).toHaveBeenCalledWith({ email: 'ana@northfield.co', role: 'member' });
    await expect(args.invited).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana@northfield.co', pending: true }),
    );
    const list = canvas.getByRole('list', { name: /Members/ });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(5);
    await waitFor(() => expect(email).toHaveValue(''));
    // The cleared field is ready for the next address, without an error.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(canvas.queryByText('Enter an email.')).toBeNull();
  },
};

/** Someone already on the team, or a malformed email, is caught before the call. */
export const InviteValidation: Story = {
  name: 'Invite validation',
  args: { invite: fn(quick<ElTeamInviteResult>({ ok: true })) },
  play: async ({ args, canvas }) => {
    const email = canvas.getByLabelText(/^Email/);
    await userEvent.type(email, 'lena@northfield.co');
    await userEvent.click(canvas.getByRole('button', { name: 'Send invite' }));
    await expect(await canvas.findByText('This person is already on the team.')).toBeVisible();
    await userEvent.clear(email);
    await userEvent.type(email, 'lena@');
    await expect(await canvas.findByText('Enter an email like name@company.com.')).toBeVisible();
    await expect(args.invite).not.toHaveBeenCalled();
  },
};

/** A role change shows at once and goes back when the call fails. */
export const RoleChange: Story = {
  name: 'Role change',
  args: {
    changeRole: fn(quick<ElTeamResult>({ ok: false, message: "Lena's role didn't change. Try again." })),
  },
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Role for Lena Brandt' });
    await userEvent.click(select);
    await userEvent.click(await canvas.findByRole('option', { name: 'Admin' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent("Lena's role didn't change.");
    await expect(args.changeRole).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'u3' }),
      'admin',
    );
    await waitFor(() => expect(select).toHaveTextContent('Member'));
  },
};

/**
 * Remove asks in the row and moves focus to Cancel; Cancel returns focus. After
 * a removal, focus goes to the Members heading.
 */
export const Remove: Story = {
  args: { removeMember: fn(quick(ok)), removed: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Lena Brandt' }));
    const cancel = canvas.getByRole('button', { name: 'Cancel' });
    await waitFor(() => expect(cancel).toHaveFocus());
    await expect(canvas.getByText('Remove from the team?')).toBeVisible();
    await userEvent.click(cancel);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Remove Lena Brandt' })).toHaveFocus(),
    );
    await expect(args.removeMember).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Lena Brandt' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(canvas.queryByText('Lena Brandt')).toBeNull());
    await expect(args.removed).toHaveBeenCalledWith(expect.objectContaining({ id: 'u3' }));
    await waitFor(() => expect(canvas.getByRole('heading', { level: 2, name: /Members/ })).toHaveFocus());
    await expect(canvas.getByText('Lena Brandt was removed.')).toBeInTheDocument();
  },
};

/** With no one else yet, the list says so under your own row. */
export const OnlyYou: Story = {
  name: 'Only you',
  args: {
    members: [
      { id: 'u1', name: 'Priya Raman', email: 'priya@northfield.co', role: 'owner' },
    ] satisfies ElTeamMember[],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No one else yet')).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
  },
};

/** With every seat used, the invite form stops and says why. */
export const SeatsFull: Story = {
  name: 'Seats full',
  args: { seats: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/4 of 4 seats used/)).toBeVisible();
    await expect(canvas.getByText(/change your plan to invite more/)).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Send invite' })).toBeDisabled();
  },
};

/** Placeholder rows while the list loads. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading members')).toBeInTheDocument();
    await expect(canvas.queryByRole('list')).toBeNull();
  },
};

/** When loading fails: the message and Try again, which emits `retry`. */
export const LoadError: Story = {
  name: 'Load error',
  args: { error: 'Check your connection and try again.', retry: fn() },
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole('alert');
    await expect(alert).toHaveTextContent("The team didn't load");
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await expect(args.retry).toHaveBeenCalledTimes(1);
  },
};

/** At 20rem the rows wrap and nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-team-members-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-team-members-block />
      </div>`,
    moduleMetadata: { imports: [ElTeamMembersBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
