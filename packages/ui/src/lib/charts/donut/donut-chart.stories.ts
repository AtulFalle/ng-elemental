import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { provideElMotion } from '../../motion/motion';
import { ElDonutChart, type ElDonutSlice } from './donut-chart';

const payments: ElDonutSlice[] = [
  { label: 'Card', value: 1240 },
  { label: 'Bank transfer', value: 460 },
  { label: 'PayPal', value: 210 },
  { label: 'Invoice', value: 90 },
];

interface DonutArgs {
  size: number;
  thickness: number;
  totalLabel: string;
}

const meta: Meta<DonutArgs> = {
  title: 'Components/Chart/Donut Chart',
  argTypes: {
    size: { control: { type: 'number', min: 96, step: 16 } },
    thickness: { control: { type: 'range', min: 0.1, max: 0.6, step: 0.05 } },
    totalLabel: { control: 'text' },
  },
  args: { size: 160, thickness: 0.3, totalLabel: 'payments' },
  render: (args) => ({
    props: { ...args, data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data"
        [size]="size" [thickness]="thickness" [totalLabel]="totalLabel" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<DonutArgs>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Payments by method, March',
    });
    await expect(within(figure).getByText('2,000')).toBeVisible();
    await expect(within(figure).getByText('payments')).toBeVisible();

    const items = within(figure).getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    await expect(items[0]).toHaveTextContent('Card');
    await expect(items[0]).toHaveTextContent('1,240');
    await expect(items[0]).toHaveTextContent('62%');
    await expect(items[3]).toHaveTextContent('4.5%');

    const svg = canvasElement.querySelector('.el-donut-chart__svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    const slices = canvasElement.querySelectorAll('.el-donut-chart__slice');
    await expect(slices).toHaveLength(4);
    // The second slice starts where the first one ends.
    await expect(slices[1].getAttribute('stroke-dashoffset')).toBe('-62');
  },
};

export const CustomFormatAndColours: Story = {
  name: 'Custom format and colours',
  render: () => ({
    props: {
      data: [
        { label: 'Used', value: 38.4, color: 'var(--el-color-primary)' },
        {
          label: 'Free',
          value: 21.6,
          color: 'var(--el-color-outline-variant)',
        },
      ],
      gb: (v: number) => `${v} GB`,
    },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 24rem">
      <el-donut-chart label="Storage" totalLabel="" [data]="data"
        [valueFormat]="gb" [size]="120" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('60 GB')).toBeVisible();
    await expect(canvas.getByText('38.4 GB')).toBeVisible();
    await expect(
      canvasElement.querySelector('.el-donut-chart__total-label'),
    ).toBeNull();
    const first = canvasElement.querySelector(
      '.el-donut-chart__slice',
    ) as SVGElement;
    await expect(first.style.stroke).toBe('var(--el-color-primary)');
  },
};

export const OneSliceAndEmpty: Story = {
  name: 'One slice, zeros and no data',
  render: () => ({
    props: {
      one: [
        { label: 'Card', value: 300 },
        { label: 'Cash', value: 0 },
      ],
      none: [],
    },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="display: grid; gap: 1.5rem; max-width: 24rem">
      <el-donut-chart label="Payments today" [data]="one" [size]="112" />
      <el-donut-chart label="Refunds today" [data]="none" [size]="112" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const one = canvas.getByRole('figure', { name: 'Payments today' });
    // A zero slice is left out; a single slice is a full ring with no gap.
    await expect(within(one).getAllByRole('listitem')).toHaveLength(1);
    await expect(within(one).getByText('100%')).toBeVisible();
    const slice = one.querySelector('.el-donut-chart__slice');
    await expect(slice?.getAttribute('stroke-dasharray')).toBe('100 0');

    const empty = canvas.getByRole('figure', { name: 'Refunds today' });
    await expect(within(empty).getByText('No data')).toBeVisible();
    await expect(within(empty).queryByRole('list')).toBeNull();
  },
};

export const Narrow: Story = {
  name: 'At 320 px',
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="width: 288px">
      <el-donut-chart label="Payments by method, March" [data]="data" [size]="400" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const ring = canvasElement.querySelector(
      '.el-donut-chart__ring',
    ) as HTMLElement;
    // A ring larger than its container shrinks to fit.
    await expect(ring.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
  },
};

export const RightToLeft: Story = {
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div dir="rtl" style="max-width: 28rem">
      <el-donut-chart label="Payments by method" [data]="data" />
    </div>
    <div dir="ltr" style="position: absolute; visibility: hidden"><el-donut-chart label="Reference" [data]="data" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const [rtl, ltr] = Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__svg'),
    ) as SVGElement[];
    // Slices run counter-clockwise from the top.
    await expect(getComputedStyle(rtl).transform).not.toBe(
      getComputedStyle(ltr).transform,
    );
    const legend = canvasElement.querySelector(
      '.el-donut-chart__legend',
    ) as HTMLElement;
    const ring = canvasElement.querySelector(
      '.el-donut-chart__ring',
    ) as HTMLElement;
    // The ring comes first, on the right.
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(
      ring.getBoundingClientRect().left + 1,
    );
  },
};

const methods: ElDonutSlice[] = [
  { label: 'Card', value: 920 },
  { label: 'Bank transfer', value: 480 },
  { label: 'Wallet', value: 360 },
  { label: 'Invoice', value: 160 },
  { label: 'Gift card', value: 50 },
  { label: 'Cash', value: 30 },
];

export const PieWithOutsideLabels: Story = {
  name: 'Pie with outside labels',
  render: () => ({
    props: { data: methods },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 32rem">
      <el-donut-chart label="Payments by method, sample data" [data]="data"
        [hole]="0" labels="outside" [legend]="false" [size]="200" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Payments by method, sample data',
    });
    const slice = canvasElement.querySelector(
      '.el-donut-chart__slice',
    ) as SVGCircleElement;
    // A pie: the stroke fills the circle from the centre to the edge.
    await expect(slice.getAttribute('r')).toBe('25');
    await expect(slice.getAttribute('stroke-width')).toBe('50');
    // No total in the middle of a pie.
    await expect(canvasElement.querySelector('.el-donut-chart__total')).toBeNull();

    const labels = Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__label'),
    ) as HTMLElement[];
    await expect(labels).toHaveLength(6);
    await expect(labels[0]).toHaveTextContent('Card 46%');
    await expect(
      canvasElement.querySelectorAll('.el-donut-chart__leader'),
    ).toHaveLength(6);
    // Even the two smallest slices get a label, and no two labels overlap.
    const boxes = labels.map((label) => label.getBoundingClientRect());
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlap =
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        await expect(overlap, `${labels[i].textContent} / ${labels[j].textContent}`).toBe(false);
      }
    }
    // The legend is hidden from sight but still read out.
    const legend = within(figure).getByRole('list');
    await expect(legend).toHaveClass('el-donut-chart__legend--hidden');
    await expect(within(legend).getAllByRole('listitem')).toHaveLength(6);
  },
};

export const KeyboardAndActiveSlice: Story = {
  name: 'Keyboard: arrow keys pull out a slice',
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', {
      name: 'Payments by method, March',
    });
    await expect(group).toHaveAccessibleDescription(
      'Arrow keys move between slices.',
    );
    await userEvent.tab();
    await expect(group).toHaveFocus();
    const slices = Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__slice'),
    ) as SVGCircleElement[];
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent('Card, 1,240, 62%. 1 of 4.');
    await expect(slices[0]).toHaveClass('el-donut-chart__slice--active');
    await expect(slices[0].style.transform).toContain('translate');

    await userEvent.keyboard('{ArrowRight}');
    await expect(live).toHaveTextContent('Bank transfer, 460, 23%. 2 of 4.');
    await expect(slices[0].style.transform).toBe('');
    await expect(slices[1]).toHaveClass('el-donut-chart__slice--active');
    const items = canvas.getAllByRole('listitem');
    await expect(items[1]).toHaveClass('el-donut-chart__item--active');

    await userEvent.keyboard('{End}');
    await expect(live).toHaveTextContent('Invoice, 90, 4.5%. 4 of 4.');
    await userEvent.keyboard('{ArrowRight}');
    await expect(live).toHaveTextContent('Card, 1,240, 62%. 1 of 4.');
    await userEvent.keyboard('{Escape}');
    await expect(
      canvasElement.querySelector('.el-donut-chart__slice--active'),
    ).toBeNull();

    // Hovering a legend row pulls out its slice too.
    await userEvent.hover(items[2]);
    await expect(slices[2]).toHaveClass('el-donut-chart__slice--active');
    await userEvent.unhover(items[2]);
    await expect(
      canvasElement.querySelector('.el-donut-chart__slice--active'),
    ).toBeNull();
  },
};

export const GroupSmallSlices: Story = {
  name: 'Small slices folded into Other',
  render: () => ({
    props: { data: methods },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, sample data" [data]="data"
        [groupBelow]="0.05" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    // Gift card (2.5%) and cash (1.5%) are below 5% and fold into one slice.
    await expect(items).toHaveLength(5);
    await expect(items[4]).toHaveTextContent('Other');
    await expect(items[4]).toHaveTextContent('80');
    await expect(items[4]).toHaveTextContent('4%');
    await expect(canvas.getByText('2,000')).toBeVisible();
  },
};

export const CentreTemplate: Story = {
  name: 'Centre template',
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data"
        [hole]="0.65" [centreTemplate]="centre" />
      <ng-template #centre let-total let-active="active">
        <strong data-testid="centre">{{ active ? active.percentText : total }}</strong>
        <small>{{ active ? active.label : 'payments' }}</small>
      </ng-template>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByTestId('centre')).toHaveTextContent('2,000');
    await expect(
      canvasElement.querySelector('.el-donut-chart__total'),
    ).toBeNull();
    const items = canvas.getAllByRole('listitem');
    await userEvent.hover(items[1]);
    await expect(canvas.getByTestId('centre')).toHaveTextContent('23%');
    await userEvent.unhover(items[1]);
    await expect(canvas.getByTestId('centre')).toHaveTextContent('2,000');
  },
};

export const PieNarrow: Story = {
  name: 'Pie with outside labels at 320 px',
  render: () => ({
    props: { data: methods },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="width: 320px">
      <el-donut-chart label="Payments by method, sample data" [data]="data"
        [hole]="0" labels="outside" [legend]="false" [groupBelow]="0.05" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    const hostBox = host.getBoundingClientRect();
    for (const label of Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__label'),
    )) {
      const box = label.getBoundingClientRect();
      await expect(box.left).toBeGreaterThanOrEqual(hostBox.left - 1);
      await expect(box.right).toBeLessThanOrEqual(hostBox.right + 1);
    }
  },
};

export const EnterSweep: Story = {
  name: 'Enter: slices sweep in clockwise, once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-donut-chart--entering'));
    const slices = Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__slice'),
    ) as SVGCircleElement[];
    await expect(getComputedStyle(slices[0]).animationName).toMatch(/el-donut-chart-sweep$/);
    // Each slice starts where the one before it ends: Card is 62% of the turn.
    await expect(slices[1].style.getPropertyValue('--el-donut-chart-start')).toBe('0.62');
    await expect(parseFloat(getComputedStyle(slices[1]).animationDelay)).toBeCloseTo(0.434, 2);
    await waitFor(() => expect(host).not.toHaveClass('el-donut-chart--entering'), {
      timeout: 3000,
    });
    await expect(getComputedStyle(slices[0]).animationName).toBe('none');
    // The final dashes are untouched.
    await expect(slices[1].getAttribute('stroke-dashoffset')).toBe('-62');
  },
};

export const EnterReducedMotion: Story = {
  name: 'Enter: reduced motion draws the ring at once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  render: EnterSweep.render,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    const slice = canvasElement.querySelector('.el-donut-chart__slice') as Element;
    await expect(host).not.toHaveClass('el-donut-chart--pending');
    await expect(host).not.toHaveClass('el-donut-chart--entering');
    await expect(getComputedStyle(slice).opacity).toBe('1');
    await expect(getComputedStyle(slice).animationName).toBe('none');
  },
};

export const EnterOff: Story = {
  name: 'Enter: animate off',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await new Promise((done) => setTimeout(done, 200));
    await expect(host).not.toHaveClass('el-donut-chart--pending');
    await expect(host).not.toHaveClass('el-donut-chart--entering');
  },
};

const paymentsApril: ElDonutSlice[] = [
  { label: 'Card', value: 500 },
  { label: 'Bank transfer', value: 1100 },
  { label: 'PayPal', value: 300 },
  { label: 'Invoice', value: 100 },
];

/** The drawn length of a slice right now, from its computed dash (mid-transition too). */
const drawnLength = (slice: Element) => parseFloat(getComputedStyle(slice).strokeDasharray);

const updateRender = () => ({
  props: { march: payments, april: paymentsApril, flip: false },
  moduleMetadata: { imports: [ElDonutChart] },
  template: `<div style="max-width: 28rem">
    <button type="button" (click)="flip = !flip">Change month</button>
    <el-donut-chart label="Payments by method" [data]="flip ? april : march" />
  </div>`,
});

export const UpdateMoves: Story = {
  name: 'Update: slices move to their new size, from where they are',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: updateRender,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-donut-chart--moves'), { timeout: 3000 });
    const card = canvasElement.querySelector('.el-donut-chart__slice') as SVGCircleElement;
    await expect(getComputedStyle(card).transitionProperty).toContain('stroke-dasharray');
    const before = drawnLength(card);
    const button = canvasElement.querySelector('button') as HTMLElement;
    await userEvent.click(button);
    // Card goes from 62% to 25% of the ring; the attribute is final at once.
    const after = parseFloat(card.getAttribute('stroke-dasharray') ?? '');
    await expect(after).toBeLessThan(before - 20);
    await new Promise((done) => setTimeout(done, 150));
    const mid = drawnLength(card);
    await expect(mid).toBeLessThan(before - 0.5);
    await expect(mid).toBeGreaterThan(after + 0.5);
    // Back to March mid-way: it turns round from where it is.
    await userEvent.click(button);
    await expect(Math.abs(drawnLength(card) - mid)).toBeLessThan((before - after) * 0.3);
    await waitFor(() => expect(drawnLength(card)).toBeCloseTo(before, 0), { timeout: 3000 });
  },
};

export const UpdateReducedMotion: Story = {
  name: 'Update: reduced motion draws new values at once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  render: updateRender,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await expect(host).not.toHaveClass('el-donut-chart--moves');
    await userEvent.click(canvasElement.querySelector('button') as HTMLElement);
    const card = canvasElement.querySelector('.el-donut-chart__slice') as SVGCircleElement;
    await expect(drawnLength(card)).toBeCloseTo(parseFloat(card.getAttribute('stroke-dasharray') ?? ''), 0);
  },
};

/** With legendToggle each row is a button: the total and the shares follow the slices shown. */
export const LegendToggle: Story = {
  name: 'Legend toggle and isolate',
  render: (args) => ({
    props: { ...args, data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data" legendToggle
        [size]="size" [totalLabel]="totalLabel" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const total = () => canvasElement.querySelector('.el-donut-chart__total')?.textContent?.trim();
    await expect(total()).toBe('2,000');
    const card = canvas.getByRole('button', { name: /^Card/ });
    await expect(card).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(card);
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await expect(total()).toBe('760');
    await expect(canvasElement.querySelectorAll('.el-donut-chart__slice')).toHaveLength(3);
    // Bank transfer is now 460 of 760.
    await expect(canvas.getByRole('button', { name: /^Bank transfer/ })).toHaveTextContent('60.5%');
    await expect(card).toHaveTextContent('Off');

    // Alt+Enter shows PayPal alone; Show all brings everything back.
    canvas.getByRole('button', { name: /^PayPal/ }).focus();
    await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
    await expect(total()).toBe('210');
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expect(total()).toBe('2,000');
    await waitFor(() => expect(canvas.getByRole('button', { name: /^Card/ })).toHaveFocus());

    // Focusing a row pulls its slice out.
    canvas.getByRole('button', { name: /^Invoice/ }).focus();
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.el-donut-chart__slice')[3]).toHaveClass('el-donut-chart__slice--active'),
    );
  },
};

/** Every slice switched off: the legend stays and the ring says so. */
export const LegendAllOff: Story = {
  name: 'Legend all off',
  render: (args) => ({
    props: { ...args, data: payments.slice(0, 2), hidden: ['Card', 'Bank transfer'] },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data" legendToggle
        [hiddenSlices]="hidden" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Every slice is switched off')).toBeVisible();
    await expect(canvas.getAllByRole('button', { pressed: false })).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expect(canvas.queryByText('Every slice is switched off')).toBeNull();
  },
};
