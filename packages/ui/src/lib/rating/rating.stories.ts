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
import { form, FormField, min } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElField } from '../field/field';
import { elIconHeart, elIconHeartFilled } from '../icon/icons';
import { ElRating } from './rating';

interface RatingArgs {
  value: number;
  max: number;
  allowHalf: boolean;
  showValue: boolean;
  size: 'sm' | 'md' | 'lg';
  disabled: boolean;
  readOnly: boolean;
  valueChange: (value: number) => void;
}

const fills = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.el-rating__step')).map((step) => {
    const fill = step.querySelector('.el-rating__fill') as HTMLElement | null;
    return fill ? fill.style.inlineSize || '0%' : '0%';
  });

const meta: Meta<RatingArgs> = {
  title: 'Components/Rating',
  argTypes: { size: { control: 'select', options: ['sm', 'md', 'lg'] } },
  args: {
    value: 0,
    max: 5,
    allowHalf: false,
    showValue: false,
    size: 'md',
    disabled: false,
    readOnly: false,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElRating] },
    template: `<el-rating ariaLabel="Your rating" [value]="value" [max]="max"
      [allowHalf]="allowHalf" [showValue]="showValue" [size]="size"
      [disabled]="disabled" [readOnly]="readOnly"
      (valueChange)="valueChange($event)" />`,
  }),
};

export default meta;
type Story = StoryObj<RatingArgs>;

/** A radio group with a label for each value; the arrow keys change it. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Your rating' });
    await expect(group).toBeVisible();
    const radios = canvas.getAllByRole('radio');
    await expect(radios).toHaveLength(5);
    await expect(radios[0]).toHaveAccessibleName('1 out of 5');
    await expect(radios[4]).toHaveAccessibleName('5 out of 5');

    await userEvent.click(canvas.getByLabelText('4 out of 5'));
    await expect(args.valueChange).toHaveBeenLastCalledWith(4);
    await expect(radios[3]).toBeChecked();
    await expect(fills(canvasElement)).toEqual([
      '100%',
      '100%',
      '100%',
      '100%',
      '0%',
    ]);

    await userEvent.keyboard('{ArrowLeft}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(3);
    await expect(radios[2]).toHaveFocus();
  },
};

/** Clicking the picked value again sets the rating back to none. */
export const Clear: Story = {
  args: { value: 3 },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByLabelText('3 out of 5')).toBeChecked();
    await userEvent.click(canvas.getByLabelText('3 out of 5'));
    await expect(args.valueChange).toHaveBeenLastCalledWith(0);
    await waitFor(() =>
      expect(
        canvas
          .getAllByRole('radio')
          .some((r) => (r as HTMLInputElement).checked),
      ).toBe(false),
    );
  },
};

/** With half steps there is a radio for each half; the left half of a star picks .5. */
export const HalfSteps: Story = {
  name: 'Half steps',
  args: { allowHalf: true, value: 2.5, showValue: true },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('radio')).toHaveLength(10);
    await expect(canvas.getByLabelText('2.5 out of 5')).toBeChecked();
    await expect(fills(canvasElement).slice(0, 4)).toEqual([
      '100%',
      '100%',
      '50%',
      '0%',
    ]);
    await expect(
      canvasElement.querySelector('.el-rating__value'),
    ).toHaveTextContent('2.5');
    await userEvent.click(canvas.getByLabelText('4.5 out of 5'));
    await expect(args.valueChange).toHaveBeenLastCalledWith(4.5);
  },
};

/** Read-only is one image named with the score, and it shows fractions. */
export const ReadOnly: Story = {
  name: 'Read-only',
  args: { readOnly: true, value: 4.3, showValue: true },
  play: async ({ canvas, canvasElement }) => {
    const image = canvas.getByRole('img', { name: 'Rated 4.3 out of 5' });
    await expect(image).toBeVisible();
    await expect(canvas.queryAllByRole('radio')).toHaveLength(0);
    const shown = fills(canvasElement);
    await expect(shown.slice(0, 4)).toEqual(['100%', '100%', '100%', '100%']);
    await expect(parseFloat(shown[4])).toBeCloseTo(30, 0);
    // The score is also text, so it does not rest on colour alone.
    await expect(
      canvasElement.querySelector('.el-rating__value'),
    ).toHaveTextContent('4.3');
  },
};

/** Any pair of icons, such as hearts, and up to 10 steps. */
export const OwnIcon: Story = {
  name: 'Own icon',
  render: () => ({
    props: { heart: elIconHeart, heartFilled: elIconHeartFilled },
    moduleMetadata: { imports: [ElRating] },
    template: `<el-rating ariaLabel="How much did you enjoy it?" [icon]="heart"
      [iconFilled]="heartFilled" [max]="10" [value]="7" size="sm" />`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('radio')).toHaveLength(10);
    await expect(canvas.getByLabelText('7 out of 10')).toBeChecked();
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: 2 },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) {
      await expect(radio).toBeDisabled();
    }
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElRating] },
    template: `<div style="display: grid; gap: 0.75rem">
      <el-rating readOnly size="sm" [value]="3" />
      <el-rating readOnly [value]="3" />
      <el-rating readOnly size="lg" [value]="3" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const steps = Array.from(canvasElement.querySelectorAll('el-rating')).map(
      (el) =>
        (
          el.querySelector('.el-rating__step') as HTMLElement
        ).getBoundingClientRect().width,
    );
    await expect(steps).toEqual([16, 24, 32]);
  },
};

@Component({
  selector: 'el-rating-signal-form-story',
  imports: [ElRating, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form
    novalidate
    (submit)="$event.preventDefault(); review().markAsTouched()"
    style="display: grid; gap: 0.75rem; justify-items: start"
  >
    <el-field label="How was your order?">
      <el-rating [formField]="review.stars" />
    </el-field>
    <button type="submit">Send review</button>
    <output data-testid="stars">{{ model().stars }}</output>
  </form>`,
})
class SignalFormStory {
  readonly model = signal({ stars: 0 });
  readonly review = form(this.model, (path) => {
    min(path.stars, 1, { message: 'Pick from 1 to 5 stars.' });
  });
}

/** With signal forms, the field label names the group and errors show under it. */
export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-rating-signal-form-story />`,
  }),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', {
      name: 'How was your order?',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Send review' }));
    await waitFor(() => expect(group).toHaveAttribute('aria-invalid', 'true'));
    await expect(canvas.getByText('Pick from 1 to 5 stars.')).toBeVisible();
    await userEvent.click(canvas.getByLabelText('5 out of 5'));
    await expect(canvas.getByTestId('stars')).toHaveTextContent('5');
    await waitFor(() => expect(group).not.toHaveAttribute('aria-invalid'));
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    moduleMetadata: { imports: [ElRating] },
    template: `<div dir="rtl" style="width: 288px">
      <el-rating ariaLabel="تقييمك" allowHalf [value]="1.5" size="lg" />
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const host = canvasElement.querySelector('el-rating') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const steps = canvasElement.querySelectorAll('.el-rating__step');
    // The first star is on the right in right-to-left text.
    await expect(steps[0].getBoundingClientRect().left).toBeGreaterThan(
      steps[1].getBoundingClientRect().left,
    );
    await expect(canvas.getByLabelText('1.5 out of 5')).toBeChecked();
    const fill = steps[1].querySelector('.el-rating__fill') as HTMLElement;
    // The half fill starts at the right edge of the star.
    await expect(fill.getBoundingClientRect().right).toBeCloseTo(
      steps[1].getBoundingClientRect().right,
      0,
    );
  },
};

@Component({
  selector: 'el-rating-reactive-form-story',
  imports: [ElRating, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; justify-items: start">
    <el-rating ariaLabel="Delivery" [formControl]="stars" />
    <button type="button" (click)="stars.markAsTouched()">Send review</button>
    <button type="button" (click)="stars.setValue(4)">Set 4</button>
    <button type="button" (click)="stars.reset()">Reset</button>
    <button type="button" (click)="stars.disable()">Lock</button>
    <output data-testid="value">{{ stars.value }}</output>
  </div>`,
})
class ReactiveFormStory {
  readonly stars = new FormControl(0, {
    nonNullable: true,
    validators: Validators.min(1),
  });
}

/** With a reactive `FormControl`: value both ways, errors once touched, reset and disable. */
export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-rating-reactive-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Delivery' });

    await step('Picking a star reaches the control and setValue reaches the stars', async () => {
      await userEvent.click(canvas.getByLabelText('2 out of 5'));
      await waitFor(() => expect(canvas.getByTestId('value')).toHaveTextContent('2'));
      await userEvent.click(canvas.getByRole('button', { name: 'Set 4' }));
      await waitFor(() => expect(canvas.getByLabelText('4 out of 5')).toBeChecked());
    });

    await step('The error shows once touched and reset clears it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Send review' }));
      await waitFor(() => expect(group).toHaveAttribute('aria-invalid', 'true'));
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(group).not.toHaveAttribute('aria-invalid'));
    });

    await step('disable() disables the stars', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(canvas.getByLabelText('1 out of 5')).toBeDisabled());
    });
  },
};

@Component({
  selector: 'el-rating-template-form-story',
  imports: [ElRating, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form #f="ngForm" style="display: grid; gap: 0.75rem; justify-items: start">
    <el-rating name="support" ariaLabel="Support" [(ngModel)]="stars" [disabled]="locked()" />
    <button type="button" (click)="locked.set(!locked())">Lock</button>
    <output data-testid="model">{{ stars }}</output>
  </form>`,
})
class TemplateFormStory {
  stars = 3;
  readonly locked = signal(false);
}

/** With `ngModel`: the score goes both ways and `disabled` comes from the form. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-rating-template-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const model = canvas.getByTestId('model');

    await step('ngModel writes the score and reads changes back', async () => {
      await waitFor(() => expect(canvas.getByLabelText('3 out of 5')).toBeChecked());
      await userEvent.click(canvas.getByLabelText('5 out of 5'));
      await waitFor(() => expect(model).toHaveTextContent('5'));
    });

    await step('Disabled reaches the native controls', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(canvas.getByLabelText('5 out of 5')).toBeDisabled());
    });
  },
};
