import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, minLength } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElField } from '../field/field';
import { ElTagInput, type ElTagValidator } from './tag-input';

interface TagArgs {
  value: string[];
  max: number;
  allowDuplicates: boolean;
  placeholder: string;
  disabled: boolean;
  readOnly: boolean;
  error: boolean;
  valueChange: (value: string[]) => void;
  added: (tag: string) => void;
  removed: (tag: string) => void;
  rejected: (event: unknown) => void;
}

const tagTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.el-tag-input__tag')).map(
    (t) => t.textContent?.replace(/\s+/g, ' ').trim() ?? '',
  );
const tagButton = (root: HTMLElement, index: number) =>
  root
    .querySelectorAll('.el-tag-input__tag')
    [index].querySelector('button') as HTMLButtonElement;
const live = (root: HTMLElement) =>
  root.querySelector('[aria-live]') as HTMLElement;

const meta: Meta<TagArgs> = {
  title: 'Components/Tag Input',
  args: {
    value: ['design', 'angular'],
    max: 0,
    allowDuplicates: false,
    placeholder: 'Add a skill',
    disabled: false,
    readOnly: false,
    error: false,
    valueChange: fn(),
    added: fn(),
    removed: fn(),
    rejected: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElTagInput] },
    template: `<div style="max-width: 28rem">
      <el-tag-input ariaLabel="Skills" [value]="value" [max]="max"
        [allowDuplicates]="allowDuplicates" [placeholder]="placeholder"
        [disabled]="disabled" [readOnly]="readOnly" [error]="error"
        (valueChange)="valueChange($event)" (added)="added($event)"
        (removed)="removed($event)" (rejected)="rejected($event)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<TagArgs>;

/** Enter and a comma add a tag; Backspace in the empty box removes the last one. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Skills' });
    await expect(tagTexts(canvasElement)).toEqual(['design', 'angular']);
    await expect(input).toHaveAccessibleDescription(
      /Press Enter or comma to add/,
    );

    await userEvent.click(input);
    await userEvent.keyboard('typescript{Enter}');
    await expect(args.valueChange).toHaveBeenLastCalledWith([
      'design',
      'angular',
      'typescript',
    ]);
    await expect(args.added).toHaveBeenCalledWith('typescript');
    await expect(input).toHaveValue('');
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent('typescript added'),
    );

    await userEvent.keyboard('rxjs, css');
    await expect(tagTexts(canvasElement)).toEqual([
      'design',
      'angular',
      'typescript',
      'rxjs',
    ]);
    // The text after the last comma stays in the box until the next one.
    await expect(input).toHaveValue('css');

    await userEvent.clear(input);
    await userEvent.keyboard('{Backspace}');
    await expect(args.removed).toHaveBeenCalledWith('rxjs');
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent('rxjs removed'),
    );
  },
};

/** A pasted list becomes one tag per line or comma. */
export const Paste: Story = {
  args: { value: [], placeholder: 'Add recipients' },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Skills' });
    await userEvent.click(input);
    await userEvent.paste('ana@acme.io, li@acme.io\nsam@acme.io');
    await expect(args.valueChange).toHaveBeenLastCalledWith([
      'ana@acme.io',
      'li@acme.io',
      'sam@acme.io',
    ]);
    await expect(input).toHaveValue('');
  },
};

/** The arrow keys move between tags and Delete removes the focused one. */
export const Keyboard: Story = {
  args: { value: ['design', 'angular', 'css'] },
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Skills' });
    // The tags are not tab stops: the field is one stop.
    await expect(tagButton(canvasElement, 0)).toHaveAttribute('tabindex', '-1');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowLeft}');
    await expect(tagButton(canvasElement, 2)).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(tagButton(canvasElement, 1)).toHaveFocus();
    await userEvent.keyboard('{Delete}');
    await expect(args.removed).toHaveBeenCalledWith('angular');
    await expect(tagTexts(canvasElement)).toEqual(['design', 'css']);
    // Focus stays on the tag that moved into place.
    await waitFor(() => expect(tagButton(canvasElement, 1)).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(tagButton(canvasElement, 0)).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(input).toHaveFocus();
  },
};

/** Duplicates and a full list are refused and read out; the text stays in the box. */
export const Limits: Story = {
  args: { value: ['design', 'angular'], max: 3 },
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Skills' });
    await userEvent.click(input);
    await userEvent.keyboard('Design{Enter}');
    await expect(args.rejected).toHaveBeenLastCalledWith(
      expect.objectContaining({ tag: 'Design', reason: 'duplicate' }),
    );
    await expect(input).toHaveValue('Design');
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent('Design is already added'),
    );

    await userEvent.clear(input);
    await userEvent.keyboard('css{Enter}go{Enter}');
    await expect(args.rejected).toHaveBeenLastCalledWith(
      expect.objectContaining({ tag: 'go', reason: 'max' }),
    );
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent('You can add up to 3'),
    );
    await expect(canvasElement.querySelector('el-tag-input')).toHaveClass(
      'el-tag-input--full',
    );
  },
};

const workEmail: ElTagValidator = (tag) =>
  /^[^@\s]+@acme\.io$/i.test(tag) || `${tag} is not an acme.io address`;

/** `validate` checks each tag; its reason is read out and the tag stays in the box. */
export const Validate: Story = {
  render: (args) => ({
    props: { ...args, workEmail },
    moduleMetadata: { imports: [ElTagInput] },
    template: `<div style="max-width: 28rem">
      <el-tag-input ariaLabel="Invite by email" placeholder="name@acme.io"
        [validate]="workEmail" (valueChange)="valueChange($event)"
        (rejected)="rejected($event)" />
    </div>`,
  }),
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Invite by email' });
    await userEvent.click(input);
    await userEvent.keyboard('ana@gmail.com{Enter}');
    await expect(args.rejected).toHaveBeenLastCalledWith(
      expect.objectContaining({ reason: 'invalid' }),
    );
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        'ana@gmail.com is not an acme.io address',
      ),
    );
    await userEvent.clear(input);
    await userEvent.keyboard('ana@acme.io{Enter}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(['ana@acme.io']);
  },
};

const labels = [
  'bug',
  'documentation',
  'design',
  'performance',
  'accessibility',
  'security',
  'good first issue',
];

/** Suggestions open as you type; the arrow keys pick one and Enter adds it. */
export const Suggestions: Story = {
  render: (args) => ({
    props: { ...args, labels },
    moduleMetadata: { imports: [ElTagInput] },
    template: `<div style="max-width: 28rem; min-height: 18rem">
      <el-tag-input ariaLabel="Labels" placeholder="Add a label"
        [suggestions]="labels" [value]="['bug']"
        (valueChange)="valueChange($event)" />
    </div>`,
  }),
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Labels' });
    await userEvent.click(input);
    await userEvent.keyboard('de');
    const listbox = canvas.getByRole('listbox');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    // "bug" is a tag already, so it is not offered.
    await expect(
      canvas.getAllByRole('option').map((o) => o.textContent?.trim()),
    ).toEqual(['design']);
    await userEvent.clear(input);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(input).toHaveAttribute(
      'aria-activedescendant',
      canvas.getAllByRole('option')[1].id,
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(['bug', 'design']);
    await userEvent.keyboard('{Escape}');
    await expect(listbox).not.toBeVisible();
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  args: { readOnly: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Skills' }),
    ).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('button', { name: /Remove/ })).toBeNull();
    await expect(tagTexts(canvasElement)).toEqual(['design', 'angular']);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Skills' }),
    ).toBeDisabled();
    await expect(tagButton(canvasElement, 0)).toBeDisabled();
    await expect(canvas.queryByRole('button', { name: /Remove/ })).toBeNull();
  },
};

@Component({
  selector: 'el-tag-signal-form-story',
  imports: [ElTagInput, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form
    novalidate
    (submit)="$event.preventDefault(); issue().markAsTouched()"
    style="display: grid; gap: 0.75rem; max-width: 28rem"
  >
    <el-field
      label="Labels"
      description="At least one, so the issue can be triaged."
    >
      <el-tag-input [formField]="issue.labels" placeholder="Add a label" />
    </el-field>
    <button type="submit" style="justify-self: start">Create issue</button>
    <output data-testid="labels">{{ model().labels.join(' | ') }}</output>
  </form>`,
})
class SignalFormStory {
  readonly model = signal<{ labels: string[] }>({ labels: [] });
  readonly issue = form(this.model, (path) => {
    minLength(path.labels, 1, { message: 'Add at least one label.' });
  });
}

/** With signal forms, the field label names the input and errors show under it. */
export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-tag-signal-form-story />`,
  }),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Labels' });
    await userEvent.click(canvas.getByRole('button', { name: 'Create issue' }));
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    await expect(canvas.getByText('Add at least one label.')).toBeVisible();
    await userEvent.type(input, 'bug{Enter}');
    await expect(canvas.getByTestId('labels')).toHaveTextContent('bug');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    moduleMetadata: { imports: [ElTagInput] },
    template: `<div dir="rtl" style="width: 288px">
      <el-tag-input ariaLabel="المهارات"
        [value]="['تصميم', 'Angular', 'إمكانية الوصول للجميع في كل مكان']" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-tag-input') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    await expect(host.scrollWidth).toBeLessThanOrEqual(288);
    const input = canvasElement.querySelector(
      '.el-tag-input__control',
    ) as HTMLInputElement;
    await userEvent.click(input);
    // In right-to-left text the tags are to the right, so ArrowRight reaches them.
    await userEvent.keyboard('{ArrowRight}');
    await expect(tagButton(canvasElement, 2)).toHaveFocus();
  },
};

@Component({
  selector: 'el-tag-reactive-form-story',
  imports: [ElTagInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; max-width: 28rem; justify-items: start">
    <el-tag-input ariaLabel="Recipients" placeholder="Add an address" [formControl]="recipients" />
    <button type="button" (click)="recipients.markAsTouched()">Send</button>
    <button type="button" (click)="recipients.setValue(['ops@example.com'])">Use the ops list</button>
    <button type="button" (click)="recipients.reset()">Reset</button>
    <button type="button" (click)="recipients.disable()">Lock</button>
    <output data-testid="value">{{ recipients.value.join(' | ') }}</output>
  </div>`,
})
class ReactiveFormStory {
  readonly recipients = new FormControl<string[]>([], {
    nonNullable: true,
    validators: Validators.required,
  });
}

/** With a reactive `FormControl`: value both ways, errors once touched, reset and disable. */
export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-tag-reactive-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Recipients' });

    await step('Adding a tag reaches the control and setValue reaches the tags', async () => {
      await userEvent.type(input, 'ana@example.com{Enter}');
      await waitFor(() => expect(canvas.getByTestId('value')).toHaveTextContent('ana@example.com'));
      await userEvent.click(canvas.getByRole('button', { name: 'Use the ops list' }));
      await waitFor(() => expect(canvas.getByText('ops@example.com', { selector: ':not(output)' })).toBeVisible());
    });

    await step('The error shows once touched and reset clears it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
    });

    await step('disable() disables the input', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(input).toBeDisabled());
    });
  },
};

@Component({
  selector: 'el-tag-template-form-story',
  imports: [ElTagInput, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 28rem; justify-items: start">
    <el-tag-input name="skills" ariaLabel="Skills" [(ngModel)]="skills" [disabled]="locked()" />
    <button type="button" (click)="locked.set(!locked())">Lock</button>
    <output data-testid="model">{{ skills.join(' | ') }}</output>
  </form>`,
})
class TemplateFormStory {
  skills = ['Angular'];
  readonly locked = signal(false);
}

/** With `ngModel`: the tags go both ways and `disabled` comes from the form. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-tag-template-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Skills' });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the tags and reads new ones back', async () => {
      await waitFor(() => expect(canvas.getByText('Angular', { selector: ':not(output)' })).toBeVisible());
      await userEvent.type(input, 'Accessibility{Enter}');
      await waitFor(() => expect(model).toHaveTextContent('Angular | Accessibility'));
    });

    await step('Disabled reaches the native control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(input).toBeDisabled());
    });
  },
};
