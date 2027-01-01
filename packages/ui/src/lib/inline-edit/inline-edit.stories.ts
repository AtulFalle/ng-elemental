import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import {
  ElInlineEdit,
  ElInlineEditDisplay,
  ElInlineEditEditor,
} from './inline-edit';

const titleRequired = (value: string) =>
  value.trim() === ''
    ? 'Enter a title.'
    : value.length > 40
      ? `Keep the title to 40 characters (${value.length} now).`
      : null;

const triggerOf = (root: Element) =>
  root.querySelector('.el-inline-edit__trigger') as HTMLButtonElement;
const inputOf = (root: Element) =>
  root.querySelector('.el-inline-edit input') as HTMLInputElement;

const meta: Meta<ElInlineEdit> = {
  title: 'Components/Inline Edit',
  component: ElInlineEdit,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    blur: { control: 'select', options: ['save', 'cancel', 'none'] },
  },
  args: {
    value: 'Q4 pricing review',
    label: 'title',
    size: 'md',
    buttons: false,
    disabled: false,
    blur: 'save',
  },
  render: (args) => ({
    props: { ...args, saves: 0 },
    moduleMetadata: { imports: [ElInlineEdit] },
    template: `
      <div style="max-width: 28rem; font: 1.125rem/1.4 var(--el-font-sans); font-weight: 600">
        <el-inline-edit [(value)]="value" [label]="label" [size]="size" [buttons]="buttons" [disabled]="disabled" [blur]="blur" (saved)="saves = saves + 1" />
      </div>
      <p id="saved" style="font: 0.8125rem var(--el-font-sans)">Saved value: {{ value }} ({{ saves }} saves)</p>
      <button id="elsewhere" type="button">Somewhere else</button>`,
  }),
};

export default meta;
type Story = StoryObj<ElInlineEdit>;

/** A button named "Edit title". Enter saves, and focus goes back to the button. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await expect(trigger).toHaveAccessibleName('Edit title');
    await expect(trigger).toHaveAccessibleDescription('Q4 pricing review');

    await userEvent.click(trigger);
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await expect(inputOf(canvasElement)).toHaveValue('Q4 pricing review');
    await userEvent.clear(inputOf(canvasElement));
    await userEvent.type(inputOf(canvasElement), 'Q1 pricing review{Enter}');

    await waitFor(() => expect(triggerOf(canvasElement)).toHaveFocus());
    await expect(canvasElement.querySelector('#saved')).toHaveTextContent(
      'Saved value: Q1 pricing review (1 saves)',
    );
  },
};

/** Escape drops the draft and returns focus. Space or Enter on the button opens it. */
export const Cancel: Story = {
  play: async ({ canvasElement }) => {
    triggerOf(canvasElement).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await userEvent.type(inputOf(canvasElement), ' draft');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(triggerOf(canvasElement)).toHaveFocus());
    await expect(triggerOf(canvasElement)).toHaveTextContent(
      'Q4 pricing review',
    );
    await expect(canvasElement.querySelector('#saved')).toHaveTextContent(
      '(0 saves)',
    );
  },
};

/** A validator keeps the editor open; the message is announced and tied to the input. */
export const Validation: Story = {
  render: (args) => ({
    props: { ...args, validate: titleRequired, saves: 0 },
    moduleMetadata: { imports: [ElInlineEdit] },
    template: `<div style="max-width: 28rem"><el-inline-edit [(value)]="value" label="title" [validate]="validate" (saved)="saves = saves + 1" /></div>
      <p id="saved">Saved value: {{ value }} ({{ saves }} saves)</p>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(triggerOf(canvasElement));
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await userEvent.clear(inputOf(canvasElement));
    await userEvent.keyboard('{Enter}');

    const alert = canvasElement.querySelector('[role="alert"]') as HTMLElement;
    await expect(alert).toHaveTextContent('Enter a title.');
    await expect(inputOf(canvasElement)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(inputOf(canvasElement)).toHaveAccessibleDescription(
      'Enter a title.',
    );
    await expect(inputOf(canvasElement)).toHaveFocus();
    await expect(canvasElement.querySelector('#saved')).toHaveTextContent(
      '(0 saves)',
    );

    // Typing checks again, so the message clears once the draft is valid.
    await userEvent.type(inputOf(canvasElement), 'Renewals');
    await expect(alert).toHaveTextContent('');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(triggerOf(canvasElement)).toHaveFocus());
    await expect(canvasElement.querySelector('#saved')).toHaveTextContent(
      'Saved value: Renewals (1 saves)',
    );
  },
};

/** Save and Cancel buttons. Moving focus to them does not close the editor. */
export const WithButtons: Story = {
  name: 'With buttons',
  args: { buttons: true },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(triggerOf(canvasElement));
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await userEvent.type(inputOf(canvasElement), ' 2027');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(triggerOf(canvasElement)).toHaveFocus());
    await expect(triggerOf(canvasElement)).toHaveTextContent(
      'Q4 pricing review 2027',
    );
  },
};

/** Clicking elsewhere saves the draft by default and leaves focus where the user clicked. */
export const BlurSaves: Story = {
  name: 'Blur saves',
  play: async ({ canvasElement }) => {
    await userEvent.click(triggerOf(canvasElement));
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await userEvent.type(inputOf(canvasElement), ' (draft)');
    const elsewhere = canvasElement.querySelector('#elsewhere') as HTMLElement;
    await userEvent.click(elsewhere);
    await waitFor(() => expect(triggerOf(canvasElement)).not.toBeNull());
    await expect(triggerOf(canvasElement)).toHaveTextContent(
      'Q4 pricing review (draft)',
    );
    await expect(elsewhere).toHaveFocus();
  },
};

/** With `blur="cancel"`, leaving drops the draft. */
export const BlurCancels: Story = {
  name: 'Blur cancels',
  args: { blur: 'cancel' },
  play: async ({ canvasElement }) => {
    await userEvent.click(triggerOf(canvasElement));
    await waitFor(() => expect(inputOf(canvasElement)).toHaveFocus());
    await userEvent.type(inputOf(canvasElement), ' (draft)');
    await userEvent.click(
      canvasElement.querySelector('#elsewhere') as HTMLElement,
    );
    await waitFor(() => expect(triggerOf(canvasElement)).not.toBeNull());
    await expect(triggerOf(canvasElement)).toHaveTextContent(
      /^\s*Q4 pricing review\s*$/,
    );
  },
};

/** An empty value shows the placeholder in a muted colour. */
export const Empty: Story = {
  args: { value: '', placeholder: 'Add a title' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElInlineEdit] },
    template: `<el-inline-edit [(value)]="value" label="title" [placeholder]="placeholder" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(triggerOf(canvasElement)).toHaveTextContent('Add a title');
    await expect(
      canvasElement.querySelector('.el-inline-edit__value--empty'),
    ).not.toBeNull();
  },
};

/** Disabled: a disabled button that does not open. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(triggerOf(canvasElement)).toBeDisabled();
    await userEvent.click(triggerOf(canvasElement), { pointerEventsCheck: 0 });
    await expect(inputOf(canvasElement)).toBeNull();
  },
};

/** Custom display and editor templates: a status shown as text, edited with a native select. */
export const CustomTemplates: Story = {
  name: 'Custom templates',
  render: () => ({
    props: { status: 'In review' },
    moduleMetadata: {
      imports: [ElInlineEdit, ElInlineEditDisplay, ElInlineEditEditor],
    },
    template: `
      <el-inline-edit [(value)]="status" label="status">
        <ng-template elInlineEditDisplay let-value><strong>Status:</strong> {{ value }}</ng-template>
        <ng-template elInlineEditEditor let-draft let-setValue="setValue">
          <select aria-label="Status" [value]="draft" (change)="setValue($any($event.target).value)">
            <option>Draft</option><option>In review</option><option>Approved</option>
          </select>
        </ng-template>
      </el-inline-edit>
      <p id="status">{{ status }}</p>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(triggerOf(canvasElement)).toHaveTextContent(
      'Status: In review',
    );
    await userEvent.click(triggerOf(canvasElement));
    const select = (await waitFor(() => {
      const el = canvasElement.querySelector('select');
      expect(el).toHaveFocus();
      return el;
    })) as HTMLSelectElement;
    await userEvent.selectOptions(select, 'Approved');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvasElement.querySelector('#status')).toHaveTextContent(
        'Approved',
      ),
    );
  },
};

/** Sizes match the input's, so the row keeps its height when the editor opens. */
export const Sizes: Story = {
  render: () => ({
    props: { a: 'Small', b: 'Medium', c: 'Large' },
    moduleMetadata: { imports: [ElInlineEdit] },
    template: `<div style="display: grid; gap: 0.5rem; max-width: 20rem">
      <el-inline-edit [(value)]="a" size="sm" label="small" />
      <el-inline-edit [(value)]="b" label="medium" />
      <el-inline-edit [(value)]="c" size="lg" label="large" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const heights = Array.from(
      canvasElement.querySelectorAll('.el-inline-edit__trigger'),
    ).map((el) => el.getBoundingClientRect().height);
    await expect(heights).toEqual([32, 40, 48]);
  },
};
