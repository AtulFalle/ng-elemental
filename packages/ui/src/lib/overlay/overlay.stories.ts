import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElDialog } from '../dialog/dialog';
import { ElDrawer } from '../drawer/drawer';
import { ElSheet } from '../sheet/sheet';

const meta: Meta = {
  title: 'Foundations/Overlay',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/**
 * A sheet opens a dialog, and the dialog closes the sheet under it. The page
 * stays locked until the last panel closes, then scrolls again.
 */
export const StackedPanels: Story = {
  render: () => ({
    props: { sheet: false, dialog: false, drawer: false },
    moduleMetadata: { imports: [ElButton, ElDialog, ElDrawer, ElSheet] },
    template: `
      <div style="min-height: 150vh">
        <el-button (click)="sheet = true">Filter invoices</el-button>
        <el-button variant="secondary" (click)="drawer = true">Customer</el-button>
      </div>
      <el-sheet title="Filter invoices" [animated]="false" [(open)]="sheet">
        <div elSheetContent>
          <el-button (click)="dialog = true">Delete saved filter</el-button>
        </div>
      </el-sheet>
      <el-dialog title="Delete the filter “Overdue in EUR”?" size="sm" [animated]="false" [(open)]="dialog">
        <div elDialogContent>
          <el-button variant="secondary" (click)="sheet = false">Close filters</el-button>
        </div>
      </el-dialog>
      <el-drawer title="Northwind Traders" [animated]="false" [(open)]="drawer">
        <div elDrawerContent>12 invoices, 2 overdue.</div>
      </el-drawer>
    `,
  }),
  play: async ({ canvasElement, userEvent, step }) => {
    const canvas = within(canvasElement);
    const body = document.body;
    const before = body.style.overflow;
    const shown = (selector: string) =>
      document.querySelector(selector) !== null;

    await step('Sheet, then a dialog on top: the page is locked', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Filter invoices' }),
      );
      await waitFor(() => expect(shown('.el-sheet')).toBe(true));
      await expect(body.style.overflow).toBe('hidden');
      await userEvent.click(
        canvas.getByRole('button', { name: 'Delete saved filter' }),
      );
      await waitFor(() => expect(shown('dialog[open]')).toBe(true));
    });

    await step(
      'Closing the sheet first keeps the lock for the dialog',
      async () => {
        await userEvent.click(
          canvas.getByRole('button', { name: 'Close filters' }),
        );
        await waitFor(() => expect(shown('.el-sheet')).toBe(false));
        await expect(body.style.overflow).toBe('hidden');
      },
    );

    await step(
      'Closing the dialog gives the page its scroll back',
      async () => {
        await userEvent.click(
          canvasElement.querySelector<HTMLElement>('.el-dialog__close button')!,
        );
        await waitFor(() => expect(shown('dialog[open]')).toBe(false));
        await expect(body.style.overflow).toBe(before);
      },
    );

    await step('A drawer takes and returns the same lock', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Customer' }));
      await waitFor(() => expect(shown('.el-drawer')).toBe(true));
      await expect(body.style.overflow).toBe('hidden');
      await userEvent.click(
        canvasElement.querySelector<HTMLElement>('.el-drawer__close button')!,
      );
      await waitFor(() => expect(shown('.el-drawer')).toBe(false));
      await expect(body.style.overflow).toBe(before);
    });
  },
};
