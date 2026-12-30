import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElCascader, type ElCascaderLoader } from './cascader';
import { searchCascaderPaths, type ElCascaderOption } from './cascader-utils';

/** Sample data: delivery areas of a fictional courier. */
const AREAS: ElCascaderOption[] = [
  {
    id: 'se',
    label: 'Sweden',
    children: [
      {
        id: 'se-ab',
        label: 'Stockholm län',
        children: [
          { id: 'stockholm', label: 'Stockholm' },
          { id: 'sodertalje', label: 'Södertälje' },
        ],
      },
      {
        id: 'se-o',
        label: 'Västra Götaland',
        children: [
          { id: 'goteborg', label: 'Göteborg' },
          { id: 'boras', label: 'Borås' },
          { id: 'trollhattan', label: 'Trollhättan' },
        ],
      },
      {
        id: 'se-m',
        label: 'Skåne',
        children: [
          { id: 'malmo', label: 'Malmö' },
          { id: 'lund', label: 'Lund', disabled: true },
        ],
      },
    ],
  },
  {
    id: 'no',
    label: 'Norway',
    children: [
      { id: 'oslo', label: 'Oslo' },
      { id: 'bergen', label: 'Bergen' },
    ],
  },
  {
    id: 'dk',
    label: 'Denmark',
    children: [
      { id: 'copenhagen', label: 'Copenhagen' },
      { id: 'aarhus', label: 'Aarhus' },
    ],
  },
];

const meta: Meta<ElCascader> = {
  title: 'Components/Cascader',
  component: ElCascader,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  args: {
    size: 'md',
    multiple: false,
    searchable: true,
    disabled: false,
    error: false,
  },
  render: (args) => ({
    props: { ...args, options: AREAS },
    template: `
      <div style="max-width: 36rem; min-height: 24rem">
        <el-cascader
          [options]="options"
          [size]="size"
          [multiple]="multiple"
          [searchable]="searchable"
          [disabled]="disabled"
          [error]="error"
          ariaLabel="Delivery area"
          placeholder="Choose an area"
          searchPlaceholder="Search areas"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElCascader>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    await step(
      'Opening focuses the search field and shows the first column',
      async () => {
        await userEvent.click(trigger);
        await expect(trigger).toHaveAttribute('aria-expanded', 'true');
        await waitFor(() =>
          expect(
            canvas.getByRole('searchbox', { name: 'Search areas' }),
          ).toHaveFocus(),
        );
        await expect(canvas.getAllByRole('listbox')).toHaveLength(1);
      },
    );
    await step('Picking a parent opens the next column', async () => {
      await userEvent.click(canvas.getByRole('option', { name: /^Sweden/ }));
      await waitFor(() =>
        expect(canvas.getByRole('listbox', { name: 'Sweden' })).toBeVisible(),
      );
      await expect(
        canvas.getByRole('option', { name: /^Sweden/ }),
      ).toHaveAttribute('aria-selected', 'true');
      await userEvent.click(
        canvas.getByRole('option', { name: /^Västra Götaland/ }),
      );
      await expect(canvas.getAllByRole('listbox')).toHaveLength(3);
    });
    await step(
      'Picking a leaf sets the path, announces it and closes',
      async () => {
        await userEvent.click(canvas.getByRole('option', { name: 'Göteborg' }));
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await expect(trigger).toHaveTextContent(
          'Sweden / Västra Götaland / Göteborg',
        );
        await expect(trigger).toHaveFocus();
        await expect(
          canvas.getByText('Selected Sweden / Västra Götaland / Göteborg'),
        ).toBeInTheDocument();
      },
    );
    await step('Reopening shows the columns of the picked path', async () => {
      await userEvent.click(trigger);
      await expect(canvas.getAllByRole('listbox')).toHaveLength(3);
    });
    await step(
      'ArrowDown in the search field moves into the deepest column',
      async () => {
        await waitFor(() =>
          expect(
            canvas.getByRole('searchbox', { name: 'Search areas' }),
          ).toHaveFocus(),
        );
        await userEvent.keyboard('{ArrowDown}');
        await expect(
          canvas.getByRole('option', { name: 'Göteborg' }),
        ).toHaveFocus();
      },
    );
    await step(
      'Tab moves between columns and keeps the list open',
      async () => {
        await userEvent.tab({ shift: true });
        await expect(
          canvas.getByRole('option', { name: /^Västra Götaland/ }),
        ).toHaveFocus();
        await expect(trigger).toHaveAttribute('aria-expanded', 'true');
        await expect(
          canvas.getByRole('option', { name: 'Göteborg' }),
        ).toHaveAttribute('aria-selected', 'true');
      },
    );
  },
};

export const Keyboard: Story = {
  args: { searchable: false },
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    trigger.focus();
    await step(
      'ArrowDown opens the list and focuses the first option',
      async () => {
        await userEvent.keyboard('{ArrowDown}');
        await waitFor(() =>
          expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus(),
        );
      },
    );
    await step('ArrowDown and End move within a column', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(
        canvas.getByRole('option', { name: /^Norway/ }),
      ).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(
        canvas.getByRole('option', { name: /^Denmark/ }),
      ).toHaveFocus();
      await userEvent.keyboard('{Home}');
    });
    await step(
      'ArrowRight opens a parent and moves into its column',
      async () => {
        await userEvent.keyboard('{ArrowRight}');
        await waitFor(() =>
          expect(
            canvas.getByRole('option', { name: /^Stockholm län/ }),
          ).toHaveFocus(),
        );
        await userEvent.keyboard('{ArrowDown}{ArrowRight}');
        await waitFor(() =>
          expect(
            canvas.getByRole('option', { name: 'Göteborg' }),
          ).toHaveFocus(),
        );
      },
    );
    await step('ArrowLeft goes back to the opened parent', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(
        canvas.getByRole('option', { name: /^Västra Götaland/ }),
      ).toHaveFocus();
      await expect(canvas.getAllByRole('listbox')).toHaveLength(3);
    });
    await step(
      'Enter picks a leaf and returns focus to the field',
      async () => {
        await userEvent.keyboard('{ArrowRight}{ArrowDown}{Enter}');
        await expect(trigger).toHaveTextContent(
          'Sweden / Västra Götaland / Borås',
        );
        await expect(trigger).toHaveFocus();
      },
    );
    await step('Escape closes without a change', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() =>
        expect(canvas.getByRole('option', { name: 'Borås' })).toHaveFocus(),
      );
      await userEvent.keyboard('{ArrowUp}{Escape}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveTextContent('Borås');
    });
  },
};

export const Search: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    await userEvent.click(trigger);
    const search = canvas.getByRole('searchbox', { name: 'Search areas' });
    await step('Typing lists the full path of every match', async () => {
      await userEvent.type(search, 'göta');
      await waitFor(() =>
        expect(
          canvas.getByRole('option', {
            name: 'Sweden / Västra Götaland / Göteborg',
          }),
        ).toBeVisible(),
      );
      await expect(
        canvas.getByRole('option', {
          name: 'Sweden / Västra Götaland / Borås',
        }),
      ).toBeVisible();
      await expect(canvas.getByText('3 matches')).toBeInTheDocument();
    });
    await step('ArrowDown moves into the results, Enter picks', async () => {
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      await expect(trigger).toHaveTextContent(
        'Sweden / Västra Götaland / Borås',
      );
    });
    await step('No match shows the empty text', async () => {
      await userEvent.click(trigger);
      await userEvent.type(
        canvas.getByRole('searchbox', { name: 'Search areas' }),
        'atlantis',
      );
      await expect(canvas.getAllByText('No matches').length).toBeGreaterThan(0);
    });
  },
};

@Component({
  selector: 'el-cascader-multiple-story',
  imports: [ElCascader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      style="display: grid; gap: 0.75rem; max-width: 36rem; min-height: 26rem"
    >
      <el-cascader
        [options]="options"
        [(value)]="picked"
        multiple
        ariaLabel="Delivery areas"
        placeholder="Choose areas"
        searchPlaceholder="Search areas"
      />
      <output data-testid="value">{{ joined() }}</output>
    </div>
  `,
})
class MultipleStory {
  readonly options = AREAS;
  readonly picked = signal<string | string[]>(['oslo']);
  joined(): string {
    const value = this.picked();
    return Array.isArray(value) ? value.join(',') : value;
  }
}

export const Multiple: Story = {
  render: () => ({
    moduleMetadata: { imports: [MultipleStory] },
    template: `<el-cascader-multiple-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery areas' });
    const output = canvas.getByTestId('value');
    await step('Picks show as chips', async () => {
      await expect(
        canvas.getByRole('button', { name: 'Remove Norway / Oslo' }),
      ).toBeVisible();
      await expect(trigger).toHaveTextContent('1 selected');
    });
    await step('Parents count the picks under them', async () => {
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(
          canvas.getByRole('option', { name: /^Norway.*1 picked/ }),
        ).toBeVisible(),
      );
    });
    await step('Picking leaves adds them and keeps the list open', async () => {
      await userEvent.click(canvas.getByRole('option', { name: /^Denmark/ }));
      await userEvent.click(canvas.getByRole('option', { name: 'Aarhus' }));
      await expect(output).toHaveTextContent('oslo,aarhus');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(
        canvas.getByRole('option', { name: 'Aarhus' }),
      ).toHaveAttribute('aria-selected', 'true');
      await expect(
        canvas.getByText('Added Denmark / Aarhus'),
      ).toBeInTheDocument();
    });
    await step('Picking again removes', async () => {
      await userEvent.click(canvas.getByRole('option', { name: 'Aarhus' }));
      await expect(output).toHaveTextContent('oslo');
    });
    await step('Removing a chip removes the pick', async () => {
      await userEvent.keyboard('{Escape}');
      await userEvent.click(
        canvas.getByRole('button', { name: 'Remove Norway / Oslo' }),
      );
      await expect(output).toHaveTextContent('');
      await expect(trigger).toHaveTextContent('Choose areas');
    });
  },
};

const lazyLoader: ElCascaderLoader = (option) =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          ['North', 'South'].map((part) => ({
            id: `${option.id}-${part.toLowerCase()}`,
            label: `${option.label} ${part}`,
          })),
        ),
      300,
    ),
  );

export const LazyChildren: Story = {
  render: () => ({
    props: {
      options: [
        { id: 'warehouse-a', label: 'Warehouse A', hasChildren: true },
        { id: 'warehouse-b', label: 'Warehouse B', hasChildren: true },
      ] satisfies ElCascaderOption[],
      loader: lazyLoader,
    },
    template: `
      <div style="max-width: 36rem; min-height: 18rem">
        <el-cascader [options]="options" [loader]="loader" [searchable]="false" ariaLabel="Location" placeholder="Choose a location" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Location' }));
    await step('The new column is busy while the loader runs', async () => {
      await userEvent.click(
        canvas.getByRole('option', { name: /^Warehouse A/ }),
      );
      await expect(
        canvas.getByRole('listbox', { name: 'Warehouse A' }),
      ).toHaveAttribute('aria-busy', 'true');
    });
    await step('Loaded children fill the column', async () => {
      await waitFor(
        () =>
          expect(
            canvas.getByRole('option', { name: 'Warehouse A North' }),
          ).toBeVisible(),
        { timeout: 3000 },
      );
      await expect(
        canvas.getByRole('listbox', { name: 'Warehouse A' }),
      ).not.toHaveAttribute('aria-busy');
    });
  },
};

export const Compact: Story = {
  name: 'Compact (narrow container)',
  args: { searchable: false },
  render: (args) => ({
    props: { ...args, options: AREAS },
    template: `
      <div style="width: 18rem; min-height: 22rem">
        <el-cascader [options]="options" [searchable]="searchable" ariaLabel="Delivery area" placeholder="Choose an area" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    await step('Below 480 px the columns become one list', async () => {
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus(),
      );
      await userEvent.keyboard('{Enter}');
      await waitFor(() =>
        expect(
          canvas.getByRole('option', { name: /^Stockholm län/ }),
        ).toHaveFocus(),
      );
      await expect(canvas.getAllByRole('listbox')).toHaveLength(1);
      await expect(
        canvas.queryByRole('option', { name: /^Norway/ }),
      ).toBeNull();
    });
    await step('Back returns to the parent list', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Back to Delivery area' }),
      );
      await waitFor(() =>
        expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus(),
      );
      await expect(
        canvas.queryByRole('button', { name: /Back to/ }),
      ).toBeNull();
    });
    await step('ArrowLeft goes back too', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() =>
        expect(
          canvas.getByRole('option', { name: /^Stockholm län/ }),
        ).toHaveFocus(),
      );
      await userEvent.keyboard('{ArrowLeft}');
      await waitFor(() =>
        expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus(),
      );
    });
  },
};

export const RightToLeft: Story = {
  args: { searchable: false },
  render: (args) => ({
    props: { ...args, options: AREAS },
    template: `
      <div dir="rtl" style="max-width: 36rem; min-height: 22rem">
        <el-cascader [options]="options" [searchable]="searchable" ariaLabel="Delivery area" placeholder="Choose an area" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('combobox', { name: 'Delivery area' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() =>
      expect(
        canvas.getByRole('option', { name: /^Stockholm län/ }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('option', { name: /^Sweden/ })).toHaveFocus();
  },
};

export const DisabledOption: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole('option', { name: /^Sweden/ }));
    await userEvent.click(canvas.getByRole('option', { name: /^Skåne/ }));
    const lund = canvas.getByRole('option', { name: 'Lund' });
    await expect(lund).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(lund);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveTextContent('Choose an area');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('combobox', { name: 'Delivery area' }),
    ).toBeDisabled();
  },
};

export const ErrorState: Story = {
  args: { error: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('combobox', { name: 'Delivery area' }),
    ).toHaveAttribute('aria-invalid', 'true');
  },
};

@Component({
  selector: 'el-cascader-forms-story',
  imports: [ElCascader, FormField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      (submit)="$event.preventDefault()"
      style="display: grid; gap: 0.75rem; max-width: 36rem; min-height: 26rem"
    >
      <el-cascader
        [formField]="delivery.area"
        [options]="options"
        [searchable]="false"
        ariaLabel="Area"
        placeholder="Choose an area"
      />
      <el-cascader
        [formControl]="extra"
        [options]="options"
        multiple
        ariaLabel="Extra areas"
        placeholder="Choose extra areas"
      />
      <output data-testid="signal"
        >{{ model().area }}|{{ delivery.area().invalid() }}</output
      >
      <output data-testid="reactive">{{ extraText() }}</output>
    </form>
  `,
})
class FormsStory {
  readonly options = AREAS;
  readonly model = signal({ area: '' });
  readonly delivery = form(this.model, (path) => {
    required(path.area, { message: 'Choose an area' });
  });
  readonly extra = new FormControl<string[]>(['bergen']);
  readonly extraText = signal('bergen');
  constructor() {
    this.extra.valueChanges.subscribe((value) =>
      this.extraText.set((value ?? []).join(',')),
    );
  }
}

export const Forms: Story = {
  render: () => ({
    moduleMetadata: { imports: [FormsStory] },
    template: `<el-cascader-forms-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('Signal forms: required until a leaf is picked', async () => {
      await expect(canvas.getByTestId('signal')).toHaveTextContent('|true');
      await userEvent.click(canvas.getByRole('combobox', { name: 'Area' }));
      await userEvent.click(canvas.getByRole('option', { name: /^Norway/ }));
      await userEvent.click(canvas.getByRole('option', { name: 'Oslo' }));
      await expect(canvas.getByTestId('signal')).toHaveTextContent(
        'oslo|false',
      );
    });
    await step(
      'Reactive forms: the initial value shows as a chip',
      async () => {
        const chip = canvas.getByRole('button', {
          name: 'Remove Norway / Bergen',
        });
        await expect(chip).toBeVisible();
        await userEvent.click(chip);
        await expect(canvas.getByTestId('reactive')).toHaveTextContent('');
      },
    );
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Delivery area' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(
        canvas.getByRole('listbox', { name: 'Delivery area' }),
      ).toBeVisible(),
    );
  },
};

export const SearchHelper: Story = {
  name: 'searchCascaderPaths helper',
  render: () => ({
    template: `<p>searchCascaderPaths lists the leaves whose path matches.</p>`,
  }),
  play: async () => {
    const byCity = searchCascaderPaths(AREAS, 'MALM');
    await expect(byCity.map((path) => path.id)).toEqual(['malmo']);
    const byRegion = searchCascaderPaths(AREAS, 'skåne');
    await expect(byRegion.map((path) => path.id)).toEqual(['malmo', 'lund']);
    await expect(byRegion[1].disabled).toBe(true);
    await expect(searchCascaderPaths(AREAS, '  ')).toEqual([]);
  },
};
