import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';
import { ElButton } from '../button/button';
import { provideElMotion } from '../motion/motion';
import { ElTour, ElTourStep, ElTourTarget } from './tour';

@Component({
  selector: 'el-tour-story-host',
  imports: [ElTour, ElTourStep, ElTourTarget, ElButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      style="display:grid;gap:1rem;max-width:36rem;font:0.875rem var(--el-font-sans)"
    >
      <el-button variant="secondary" (click)="tour.start()"
        >Show me around</el-button
      >
      <label style="display:grid;gap:0.25rem">
        Customer
        <input elTourTarget="customer" value="Northfield Dental" />
      </label>
      <table elTourTarget="lines" style="border-collapse:collapse">
        <tr>
          <td>Clinic plan, 8 seats</td>
          <td style="text-align:end">€1,600.00</td>
        </tr>
        <tr>
          <td>SMS reminders</td>
          <td style="text-align:end">€240.00</td>
        </tr>
      </table>
      @if (showDiscount()) {
        <el-button elTourTarget="discount" variant="ghost"
          >Add discount</el-button
        >
      }
      <el-button elTourTarget="send">Send invoice</el-button>
      <output data-testid="result">{{ result() }}</output>
    </div>
    <el-tour
      #tour
      ariaLabel="Invoice editor tour"
      (finished)="result.set('finished')"
      (skipped)="result.set('skipped at ' + $event)"
    >
      <el-tour-step target="customer" title="Pick the customer">
        Start typing a name. Their address and payment terms fill in for you.
      </el-tour-step>
      <el-tour-step target="lines" title="Check the line items" placement="end">
        Seats and usage come from the subscription. Click a line to change it.
      </el-tour-step>
      <el-tour-step target="discount" title="Give a discount">
        A percentage or a fixed amount, shown as its own line.
      </el-tour-step>
      <el-tour-step target="send" title="Send it" placement="top">
        The customer gets a link to pay by card or bank transfer.
      </el-tour-step>
    </el-tour>
  `,
})
class TourStoryHost {
  readonly showDiscount = input(true);
  protected readonly result = signal('');
}

const meta: Meta<TourStoryHost> = {
  title: 'Components/Tour',
  component: TourStoryHost,
  render: (args) => ({
    props: args,
    template: `<el-tour-story-host [showDiscount]="showDiscount" />`,
    moduleMetadata: { imports: [TourStoryHost] },
  }),
  args: { showDiscount: true },
};

export default meta;
type Story = StoryObj<TourStoryHost>;

const card = () =>
  waitFor(() => {
    const element = document.querySelector<HTMLElement>('.el-tour__card');
    expect(element).not.toBeNull();
    expect(element).not.toHaveClass('el-tour__card--measuring');
    return element as HTMLElement;
  });

const titleOf = async () =>
  (await card()).querySelector('.el-tour__title')?.textContent?.trim();

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const start = canvas.getByRole('button', { name: 'Show me around' });

    await step('Starting the tour moves focus to the first step', async () => {
      await userEvent.click(start);
      const first = await card();
      await waitFor(() => expect(document.activeElement).toBe(first));
      await expect(first).toHaveAttribute('role', 'dialog');
      await expect(first).toHaveAccessibleName(
        'Invoice editor tour: Pick the customer',
      );
      await expect(first).toHaveTextContent('1 of 4');
      await expect(canvas.queryByRole('button', { name: 'Back' })).toBeNull();
    });

    await step(
      'Next and Back move between steps, and focus follows',
      async () => {
        await userEvent.click(
          within(await card()).getByRole('button', { name: 'Next' }),
        );
        await waitFor(async () =>
          expect(await titleOf()).toBe('Check the line items'),
        );
        await waitFor(async () =>
          expect(document.activeElement).toBe(await card()),
        );
        await userEvent.click(
          within(await card()).getByRole('button', { name: 'Back' }),
        );
        await waitFor(async () =>
          expect(await titleOf()).toBe('Pick the customer'),
        );
      },
    );

    await step('The highlight sits around the target', async () => {
      const highlight = document.querySelector<HTMLElement>(
        '.el-tour__highlight',
      ) as HTMLElement;
      const target = canvas.getByRole('textbox');
      await waitFor(() => {
        const box = target.getBoundingClientRect();
        const ring = highlight.getBoundingClientRect();
        expect(ring.left).toBeLessThan(box.left);
        expect(ring.right).toBeGreaterThan(box.right);
      });
    });

    await step(
      'Escape ends the tour and focus returns to the button',
      async () => {
        await userEvent.keyboard('{Escape}');
        await waitFor(() =>
          expect(document.querySelector('.el-tour__card')).toBeNull(),
        );
        await expect(canvas.getByTestId('result')).toHaveTextContent(
          'skipped at 0',
        );
        await waitFor(() => expect(start).toHaveFocus());
      },
    );
  },
};

/** A step whose target is not on the page is left out, and the count leaves it out too. */
export const MissingTarget: Story = {
  name: 'Missing target',
  args: { showDiscount: false },
  play: async ({ canvas, userEvent, step }) => {
    await step('The discount step is skipped without an error', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Show me around' }),
      );
      await expect(await card()).toHaveTextContent('1 of 3');
      await userEvent.click(
        within(await card()).getByRole('button', { name: 'Next' }),
      );
      await waitFor(async () =>
        expect(await titleOf()).toBe('Check the line items'),
      );
      await userEvent.click(
        within(await card()).getByRole('button', { name: 'Next' }),
      );
      await waitFor(async () => expect(await titleOf()).toBe('Send it'));
      await expect(await card()).toHaveTextContent('3 of 3');
    });

    await step('Done on the last step finishes the tour', async () => {
      await userEvent.click(
        within(await card()).getByRole('button', { name: 'Done' }),
      );
      await waitFor(() =>
        expect(document.querySelector('.el-tour__card')).toBeNull(),
      );
      await expect(canvas.getByTestId('result')).toHaveTextContent('finished');
      await waitFor(() =>
        expect(
          canvas.getByRole('button', { name: 'Show me around' }),
        ).toHaveFocus(),
      );
    });
  },
};

/** The skip button closes the tour and reports the step it was on. */
export const Skip: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show me around' }),
    );
    await userEvent.click(
      within(await card()).getByRole('button', { name: 'Next' }),
    );
    await waitFor(async () =>
      expect(await titleOf()).toBe('Check the line items'),
    );
    await userEvent.click(
      within(await card()).getByRole('button', { name: 'Skip tour' }),
    );
    await expect(canvas.getByTestId('result')).toHaveTextContent(
      'skipped at 1',
    );
  },
};

/** With reduced motion the highlight jumps to the next target and the card only fades in. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show me around' }),
    );
    const first = await card();
    await expect(first).toHaveClass('el-tour__card--still');
    const highlight = document.querySelector<HTMLElement>(
      '.el-tour__highlight',
    ) as HTMLElement;
    await expect(highlight).toHaveClass('el-tour__highlight--still');
    await expect(getComputedStyle(highlight).transitionDuration).toBe('0s');
  },
};
