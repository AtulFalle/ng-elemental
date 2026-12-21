import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElChip } from '../chip/chip';
import { ElIcon } from '../icon/icon';
import {
  ElSelect,
  ElSelectGroup,
  ElSelectItem,
  ElSelectValue,
} from './select';

const panelSpace = 'min-height: 18rem; width: 100%;;';

const meta: Meta<ElSelect> = {
  title: 'Components/Select',
  component: ElSelect,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
    placeholder: { control: 'text' },
    ariaLabel: { control: 'text' },
  },
  args: {
    size: 'md',
    multiple: false,
    disabled: false,
    placeholder: 'Choose a city',
    ariaLabel: 'City',
    value: 'pune',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElSelect, ElSelectItem],
    },
    template: `<div style="${panelSpace}">
      <el-select
        [(value)]="value"
        [size]="size"
        [multiple]="multiple"
        [disabled]="disabled"
        [placeholder]="placeholder"
        [ariaLabel]="ariaLabel"
      >
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
        <el-select-item value="delhi" label="Delhi">Delhi</el-select-item>
      </el-select>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElSelect>;

export const SimpleList: Story = {};

export const Sizes: Story = {
  render: () => ({
    props: { sm: 'pune', md: 'mumbai', lg: 'delhi' },
    moduleMetadata: { imports: [ElSelect, ElSelectItem] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; ${panelSpace}">
        <el-select [(value)]="sm" size="sm" placeholder="Small" ariaLabel="Small">
          <el-select-item value="pune" label="Pune">Pune</el-select-item>
          <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
        </el-select>
        <el-select [(value)]="md" size="md" placeholder="Medium" ariaLabel="Medium">
          <el-select-item value="pune" label="Pune">Pune</el-select-item>
          <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
        </el-select>
        <el-select [(value)]="lg" size="lg" placeholder="Large" ariaLabel="Large">
          <el-select-item value="delhi" label="Delhi">Delhi</el-select-item>
          <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
        </el-select>
      </div>
    `,
  }),
};

export const MultipleCheckboxes: Story = {
  args: { multiple: true, value: ['pune'], placeholder: 'Choose cities' },
};

export const GroupedList: Story = {
  render: () => ({
    props: { value: 'apple' },
    moduleMetadata: { imports: [ElSelect, ElSelectItem, ElSelectGroup] },
    template: `
      <div style="${panelSpace}">
        <el-select [(value)]="value" placeholder="Choose produce" ariaLabel="Produce">
          <el-select-group label="Fruits">
            <el-select-item value="apple" label="Apple">Apple</el-select-item>
            <el-select-item value="banana" label="Banana">Banana</el-select-item>
          </el-select-group>
          <el-select-group label="Vegetables">
            <el-select-item value="carrot" label="Carrot">Carrot</el-select-item>
            <el-select-item value="spinach" label="Spinach">Spinach</el-select-item>
          </el-select-group>
        </el-select>
      </div>
    `,
  }),
};

export const NestedList: Story = {
  render: () => ({
    props: { value: 'tokyo' },
    moduleMetadata: { imports: [ElSelect, ElSelectItem, ElSelectGroup] },
    template: `
      <div style="${panelSpace}">
        <el-select [(value)]="value" placeholder="Choose a city" ariaLabel="City">
          <el-select-group label="Asia">
            <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
            <el-select-group label="Japan">
              <el-select-item value="tokyo" label="Tokyo">Tokyo</el-select-item>
              <el-select-item value="osaka" label="Osaka">Osaka</el-select-item>
            </el-select-group>
          </el-select-group>
          <el-select-group label="Europe">
            <el-select-item value="paris" label="Paris">Paris</el-select-item>
            <el-select-item value="berlin" label="Berlin">Berlin</el-select-item>
          </el-select-group>
        </el-select>
      </div>
    `,
  }),
};

export const UserList: Story = {
  render: () => ({
    props: {
      value: 'ada',
      onView(event: Event) {
        event.stopPropagation();
      },
    },
    moduleMetadata: {
      imports: [ElSelect, ElSelectItem, ElIcon, ElButton],
    },
    template: `
      <div style="${panelSpace}">
        <el-select [(value)]="value" placeholder="Choose a user" ariaLabel="User">
          <el-select-item value="ada" label="Ada Lovelace">
            <el-icon name="user" size="sm" />
            <span>Ada Lovelace</span>
            <el-button variant="ghost" size="sm" (click)="onView($event)">View</el-button>
          </el-select-item>
          <el-select-item value="grace" label="Grace Hopper">
            <el-icon name="user" size="sm" />
            <span>Grace Hopper</span>
            <el-button variant="ghost" size="sm" (click)="onView($event)">View</el-button>
          </el-select-item>
          <el-select-item value="alan" label="Alan Turing">
            <el-icon name="user" size="sm" />
            <span>Alan Turing</span>
            <el-button variant="ghost" size="sm" (click)="onView($event)">View</el-button>
          </el-select-item>
        </el-select>
      </div>
    `,
  }),
};

export const ChipsValue: Story = {
  render: () => ({
    props: {
      value: ['angular', 'signals'],
    },
    moduleMetadata: {
      imports: [ElSelect, ElSelectItem, ElSelectValue, ElChip],
    },
    template: `
      <div style="${panelSpace}">
        <el-select
          #select
          multiple
          [(value)]="value"
          placeholder="Select tags"
          ariaLabel="Tags"
        >
          <ng-template elSelectValue let-selected>
            @if (selected.length === 0) {
              <span>Select tags</span>
            } @else {
              @for (item of selected; track item.value) {
                <el-chip
                  type="suggestion"
                  appearance="filled"
                  [removable]="true"
                  (click)="$event.stopPropagation()"
                  (removed)="select.toggle(item.value)"
                >{{ item.label }}</el-chip>
              }
            }
          </ng-template>
          <el-select-item value="angular" label="Angular">Angular</el-select-item>
          <el-select-item value="signals" label="Signals">Signals</el-select-item>
          <el-select-item value="a11y" label="Accessibility">Accessibility</el-select-item>
          <el-select-item value="theming" label="Theming">Theming</el-select-item>
        </el-select>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  args: { disabled: true, value: 'pune' },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  parameters: { docs: { codePanel: true } },
  render: () => ({
    props: { value: 'pune', disabledValue: 'mumbai' },
    moduleMetadata: { imports: [ElSelect, ElSelectItem] },
    template: `<div style="display:flex;flex-direction:column;gap:1rem;min-height:18rem;width:100%">
      <el-select [(value)]="value" placeholder="Choose a city" ariaLabel="City">
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
        <el-select-item value="delhi" label="Delhi">Delhi</el-select-item>
      </el-select>
      <el-select [(value)]="disabledValue" disabled placeholder="Disabled" ariaLabel="Disabled city">
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
      </el-select>
    </div>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const combobox = canvas.getByRole('combobox', { name: 'City' });
    const disabled = canvas.getByRole('combobox', { name: 'Disabled city' });

    await step('Pointer: open listbox', async () => {
      await userEvent.click(combobox);
      await expect(combobox).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByRole('listbox')).toBeInTheDocument();
    });

    await step('Keyboard: Escape closes panel', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(combobox).toHaveAttribute('aria-expanded', 'false');
    });

    await step('Keyboard: ArrowDown opens panel', async () => {
      combobox.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(combobox).toHaveAttribute('aria-expanded', 'true');
    });

    await step('Disabled combobox is not operable', async () => {
      await expect(disabled).toBeDisabled();
      const onClick = fn();
      disabled.addEventListener('click', onClick);
      await userEvent.click(disabled);
      await expect(onClick).not.toHaveBeenCalled();
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const panelOf = (root: Element) =>
  root.querySelector('.el-select__panel') as HTMLElement;

/** The list fades in and out; it is off the page once the fade ends. */
export const EnterAndLeave: Story = {
  ...SimpleList,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panel = panelOf(canvasElement);
    await expect(getComputedStyle(panel).display).toBe('none');
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(getComputedStyle(panel).opacity).toBe('1'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(getComputedStyle(panel).pointerEvents).toBe('none'),
    );
    await expect(getComputedStyle(panel).display).toBe('flex');
    await waitFor(() => expect(getComputedStyle(panel).display).toBe('none'));
  },
};

/** The 150 ms fade stays; the movement does not. */
export const ReducedMotion: Story = {
  ...SimpleList,
  decorators: [reducedMotion],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panel = panelOf(canvasElement);
    await expect(getComputedStyle(panel).translate).toMatch(/^(none|0px)/);
    await expect(getComputedStyle(panel).translate).not.toContain('-');
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(getComputedStyle(panel).opacity).toBe('1'));
  },
};
