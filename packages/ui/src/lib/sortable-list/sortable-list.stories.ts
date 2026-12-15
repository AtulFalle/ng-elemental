import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElSortableItem, ElSortableList } from './sortable-list';

interface ReleaseStep {
  id: string;
  label: string;
  owner: string;
}

const releaseSteps: ReleaseStep[] = [
  { id: 'freeze', label: 'Freeze the release branch', owner: 'Priya' },
  { id: 'changelog', label: 'Write the changelog', owner: 'Marco' },
  { id: 'smoke', label: 'Run smoke tests on staging', owner: 'Lena' },
  { id: 'tag', label: 'Tag v2.4.0', owner: 'Priya' },
  { id: 'announce', label: 'Post in #releases', owner: 'Marco' },
];

const labels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.story-step__title')).map(
    (el) => el.textContent?.trim() ?? '',
  );

const meta: Meta<ElSortableList<ReleaseStep>> = {
  title: 'Components/Sortable List',
  component: ElSortableList,
  argTypes: {
    disabled: { control: 'boolean' },
  },
  args: {
    disabled: false,
  },
  render: (args) => ({
    props: {
      ...args,
      steps: releaseSteps.map((step) => ({ ...step })),
      last: '',
      onReorder(
        this: { last: string },
        e: {
          item: ReleaseStep;
          previousIndex: number;
          currentIndex: number;
        },
      ) {
        this.last = `${e.item.id}: ${e.previousIndex} → ${e.currentIndex}`;
      },
    },
    moduleMetadata: { imports: [ElSortableList, ElSortableItem] },
    template: `<div style="max-width: 28rem">
      <el-sortable-list
        [(items)]="steps"
        [disabled]="disabled"
        ariaLabel="Release checklist"
        (reorder)="onReorder($event)"
      >
        <ng-template elSortableItem let-step>
          <div style="display:flex;justify-content:space-between;gap:0.75rem">
            <span class="story-step__title">{{ step.label }}</span>
            <span style="color:var(--el-color-on-surface-variant)">{{ step.owner }}</span>
          </div>
        </ng-template>
      </el-sortable-list>
      <p data-testid="last-move" style="font-size:0.75rem;color:var(--el-color-on-surface-variant)">{{ last }}</p>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElSortableList<ReleaseStep>>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('list', { name: 'Release checklist' }),
    ).toBeInTheDocument();
    const handles = canvas.getAllByRole('button', { name: /^Move / });
    await expect(handles).toHaveLength(5);
    await expect(handles[0]).toHaveAttribute('tabindex', '0');
    await expect(handles[1]).toHaveAttribute('tabindex', '-1');
    await expect(handles[0]).toHaveAccessibleDescription(
      /Press Space or Enter to pick up/,
    );
  },
};

export const KeyboardReorder: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const first = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    first.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(
      canvas.getByRole('button', { name: 'Move Write the changelog' }),
    ).toHaveFocus();

    await userEvent.keyboard(' ');
    const grabbed = canvas.getByRole('button', {
      name: 'Move Write the changelog',
    });
    await expect(grabbed).toHaveAttribute('aria-pressed', 'true');
    await expect(
      canvas.getByText(/Picked up Write the changelog/),
    ).toBeInTheDocument();

    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Write the changelog' }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Write the changelog' }),
      ).toHaveFocus(),
    );
    await expect(
      canvas.getByText(/Write the changelog moved to position 4 of 5/),
    ).toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    await expect(labels(canvasElement)).toEqual([
      'Freeze the release branch',
      'Run smoke tests on staging',
      'Tag v2.4.0',
      'Write the changelog',
      'Post in #releases',
    ]);
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'changelog: 1 → 3',
    );
    await expect(
      canvas.getByRole('button', { name: 'Move Write the changelog' }),
    ).toHaveAttribute('aria-pressed', 'false');
  },
};

export const CancelWithEscape: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Tag v2.4.0' }).focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Home}');
    await expect(labels(canvasElement)[0]).toBe('Tag v2.4.0');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Tag v2.4.0' }),
      ).toHaveFocus(),
    );

    await userEvent.keyboard('{Escape}');
    await expect(labels(canvasElement)).toEqual(
      releaseSteps.map((step) => step.label),
    );
    await expect(
      canvas.getByText(/Reorder cancelled. Tag v2.4.0 returned to position 4/),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Tag v2.4.0' }),
      ).toHaveFocus(),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent('');
  },
};

export const PointerDrag: Story = {
  play: async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    const rows = canvasElement.querySelectorAll('.el-sortable-list__item');
    const start = handle.getBoundingClientRect();
    const rowStep =
      rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top;
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    const fire = (type: string, clientY: number) =>
      handle.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          button: 0,
          isPrimary: true,
          clientX: x,
          clientY,
        }),
      );

    fire('pointerdown', y);
    fire('pointermove', y + 10);
    fire('pointermove', y + rowStep * 2 + 6);
    await waitFor(() =>
      expect(rows[0]).toHaveClass('el-sortable-list__item--dragging'),
    );
    fire('pointerup', y + rowStep * 2 + 6);

    await waitFor(() =>
      expect(labels(canvasElement)).toEqual([
        'Write the changelog',
        'Run smoke tests on staging',
        'Freeze the release branch',
        'Tag v2.4.0',
        'Post in #releases',
      ]),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'freeze: 0 → 2',
    );
  },
};

export const PlainStrings: Story = {
  render: () => ({
    props: { columns: ['Name', 'Email', 'Role', 'Last active'] },
    moduleMetadata: { imports: [ElSortableList] },
    template: `<div style="max-width: 20rem">
      <el-sortable-list [(items)]="columns" ariaLabel="Column order" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Role' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Move Role' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    const names = canvas
      .getAllByRole('button', { name: /^Move / })
      .map((b) => b.getAttribute('aria-label'));
    await expect(names).toEqual([
      'Move Name',
      'Move Role',
      'Move Email',
      'Move Last active',
    ]);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const handle of canvas.getAllByRole('button', { name: /^Move / })) {
      await expect(handle).toBeDisabled();
    }
  },
};

export const Empty: Story = {
  render: () => ({
    props: { items: [] },
    moduleMetadata: { imports: [ElSortableList] },
    template: `<el-sortable-list [(items)]="items" ariaLabel="Nothing queued" />`,
  }),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Nothing queued' });
    await expect(list.children).toHaveLength(0);
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);
  },
};
