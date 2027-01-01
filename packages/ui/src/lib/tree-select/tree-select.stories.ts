import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import type { ElTreeNode } from '../tree/tree';
import { ElTreeSelect, type ElTreeSelectLoader } from './tree-select';
import { filterTreeNodes } from './tree-select-utils';

/** Sample data: sales regions of a fictional company. */
const REGIONS: ElTreeNode[] = [
  {
    id: 'europe',
    label: 'Europe',
    children: [
      {
        id: 'nordics',
        label: 'Nordics',
        children: [
          { id: 'sweden', label: 'Sweden' },
          { id: 'norway', label: 'Norway' },
          { id: 'finland', label: 'Finland' },
        ],
      },
      {
        id: 'dach',
        label: 'DACH',
        children: [
          { id: 'germany', label: 'Germany' },
          { id: 'austria', label: 'Austria' },
          { id: 'switzerland', label: 'Switzerland' },
        ],
      },
    ],
  },
  {
    id: 'americas',
    label: 'Americas',
    children: [
      { id: 'canada', label: 'Canada' },
      { id: 'mexico', label: 'Mexico' },
      { id: 'brazil', label: 'Brazil', disabled: true },
    ],
  },
];

const meta: Meta<ElTreeSelect> = {
  title: 'Components/Tree Select',
  component: ElTreeSelect,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    size: 'md',
    multiple: false,
    searchable: true,
    disabled: false,
  },
  render: (args) => ({
    props: { ...args, nodes: REGIONS },
    template: `
      <div style="max-width: 20rem; min-height: 24rem">
        <el-tree-select
          [nodes]="nodes"
          [size]="size"
          [multiple]="multiple"
          [searchable]="searchable"
          [disabled]="disabled"
          ariaLabel="Region"
          placeholder="Choose a region"
          searchPlaceholder="Search regions"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElTreeSelect>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Region' });
    await step('Opening focuses the search field', async () => {
      await userEvent.click(trigger);
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await waitFor(() =>
        expect(canvas.getByRole('searchbox', { name: 'Search regions' })).toHaveFocus(),
      );
    });
    await step('Picking a node sets the value and closes the list', async () => {
      await userEvent.click(canvas.getByRole('treeitem', { name: /Americas/ }));
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveTextContent('Americas');
      await expect(trigger).toHaveFocus();
    });
  },
};

@Component({
  selector: 'el-tree-select-multiple-story',
  imports: [ElTreeSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 26rem">
      <el-tree-select
        [nodes]="nodes"
        [(value)]="picked"
        [(expanded)]="open"
        multiple
        ariaLabel="Regions"
        placeholder="Choose regions"
        searchPlaceholder="Search regions"
      />
      <output data-testid="value">{{ joined() }}</output>
    </div>
  `,
})
class MultipleStory {
  readonly nodes = REGIONS;
  readonly picked = signal<string | string[]>(['sweden', 'norway']);
  readonly open = signal<string[]>(['europe', 'nordics']);
  joined(): string {
    const value = this.picked();
    return Array.isArray(value) ? value.join(',') : value;
  }
}

export const Multiple: Story = {
  render: () => ({
    moduleMetadata: { imports: [MultipleStory] },
    template: `<el-tree-select-multiple-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Regions' });
    const output = canvas.getByTestId('value');
    await step('Selected values show as chips', async () => {
      await expect(canvas.getByRole('button', { name: 'Remove Sweden' })).toBeVisible();
      await expect(canvas.getByRole('button', { name: 'Remove Norway' })).toBeVisible();
      await expect(trigger).toHaveTextContent('2 selected');
    });
    await step('Europe is partly checked', async () => {
      await userEvent.click(trigger);
      await expect(canvas.getByRole('treeitem', { name: /^Europe/ })).toHaveAttribute(
        'aria-checked',
        'mixed',
      );
    });
    await step('Checking the last child checks the parent', async () => {
      await userEvent.click(canvas.getByRole('treeitem', { name: /Finland/ }));
      await expect(output).toHaveTextContent('nordics');
      await expect(canvas.getByRole('treeitem', { name: /^Nordics/ })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });
    await step('Removing a chip unchecks it', async () => {
      await userEvent.keyboard('{Escape}');
      await userEvent.click(canvas.getByRole('button', { name: 'Remove Nordics' }));
      await expect(output).toHaveTextContent('');
      await expect(trigger).toHaveTextContent('Choose regions');
    });
  },
};

export const Search: Story = {
  args: { multiple: true },
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Region' }));
    const search = canvas.getByRole('searchbox', { name: 'Search regions' });
    await step('Typing filters to matches and opens their parents', async () => {
      await userEvent.type(search, 'nor');
      await waitFor(() =>
        expect(canvas.getByRole('treeitem', { name: /Norway/ })).toBeVisible(),
      );
      await expect(canvas.queryByRole('treeitem', { name: /Sweden/ })).toBeNull();
      await expect(canvas.queryByRole('treeitem', { name: /Americas/ })).toBeNull();
      await expect(canvas.getByRole('status')).toHaveTextContent('2 matches');
    });
    await step('Checking a match while filtered leaves its hidden siblings alone', async () => {
      await userEvent.click(canvas.getByRole('treeitem', { name: /Norway/ }));
      await expect(canvas.getByRole('treeitem', { name: /^Nordics/ })).toHaveAttribute(
        'aria-checked',
        'mixed',
      );
    });
    await step('ArrowDown moves from the search field into the tree', async () => {
      search.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(canvas.getByRole('treeitem', { name: /^Europe/ })).toHaveFocus();
    });
    await step('No match shows the empty text', async () => {
      await userEvent.clear(search);
      await userEvent.type(search, 'atlantis');
      await expect(canvas.getAllByText('No matches').length).toBeGreaterThan(0);
    });
  },
};

const lazyLoader: ElTreeSelectLoader = (node) =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          ['North', 'South'].map((part) => ({
            id: `${node.id}-${part.toLowerCase()}`,
            label: `${node.label} ${part}`,
          })),
        ),
      300,
    ),
  );

export const LazyChildren: Story = {
  render: () => ({
    props: {
      nodes: [
        { id: 'warehouse-a', label: 'Warehouse A', hasChildren: true },
        { id: 'warehouse-b', label: 'Warehouse B', hasChildren: true },
      ] satisfies ElTreeNode[],
      loader: lazyLoader,
    },
    template: `
      <div style="max-width: 20rem; min-height: 18rem">
        <el-tree-select [nodes]="nodes" [loader]="loader" ariaLabel="Location" placeholder="Choose a location" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Location' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Expand Warehouse A' }));
    await waitFor(
      () => expect(canvas.getByRole('treeitem', { name: /Warehouse A North/ })).toBeVisible(),
      { timeout: 3000 },
    );
  },
};

export const Keyboard: Story = {
  args: { searchable: false },
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Region' });
    trigger.focus();
    await step('ArrowDown opens the list and focuses the first node', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() =>
        expect(canvas.getByRole('treeitem', { name: /^Europe/ })).toHaveFocus(),
      );
    });
    await step('Arrows walk the tree, Enter picks', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowDown}{ArrowRight}{ArrowDown}{Enter}');
      await expect(trigger).toHaveTextContent('Sweden');
      await expect(trigger).toHaveFocus();
    });
    await step('Reopening shows the selection, Escape closes', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() =>
        expect(canvas.getByRole('treeitem', { name: /Sweden/ })).toHaveFocus(),
      );
      await expect(canvas.getByRole('treeitem', { name: /Sweden/ })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await userEvent.keyboard('{Escape}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveFocus();
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Region' })).toBeDisabled();
  },
};

@Component({
  selector: 'el-tree-select-forms-story',
  imports: [ElTreeSelect, FormField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      (submit)="$event.preventDefault(); submitted.set(true)"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 26rem"
    >
      <el-tree-select
        [formField]="territory.region"
        [nodes]="nodes"
        ariaLabel="Territory"
        placeholder="Choose a territory"
      />
      <el-tree-select
        [formControl]="coverage"
        [nodes]="nodes"
        multiple
        ariaLabel="Coverage"
        placeholder="Choose coverage"
      />
      <button type="submit">Save</button>
      <output data-testid="signal">{{ model().region }}|{{ territory.region().invalid() }}</output>
      <output data-testid="reactive">{{ coverageText() }}</output>
    </form>
  `,
})
class FormsStory {
  readonly nodes = REGIONS;
  readonly submitted = signal(false);
  readonly model = signal({ region: '' });
  readonly territory = form(this.model, (path) => {
    required(path.region, { message: 'Choose a territory' });
  });
  readonly coverage = new FormControl<string[]>(['canada']);
  readonly coverageText = signal('canada');
  constructor() {
    this.coverage.valueChanges.subscribe((value) =>
      this.coverageText.set((value ?? []).join(',')),
    );
  }
}

export const Forms: Story = {
  render: () => ({
    moduleMetadata: { imports: [FormsStory] },
    template: `<el-tree-select-forms-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('Signal forms: required until a node is picked', async () => {
      await expect(canvas.getByTestId('signal')).toHaveTextContent('|true');
      await userEvent.click(canvas.getByRole('combobox', { name: 'Territory' }));
      await userEvent.click(canvas.getAllByRole('treeitem', { name: /Americas/ })[0]);
      await expect(canvas.getByTestId('signal')).toHaveTextContent('americas|false');
    });
    await step('Reactive forms: the initial value shows as a chip', async () => {
      await expect(canvas.getByRole('button', { name: 'Remove Canada' })).toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Remove Canada' }));
      await expect(canvas.getByTestId('reactive')).toHaveTextContent('');
    });
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Region' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByRole('tree')).toBeVisible());
  },
};

export const FilterHelper: Story = {
  name: 'filterTreeNodes helper',
  render: () => ({ template: `<p>filterTreeNodes keeps matches and the path to them.</p>` }),
  play: async () => {
    const result = filterTreeNodes(REGIONS, 'SWE');
    await expect(result.matches).toBe(1);
    await expect(result.expand).toEqual(['nordics', 'europe']);
    await expect(result.nodes[0].children?.[0].children?.map((n) => n.id)).toEqual(['sweden']);
  },
};
