import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ElBillingBlock } from './billing';

const meta: Meta<ElBillingBlock> = {
  title: 'Blocks/Billing',
  component: ElBillingBlock,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElBillingBlock>;

/** The plan, the card on file and past invoices with a status word and a PDF link. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Billing' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Plan' })).toBeVisible();
    await expect(canvas.getByText('$240')).toBeVisible();
    await expect(canvas.getByText('Renews on January 22, 2027.')).toBeVisible();
    await expect(canvas.getByText('Visa ending in 4242')).toBeVisible();
    const table = canvas.getByRole('table', { name: 'Invoices' });
    await expect(within(table).getAllByRole('row')).toHaveLength(5);
    await expect(within(table).getByText('Payment failed')).toBeVisible();
    await expect(
      within(table).getByRole('link', { name: 'Download invoice NF-0012, PDF' }),
    ).toBeVisible();
  },
};

/** Each button emits; your code opens the provider's form. */
export const Actions: Story = {
  args: { changePlan: fn(), updatePaymentMethod: fn(), cancelPlan: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Change plan' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel plan' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Update card' }));
    await expect(args.changePlan).toHaveBeenCalledTimes(1);
    await expect(args.cancelPlan).toHaveBeenCalledTimes(1);
    await expect(args.updatePaymentMethod).toHaveBeenCalledTimes(1);
  },
};

/** A new account: no plan, no card, no invoices. Each card offers the next step. */
export const NewAccount: Story = {
  name: 'New account',
  args: { plan: null, paymentMethod: null, invoices: [], changePlan: fn(), updatePaymentMethod: fn() },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText(/You're on the free plan/)).toBeVisible();
    await expect(canvas.getByText(/No card on file/)).toBeVisible();
    await expect(canvas.getByText('No invoices yet')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a plan' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Add card' }));
    await expect(args.changePlan).toHaveBeenCalledTimes(1);
    await expect(args.updatePaymentMethod).toHaveBeenCalledTimes(1);
  },
};

/** A plan but no card: the card says when it is needed by. */
export const NoCard: Story = {
  name: 'No card',
  args: { paymentMethod: null },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Add one before January 22, 2027 to keep your plan/),
    ).toBeVisible();
  },
};

/** Placeholders in every card while the data loads. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading billing')).toBeInTheDocument();
    await expect(canvas.queryByText('Visa ending in 4242')).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Change plan' })).toBeNull();
  },
};

/** When loading fails: the message and Try again, which emits `retry`. */
export const LoadError: Story = {
  name: 'Load error',
  args: { error: "We couldn't reach the billing service.", retry: fn() },
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole('alert');
    await expect(alert).toHaveTextContent("Billing didn't load");
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await expect(args.retry).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByRole('table')).toBeNull();
  },
};

/** At 20rem the cards stack and nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-billing-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-billing-block />
      </div>`,
    moduleMetadata: { imports: [ElBillingBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
