import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, form, FormField, minLength } from '@angular/forms/signals';
import { ElFileUpload } from './file-upload';

const fileInput = (root: HTMLElement): HTMLInputElement =>
  root.querySelector<HTMLInputElement>(
    'input[type="file"]',
  ) as HTMLInputElement;

const receipt = () =>
  new File(['%PDF-1.4'], 'receipt-march.pdf', { type: 'application/pdf' });

@Component({
  selector: 'el-file-upload-signal-form-story',
  imports: [ElFileUpload, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 28rem"
    >
      <el-file-upload
        [formField]="claim.receipts"
        multiple
        accept=".pdf"
        dropTitle="Drop receipts here"
        >PDF only</el-file-upload
      >
      @if (claim.receipts().touched() && claim.receipts().errors().length) {
        <p data-testid="error">{{ claim.receipts().errors()[0].message }}</p>
      }
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ model().receipts.length }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal<{ receipts: File[] }>({ receipts: [] });
  readonly claim = form(this.model, (path) => {
    minLength(path.receipts, 1, { message: 'Add at least one receipt' });
    disabled(path.receipts, () => this.locked());
  });

  send(): void {
    this.claim().markAsTouched();
    this.claim().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-file-upload-reactive-form-story',
  imports: [ElFileUpload, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      [formGroup]="claim"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 28rem"
    >
      <el-file-upload
        formControlName="receipts"
        multiple
        accept=".pdf"
        dropTitle="Drop receipts here"
        #receipts
        >PDF only</el-file-upload
      >
      <button type="submit">Send</button>
      <button type="button" (click)="claim.reset()">Reset</button>
      <button type="button" (click)="claim.disable()">Lock</button>
      <output data-testid="model">{{
        claim.getRawValue().receipts.length
      }}</output>
    </form>
  `,
})
class ReactiveFormStory {
  readonly claim = new FormGroup({
    receipts: new FormControl<File[]>([], {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  private readonly receipts = viewChild.required<ElFileUpload>('receipts');

  send(): void {
    this.claim.markAllAsTouched();
    if (this.claim.invalid) {
      this.receipts().focus();
    }
  }
}

@Component({
  selector: 'el-file-upload-template-form-story',
  imports: [ElFileUpload, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 28rem">
      <el-file-upload
        name="contract"
        [(ngModel)]="contract"
        required
        accept=".pdf"
        dropTitle="Drop the signed contract here"
        >One PDF</el-file-upload
      >
      <button type="button">After</button>
      <output data-testid="model">{{ contract.length }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  contract: File[] = [];
}

const meta: Meta = {
  title: 'Components/File Upload/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-file-upload-signal-form-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const zone = canvas.getByRole('group', { name: 'Drop receipts here' });
    const browse = canvas.getByRole('button', { name: 'Browse files' });
    const model = canvas.getByTestId('model');

    await step(
      'Submit focuses the browse button and shows the error',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(browse).toHaveFocus());
        await expect(zone).toHaveAttribute('aria-invalid', 'true');
        await expect(canvas.getByTestId('error')).toHaveTextContent(
          'Add at least one receipt',
        );
      },
    );

    await step('A picked file is written to the form model', async () => {
      await userEvent.upload(fileInput(canvasElement), receipt());
      await waitFor(() => expect(model).toHaveTextContent('1'));
      await expect(zone).not.toHaveAttribute('aria-invalid');
      await expect(canvas.getByText('receipt-march.pdf')).toBeVisible();
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(browse).toBeDisabled();
      await expect(
        canvas.getByRole('button', { name: 'Remove receipt-march.pdf' }),
      ).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-file-upload-reactive-form-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const zone = canvas.getByRole('group', { name: 'Drop receipts here' });
    const browse = canvas.getByRole('button', { name: 'Browse files' });
    const model = canvas.getByTestId('model');

    await step('Submit marks the control touched and focuses it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(browse).toHaveFocus());
      await expect(zone).toHaveAttribute('aria-invalid', 'true');
    });

    await step('A picked file fixes the value', async () => {
      await userEvent.upload(fileInput(canvasElement), receipt());
      await waitFor(() => expect(model).toHaveTextContent('1'));
      await expect(zone).not.toHaveAttribute('aria-invalid');
    });

    await step('Reset clears the list', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() =>
        expect(canvas.queryByText('receipt-march.pdf')).toBeNull(),
      );
      await expect(model).toHaveTextContent('0');
      await expect(zone).not.toHaveAttribute('aria-invalid');
    });

    await step('group.disable() disables the browse button', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(browse).toBeDisabled());
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-file-upload-template-form-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const model = canvas.getByTestId('model');
    const input = fileInput(canvasElement);

    await step('Required makes the empty form invalid', async () => {
      await waitFor(() => expect(model).toHaveTextContent('0|false'));
      await expect(input).toBeRequired();
    });

    await step('ngModel reads the picked file back', async () => {
      await userEvent.upload(input, receipt());
      await waitFor(() => expect(model).toHaveTextContent('1|true'));
      await expect(input).not.toBeRequired();
    });

    await step('Removing the file empties the model', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Remove receipt-march.pdf' }),
      );
      await waitFor(() => expect(model).toHaveTextContent('0|false'));
    });

    await step('Leaving the control marks it touched', async () => {
      canvas.getByRole('button', { name: 'Browse files' }).focus();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
      await expect(
        canvas.getByRole('group').closest('el-file-upload'),
      ).toHaveClass('ng-touched');
    });
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  render: () => ({
    props: { files: [receipt()] },
    moduleMetadata: { imports: [ElFileUpload] },
    template: `
      <el-file-upload [value]="files" readonly style="max-width: 28rem" />
    `,
  }),
  play: async ({ canvas, step }) => {
    await step(
      'The files show without the drop zone or remove buttons',
      async () => {
        await expect(canvas.getByText('receipt-march.pdf')).toBeVisible();
        await expect(canvas.queryByRole('group')).toBeNull();
        await expect(
          canvas.queryByRole('button', { name: 'Remove receipt-march.pdf' }),
        ).toBeNull();
      },
    );
  },
};

export const FilesBinding: Story = {
  name: 'Files binding (deprecated)',
  render: () => {
    const files = signal<File[]>([receipt()]);
    return {
      props: { files },
      moduleMetadata: { imports: [ElFileUpload] },
      template: `
        <el-file-upload [(files)]="files" style="max-width: 28rem" />
        <output data-testid="model">{{ files().length }}</output>
      `,
    };
  },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('[(files)] still sets and reads the list', async () => {
      await expect(canvas.getByText('receipt-march.pdf')).toBeVisible();
      await userEvent.click(
        canvas.getByRole('button', { name: 'Remove receipt-march.pdf' }),
      );
      await waitFor(() =>
        expect(canvas.getByTestId('model')).toHaveTextContent('0'),
      );
    });
  },
};
