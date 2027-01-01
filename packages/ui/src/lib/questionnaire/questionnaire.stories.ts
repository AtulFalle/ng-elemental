import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
// @ts-expect-error SCSS is handled by Vite, not TypeScript.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import {
  ElQuestionnaire,
  type ElQuestion,
  type ElQuestionnaireValue,
} from './questionnaire';

/** A refund follow-up, sample data. */
const STEPS: readonly ElQuestion[] = [
  {
    id: 'charges',
    question: 'Which charges should we refund?',
    type: 'single',
    required: true,
    options: [
      { value: 'second', label: 'The second charge only' },
      { value: 'both', label: 'Both charges' },
      { value: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'channels',
    question: 'How should we tell the customer?',
    type: 'multiple',
    options: [
      { value: 'email', label: 'Email' },
      { value: 'sms', label: 'Text message' },
      { value: 'portal', label: 'Customer portal' },
    ],
  },
  {
    id: 'message',
    question: 'What should we tell the customer?',
    type: 'text',
    required: true,
    placeholder: 'A short message',
    requiredText: 'Write a short message to go on.',
  },
];

interface Args {
  layout: 'inline' | 'card' | 'dialog';
  answer: (event: unknown) => void;
  complete: (value: ElQuestionnaireValue) => void;
}

const meta: Meta<Args> = {
  title: 'Components/Questionnaire',
  component: ElQuestionnaire,
  args: { layout: 'card', answer: fn(), complete: fn() },
  render: (args) => ({
    props: { ...args, steps: STEPS },
    moduleMetadata: { imports: [ElQuestionnaire] },
    template: `<div style="max-width: 36rem">
      <el-questionnaire [steps]="steps" [layout]="layout" (answer)="answer($event)" (complete)="complete($event)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

const legend = (root: HTMLElement) =>
  root.querySelector('legend') as HTMLElement;

/** One question at a time in a fieldset. Number keys pick, Enter goes on, focus moves to the next legend. */
export const Default: Story = {
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.getByText('Question 1 of 3')).toBeVisible();
    const group = canvas.getByRole('group', {
      name: 'Which charges should we refund?',
    });
    await expect(group.tagName).toBe('FIELDSET');
    await expect(canvas.queryByRole('button', { name: 'Skip' })).toBeNull();

    canvas.getByRole('radio', { name: 'The second charge only' }).focus();
    await userEvent.keyboard('2');
    await expect(
      canvas.getByRole('radio', { name: 'Both charges' }),
    ).toBeChecked();
    await userEvent.keyboard('{Enter}');

    await waitFor(() =>
      expect(legend(canvasElement)).toHaveTextContent(
        'How should we tell the customer?',
      ),
    );
    await waitFor(() => expect(legend(canvasElement)).toHaveFocus());
    await expect(args.answer).toHaveBeenCalledWith({
      id: 'charges',
      value: 'both',
      skipped: false,
    });
    await expect(canvas.getByText('Question 2 of 3')).toBeVisible();
  },
};

/** A required question with no answer: the message is linked with aria-describedby. */
export const Required: Story = {
  name: 'Required, no answer',
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    const group = canvas.getByRole('group', {
      name: 'Which charges should we refund?',
    });
    const error = canvas.getByText('Choose an answer to go on.');
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group.getAttribute('aria-describedby')).toContain(
      error.parentElement?.id ?? 'x',
    );
    await expect(
      canvas.getByRole('radio', { name: 'Both charges' }),
    ).toHaveAccessibleDescription('Choose an answer to go on.');
    await userEvent.click(canvas.getByRole('radio', { name: 'Both charges' }));
    await expect(group).not.toHaveAttribute('aria-invalid');
  },
};

/** Several options, Skip on an optional question, Shift + Enter back, and the text step. */
export const MultipleSkipAndText: Story = {
  name: 'Multiple, skip and text',
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole('radio', { name: 'The second charge only' }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));

    await waitFor(() =>
      expect(
        canvas.getByRole('checkbox', { name: 'Email' }),
      ).toBeInTheDocument(),
    );
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Email' }));
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Customer portal' }),
    );
    await expect(canvas.getByRole('checkbox', { name: 'Email' })).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Skip' }));
    await expect(args.answer).toHaveBeenLastCalledWith({
      id: 'channels',
      value: null,
      skipped: true,
    });

    const text = await canvas.findByRole('textbox', {
      name: 'What should we tell the customer?',
    });
    await expect(canvas.getByRole('button', { name: 'Finish' })).toBeVisible();
    text.focus();
    await userEvent.keyboard('{Enter}');
    await expect(
      canvas.getByText('Write a short message to go on.'),
    ).toBeVisible();
    await expect(text).toHaveAttribute('aria-invalid', 'true');

    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await waitFor(() =>
      expect(legend(canvasElement)).toHaveTextContent(
        'How should we tell the customer?',
      ),
    );
    await expect(
      canvas.getByRole('checkbox', { name: 'Email' }),
    ).not.toBeChecked();
  },
};

/** The last step finishes: `complete` carries every answer and the done screen takes focus. */
export const Complete: Story = {
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Both charges' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Email' }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    const text = await canvas.findByRole('textbox');
    await userEvent.type(text, 'Refunded today.');
    await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
    await expect(args.complete).toHaveBeenCalledWith({
      charges: 'both',
      channels: ['email'],
      message: 'Refunded today.',
    });
    const done = await canvas.findByText('Thanks, that is everything.');
    await waitFor(() => expect(done).toHaveFocus());
    await userEvent.click(
      canvas.getByRole('button', { name: 'Change answers' }),
    );
    await waitFor(() =>
      expect(legend(canvasElement)).toHaveTextContent(
        'Which charges should we refund?',
      ),
    );
    await expect(
      canvas.getByRole('radio', { name: 'Both charges' }),
    ).toBeChecked();
  },
};

/** Inline: no box around it. */
export const Inline: Story = {
  args: { layout: 'inline' },
  play: async ({ canvasElement }) => {
    const body = canvasElement.querySelector(
      '.el-questionnaire__body',
    ) as HTMLElement;
    await expect(getComputedStyle(body).borderTopStyle).toBe('none');
  },
};

/** In a dialog, opened by the app with `[(open)]`. */
export const InDialog: Story = {
  name: 'In a dialog',
  render: () => ({
    props: { steps: STEPS, open: signal(false) },
    moduleMetadata: { imports: [ElQuestionnaire] },
    template: `<button type="button" (click)="open.set(true)">Answer 3 questions</button>
      <el-questionnaire layout="dialog" dialogTitle="Refund follow-up" [steps]="steps" [(open)]="open" />`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Answer 3 questions' }),
    );
    const dialog = await screen.findByRole('dialog', {
      name: 'Refund follow-up',
    });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(
      screen.getByRole('group', { name: 'Which charges should we refund?' }),
    ).toBeVisible();
  },
};

@Component({
  selector: 'el-questionnaire-signal-form-story',
  imports: [ElQuestionnaire, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<el-questionnaire
      [steps]="steps"
      [formField]="survey.answers"
      layout="inline"
    />
    <output data-testid="value">{{ json() }}</output>`,
})
class SignalFormStory {
  readonly steps = STEPS;
  readonly model = signal<{ answers: ElQuestionnaireValue }>({
    answers: { charges: 'second' },
  });
  readonly survey = form(this.model, (path) => {
    required(path.answers);
  });
  readonly json = () => JSON.stringify(this.model().answers);
}

/** With signal forms: the answers are one field, both ways. */
export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-questionnaire-signal-form-story />`,
  }),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole('radio', { name: 'The second charge only' }),
      ).toBeChecked(),
    );
    await userEvent.click(
      canvas.getByRole('radio', { name: 'Something else' }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('value')).toHaveTextContent(
        '{"charges":"other"}',
      ),
    );
  },
};

@Component({
  selector: 'el-questionnaire-reactive-form-story',
  imports: [ElQuestionnaire, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<el-questionnaire
      [steps]="steps"
      [formControl]="answers"
      layout="inline"
    />
    <button type="button" (click)="answers.setValue({ charges: 'both' })">
      Pick both
    </button>
    <button type="button" (click)="answers.reset()">Reset</button>
    <button type="button" (click)="answers.disable()">Lock</button>
    <output data-testid="value">{{ json() }}</output>`,
})
class ReactiveFormStory {
  readonly steps = STEPS;
  readonly answers = new FormControl<ElQuestionnaireValue | null>({});
  readonly json = () => JSON.stringify(this.answers.value);
}

/** With a reactive `FormControl`: both ways, reset to null without a crash, and disable. */
export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-questionnaire-reactive-form-story />`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('radio', { name: 'The second charge only' }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('value')).toHaveTextContent(
        '{"charges":"second"}',
      ),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Pick both' }));
    await waitFor(() =>
      expect(canvas.getByRole('radio', { name: 'Both charges' })).toBeChecked(),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(
        canvas.getByRole('radio', { name: 'Both charges' }),
      ).not.toBeChecked(),
    );
    await userEvent.click(
      canvas.getByRole('radio', { name: 'Something else' }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('value')).toHaveTextContent(
        '{"charges":"other"}',
      ),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
    await waitFor(() =>
      expect(
        canvas.getByRole('radio', { name: 'Something else' }),
      ).toBeDisabled(),
    );
  },
};

@Component({
  selector: 'el-questionnaire-template-form-story',
  imports: [ElQuestionnaire, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form>
      <el-questionnaire
        name="followUp"
        [steps]="steps"
        [(ngModel)]="answers"
        layout="inline"
      />
    </form>
    <output data-testid="value">{{ json() }}</output>`,
})
class TemplateFormStory {
  readonly steps = STEPS;
  answers: ElQuestionnaireValue = { charges: 'both' };
  readonly json = () => JSON.stringify(this.answers);
}

/** With `ngModel`: the answers go both ways. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-questionnaire-template-form-story />`,
  }),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole('radio', { name: 'Both charges' })).toBeChecked(),
    );
    await userEvent.click(
      canvas.getByRole('radio', { name: 'The second charge only' }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId('value')).toHaveTextContent(
        '{"charges":"second"}',
      ),
    );
  },
};

/** Reduced motion: options change colour without a transition. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvasElement }) => {
    const option = canvasElement.querySelector(
      '.el-questionnaire__option',
    ) as HTMLElement;
    await expect(getComputedStyle(option).transitionDuration).toMatch(/^0s/);
  },
};

/** Right to left at 320 px: long questions and options wrap. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    props: {
      steps: [
        {
          id: 'refund',
          question:
            'أي المبالغ المدفوعة يجب أن نعيدها إلى العميل بعد مراجعة الفاتورة؟',
          type: 'single',
          options: [
            {
              value: 'second',
              label:
                'المبلغ الثاني فقط لأنه كان إعادة محاولة بعد انتهاء المهلة',
            },
            { value: 'both', label: 'كلا المبلغين' },
          ],
        },
      ],
    },
    moduleMetadata: { imports: [ElQuestionnaire] },
    template: `<div dir="rtl" style="width: 20rem"><el-questionnaire [steps]="steps" progressLabel="السؤال {current} من {total}" nextLabel="التالي" skipLabel="تخطَّ" finishLabel="إنهاء" /></div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const host = canvasElement.querySelector('el-questionnaire') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1);
    await expect(canvas.getByText('السؤال 1 من 1')).toBeVisible();
  },
};
