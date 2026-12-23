import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElField } from '../field/field';
import { ElIcon } from '../icon/icon';
import { ElInput } from '../input/input';
import { ElSelect } from '../select/select';
import { ElSelectItem } from '../select/select-item';
import { ElInputGroup, ElInputGroupAddon } from './input-group';

const imports = [
  ElInputGroup,
  ElInputGroupAddon,
  ElInput,
  ElIcon,
  ElButton,
  ElField,
  ElSelect,
  ElSelectItem,
];

const meta: Meta<ElInputGroup> = {
  title: 'Components/Input Group',
  component: ElInputGroup,
  decorators: [
    (story) => {
      const rendered = story();
      return {
        ...rendered,
        template: `<div style="max-width: 24rem">${rendered.template}</div>`,
      };
    },
  ],
};

export default meta;
type Story = StoryObj<ElInputGroup>;

function groupOf(canvasElement: HTMLElement, index = 0): HTMLElement {
  return canvasElement.querySelectorAll<HTMLElement>('el-input-group')[index];
}

export const TextAddons: Story = {
  name: 'Text addons',
  render: () => ({
    props: { price: '24.00' },
    moduleMetadata: { imports },
    template: `
      <el-input-group>
        <span elInputGroupStart>$</span>
        <el-input [(value)]="price" ariaLabel="Unit price" />
        <span elInputGroupEnd>USD</span>
      </el-input-group>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const price = canvas.getByRole('textbox', { name: 'Unit price' });

    await step('The text is read with the input', async () => {
      await waitFor(() => expect(price).toHaveAccessibleDescription('$ USD'));
    });

    await step('Clicking the text focuses the input', async () => {
      await userEvent.click(canvas.getByText('$'));
      await expect(price).toHaveFocus();
      price.blur();
      await userEvent.click(canvas.getByText('USD'));
      await expect(price).toHaveFocus();
    });

    await step('The text is not part of the value', async () => {
      await expect(price).toHaveValue('24.00');
    });
  },
};

export const IconAddon: Story = {
  name: 'Icon addon',
  render: () => ({
    props: { query: '' },
    moduleMetadata: { imports },
    template: `
      <el-input-group>
        <el-icon elInputGroupStart name="search" size="sm" />
        <el-input [(value)]="query" type="search" ariaLabel="Search invoices" />
      </el-input-group>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search invoices' });

    await step('A decorative icon is not read', async () => {
      await expect(search).not.toHaveAttribute('aria-describedby');
    });

    await step('Clicking the icon focuses the input', async () => {
      const icon = canvasElement.querySelector('el-icon') as HTMLElement;
      await userEvent.click(icon);
      await expect(search).toHaveFocus();
    });
  },
};

export const ButtonAddon: Story = {
  name: 'Button addon',
  args: {},
  render: () => ({
    props: { key: 'sk_live_4f9a2c71e8b04d6e', copy: fn() },
    moduleMetadata: { imports },
    template: `
      <el-input-group>
        <el-input [value]="key" readOnly ariaLabel="Live API key" />
        <el-button elInputGroupEnd variant="ghost" iconStart="copy" (click)="copy()">Copy</el-button>
      </el-input-group>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const key = canvas.getByRole('textbox', { name: 'Live API key' });
    const copy = canvas.getByRole('button', { name: 'Copy' });

    await step('A button is not read as part of the input', async () => {
      await expect(key).not.toHaveAttribute('aria-describedby');
    });

    await step('Clicking the button keeps focus on the button', async () => {
      await userEvent.click(copy);
      await expect(copy).toHaveFocus();
      await expect(key).not.toHaveFocus();
    });

    await step('The button fills the height of the group', async () => {
      const group = key.closest('el-input-group') as HTMLElement;
      await expect(
        Math.abs(copy.getBoundingClientRect().height - group.clientHeight),
      ).toBeLessThan(1);
    });
  },
};

export const SelectAddon: Story = {
  name: 'Select addon',
  render: () => ({
    props: { currency: 'EUR', amount: '120.00' },
    moduleMetadata: { imports },
    template: `
      <div style="min-height: 14rem">
        <el-input-group>
          <el-select elInputGroupStart [(value)]="currency" ariaLabel="Currency">
            <el-select-item value="EUR" label="EUR">EUR</el-select-item>
            <el-select-item value="GBP" label="GBP">GBP</el-select-item>
          </el-select>
          <el-input [(value)]="amount" ariaLabel="Refund" />
        </el-input-group>
      </div>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const currency = canvas.getByRole('combobox', { name: /Currency/ });

    await step(
      'The select opens a list that is not cut off by the group',
      async () => {
        await userEvent.click(currency);
        const option = await canvas.findByRole('option', { name: 'GBP' });
        await expect(option).toBeVisible();
        await userEvent.click(option);
        await waitFor(() => expect(currency).toHaveTextContent('GBP'));
      },
    );
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { sm: '', md: '', lg: '' },
    moduleMetadata: { imports },
    template: `
      <div style="display: grid; gap: 1rem">
        <el-input-group>
          <span elInputGroupStart>&#64;</span>
          <el-input [(value)]="sm" size="sm" ariaLabel="Small" />
          <el-button elInputGroupEnd size="sm" variant="secondary">Check</el-button>
        </el-input-group>
        <el-input-group>
          <span elInputGroupStart>&#64;</span>
          <el-input [(value)]="md" size="md" ariaLabel="Medium" />
          <el-button elInputGroupEnd size="md" variant="secondary">Check</el-button>
        </el-input-group>
        <el-input-group>
          <span elInputGroupStart>&#64;</span>
          <el-input [(value)]="lg" size="lg" ariaLabel="Large" />
          <el-button elInputGroupEnd size="lg" variant="secondary">Check</el-button>
        </el-input-group>
      </div>`,
  }),
  play: async ({ canvasElement, step }) => {
    await step('Heights match el-input: 2, 2.5 and 3 rem', async () => {
      const heights = [0, 1, 2].map(
        (index) => groupOf(canvasElement, index).getBoundingClientRect().height,
      );
      await expect(heights).toEqual([32, 40, 48]);
    });
  },
};

export const Disabled: Story = {
  render: () => ({
    props: { price: '24.00' },
    moduleMetadata: { imports },
    template: `
      <el-input-group>
        <span elInputGroupStart>$</span>
        <el-input [(value)]="price" disabled ariaLabel="Unit price" />
        <el-button elInputGroupEnd variant="secondary" disabled>Apply</el-button>
      </el-input-group>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    const price = canvas.getByRole('textbox', { name: 'Unit price' });

    await step('The whole group shows the disabled state', async () => {
      await expect(price).toBeDisabled();
      await expect(groupOf(canvasElement)).toHaveClass(
        'el-input-group--disabled',
      );
    });

    await step('Clicking the text does not focus the input', async () => {
      canvas.getByText('$').click();
      await expect(price).not.toHaveFocus();
    });
  },
};

export const Error: Story = {
  render: () => ({
    props: { url: 'northfield' },
    moduleMetadata: { imports },
    template: `
      <el-input-group>
        <span elInputGroupStart>https://</span>
        <el-input [(value)]="url" error ariaLabel="Webhook URL" />
      </el-input-group>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const url = canvas.getByRole('textbox', { name: 'Webhook URL' });

    await step('The group shows the error border', async () => {
      await expect(url).toHaveAttribute('aria-invalid', 'true');
      await expect(groupOf(canvasElement)).toHaveClass('el-input-group--error');
    });

    await step('The border is the error colour, also with focus', async () => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--el-color-error)';
      canvasElement.append(probe);
      const errorColour = getComputedStyle(probe).color;
      probe.remove();
      const group = groupOf(canvasElement);
      await expect(getComputedStyle(group).borderTopColor).toBe(errorColour);
      await userEvent.click(url);
      await expect(url).toHaveFocus();
      await expect(getComputedStyle(group).borderTopColor).toBe(errorColour);
    });
  },
};

export const InsideField: Story = {
  name: 'Inside el-field',
  render: () => ({
    props: { price: '' },
    moduleMetadata: { imports },
    template: `
      <el-field label="Unit price" description="Before tax." error="Enter a price above 0.">
        <el-input-group>
          <span elInputGroupStart>$</span>
          <el-input [(value)]="price" />
          <span elInputGroupEnd>USD</span>
        </el-input-group>
      </el-field>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const price = canvas.getByRole('textbox', { name: 'Unit price' });

    await step('The label names the input', async () => {
      await userEvent.click(canvas.getByText('Unit price'));
      await expect(price).toHaveFocus();
    });

    await step('Addon text comes before the hint and the error', async () => {
      await waitFor(() =>
        expect(price).toHaveAccessibleDescription(
          '$ USD Before tax. Enter a price above 0.',
        ),
      );
    });

    await step('The field error reaches the group', async () => {
      await expect(price).toHaveAttribute('aria-invalid', 'true');
      await expect(groupOf(canvasElement)).toHaveClass('el-input-group--error');
    });
  },
};

export const KeyboardOrder: Story = {
  name: 'Keyboard order',
  render: () => ({
    props: { currency: 'EUR', amount: '' },
    moduleMetadata: { imports },
    template: `
      <button type="button">Before</button>
      <el-input-group style="margin-block: 1rem">
        <el-select elInputGroupStart [(value)]="currency" ariaLabel="Currency">
          <el-select-item value="EUR" label="EUR">EUR</el-select-item>
          <el-select-item value="GBP" label="GBP">GBP</el-select-item>
        </el-select>
        <el-input [(value)]="amount" ariaLabel="Amount" />
        <el-button elInputGroupEnd variant="secondary">Convert</el-button>
      </el-input-group>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('Tab goes start, input, end', async () => {
      canvas.getByRole('button', { name: 'Before' }).focus();
      await userEvent.tab();
      await expect(
        canvas.getByRole('combobox', { name: /Currency/ }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(
        canvas.getByRole('textbox', { name: 'Amount' }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(
        canvas.getByRole('button', { name: 'Convert' }),
      ).toHaveFocus();
    });

    await step('Shift+Tab goes back the same way', async () => {
      await userEvent.tab({ shift: true });
      await expect(
        canvas.getByRole('textbox', { name: 'Amount' }),
      ).toHaveFocus();
    });
  },
};

export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    props: { price: '24.00' },
    moduleMetadata: { imports },
    template: `
      <div dir="rtl">
        <el-input-group>
          <span elInputGroupStart>$</span>
          <el-input [(value)]="price" ariaLabel="Unit price" />
          <span elInputGroupEnd>USD</span>
        </el-input-group>
      </div>`,
  }),
  play: async ({ canvas, step }) => {
    await step(
      'Start text sits on the right, end text on the left',
      async () => {
        const input = canvas.getByRole('textbox', { name: 'Unit price' });
        const start = canvas.getByText('$').getBoundingClientRect();
        const end = canvas.getByText('USD').getBoundingClientRect();
        const box = input.getBoundingClientRect();
        await expect(start.left).toBeGreaterThanOrEqual(box.right - 1);
        await expect(end.right).toBeLessThanOrEqual(box.left + 1);
      },
    );
  },
};

export const NarrowScreen: Story = {
  name: '320 px wide',
  render: () => ({
    props: { url: 'hooks.northfield.co/invoices/paid' },
    moduleMetadata: { imports },
    template: `
      <div style="width: 288px">
        <el-input-group>
          <span elInputGroupStart>https://</span>
          <el-input [(value)]="url" ariaLabel="Webhook URL" />
          <el-button elInputGroupEnd variant="secondary">Test</el-button>
        </el-input-group>
      </div>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    await step(
      'The group stays inside its container and the input keeps room',
      async () => {
        const group = groupOf(canvasElement).getBoundingClientRect();
        await expect(group.width).toBeLessThanOrEqual(288);
        const input = canvas.getByRole('textbox', { name: 'Webhook URL' });
        await expect(input.getBoundingClientRect().width).toBeGreaterThan(80);
      },
    );
  },
};
