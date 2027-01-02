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
import { AREAS, cascaderMeta } from './cascader.story-shared';

const meta: Meta<ElCascader> = {
  ...cascaderMeta,
  title: 'Components/Cascader/Loading, layout and forms',
};

export default meta;
type Story = StoryObj<ElCascader>;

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
