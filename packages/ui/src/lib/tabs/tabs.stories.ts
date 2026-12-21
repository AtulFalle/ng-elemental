import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// indicator takes its duration from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElIcon } from '../icon/icon';
import { ElTab } from './tab';
import { ElTabContent } from './tab-content';
import { ElTabLabel } from './tab-label';
import { ElTabs } from './tabs';
import { TabsStoryHost } from '../../stories/tabs.story-host';

const meta: Meta<TabsStoryHost> = {
  title: 'Components/Tabs',
  component: TabsStoryHost,
  argTypes: {
    disabled: { control: 'boolean' },
    disableBilling: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    disabled: false,
    disableBilling: false,
    ariaLabel: 'Account',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [TabsStoryHost],
    },
    template: `
      <el-tabs-story-host
        [disabled]="disabled"
        [disableBilling]="disableBilling"
        [ariaLabel]="ariaLabel"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<TabsStoryHost>;

/** The indicator covers `item` (or its bottom edge, for tabs) once it stops moving. */
async function expectIndicatorOn(
  root: Element,
  indicatorClass: string,
  item: Element,
): Promise<void> {
  await waitFor(() => {
    const mark = root
      .querySelector(`.${indicatorClass}`)
      ?.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    expect(Math.abs((mark?.left ?? -999) - box.left)).toBeLessThan(1);
    expect(Math.abs((mark?.width ?? 0) - box.width)).toBeLessThan(1);
    expect(Math.abs((mark?.bottom ?? -999) - box.bottom)).toBeLessThan(1.5);
  });
}

const reduced = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};

export const WithDisabledTab: Story = {
  args: { disableBilling: true },
};

export const CustomLabels: Story = {
  render: () => ({
    props: { selected: 'profile' },
    moduleMetadata: {
      imports: [ElTabs, ElTab, ElTabContent, ElTabLabel, ElIcon],
    },
    template: `
      <el-tabs
        [value]="selected"
        (valueChange)="selected = $event"
        ariaLabel="Settings"
      >
        <el-tab value="profile">
          <ng-template elTabLabel>
            <el-icon name="user" size="sm" />
            Profile
          </ng-template>
          <ng-template elTabContent>
            <p>Name, email, and avatar settings.</p>
          </ng-template>
        </el-tab>
        <el-tab value="security">
          <ng-template elTabLabel>
            <el-icon name="shield-halved" size="sm" />
            Security
          </ng-template>
          <ng-template elTabContent>
            <p>Password, sessions, and two-factor authentication.</p>
          </ng-template>
        </el-tab>
      </el-tabs>
    `,
  }),
};

export const Overflow: Story = {
  render: () => ({
    props: { selected: 'one' },
    moduleMetadata: {
      imports: [ElTabs, ElTab, ElTabContent, ElTabLabel, ElIcon],
    },
    template: `
      <div style="max-width: 16rem">
        <el-tabs
          [value]="selected"
          (valueChange)="selected = $event"
          ariaLabel="Many sections"
        >
          <el-tab value="one">
            <ng-template elTabLabel>
              <el-icon name="house" size="sm" />
              Overview
            </ng-template>
            <ng-template elTabContent><p>One</p></ng-template>
          </el-tab>
          <el-tab value="two">
            <ng-template elTabLabel>
              <el-icon name="chart-line" size="sm" />
              Usage
            </ng-template>
            <ng-template elTabContent><p>Two</p></ng-template>
          </el-tab>
          <el-tab value="three">
            <ng-template elTabLabel>
              <el-icon name="users" size="sm" />
              Members
            </ng-template>
            <ng-template elTabContent><p>Three</p></ng-template>
          </el-tab>
          <el-tab value="four">
            <ng-template elTabLabel>
              <el-icon name="puzzle-piece" size="sm" />
              Integrations
            </ng-template>
            <ng-template elTabContent><p>Four</p></ng-template>
          </el-tab>
          <el-tab value="five">
            <ng-template elTabLabel>
              <el-icon name="file-invoice" size="sm" />
              Billing history
            </ng-template>
            <ng-template elTabContent><p>Five</p></ng-template>
          </el-tab>
          <el-tab value="six">
            <ng-template elTabLabel>
              <el-icon name="clipboard-list" size="sm" />
              Audit log
            </ng-template>
            <ng-template elTabContent><p>Six</p></ng-template>
          </el-tab>
        </el-tabs>
      </div>
    `,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [TabsStoryHost] },
    template: `<el-tabs-story-host ariaLabel="Account" />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const billing = canvas.getByRole('tab', { name: 'Billing' });

    await step('Pointer: selects tab', async () => {
      await userEvent.click(billing);
      await expect(billing).toHaveAttribute('aria-selected', 'true');
      await expect(canvas.getByText('Invoices, payment methods')).toBeVisible();
    });

    await step('Keyboard: ArrowRight moves selection', async () => {
      overview.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(billing).toHaveAttribute('aria-selected', 'true');
      await expect(billing).toHaveFocus();
    });

    await step('Home and End move across tabs', async () => {
      billing.focus();
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('tab', { name: 'Team' })).toHaveFocus();
      await userEvent.keyboard('{Home}');
      await expect(overview).toHaveFocus();
    });
  },
};

/** One underline moves between the tabs, including tabs scrolled out of view. */
export const SlidingIndicator: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const tab = (name: string) => canvas.getByRole('tab', { name });
    const list = canvas.getByRole('tablist');
    await expectIndicatorOn(
      canvasElement,
      'el-tabs__indicator',
      tab('Overview'),
    );
    await expect(list).not.toHaveAttribute('data-el-sliding');

    // Selecting another tab starts from the old place.
    await userEvent.click(tab('Usage'));
    await waitFor(() => expect(list).toHaveAttribute('data-el-sliding'));
    await expectIndicatorOn(canvasElement, 'el-tabs__indicator', tab('Usage'));

    await userEvent.keyboard('{End}');
    await expect(tab('Audit log')).toHaveFocus();
    await expectIndicatorOn(
      canvasElement,
      'el-tabs__indicator',
      tab('Audit log'),
    );

    // A label that gets wider moves the underline without animating.
    tab('Audit log').append(' (12 new)');
    await waitFor(() => expect(list).not.toHaveAttribute('data-el-sliding'));
    await expectIndicatorOn(
      canvasElement,
      'el-tabs__indicator',
      tab('Audit log (12 new)'),
    );
  },
};

export const SlidingIndicatorRtl: Story = {
  render: () => ({
    props: { selected: 'one' },
    moduleMetadata: { imports: [ElTabs, ElTab, ElTabContent] },
    template: `<div dir="rtl" style="max-width:16rem"><el-tabs [(value)]="selected" ariaLabel="Account">
      <el-tab value="one" label="Overview"><ng-template elTabContent>One</ng-template></el-tab>
      <el-tab value="two" label="Members"><ng-template elTabContent>Two</ng-template></el-tab>
      <el-tab value="three" label="Billing history"><ng-template elTabContent>Three</ng-template></el-tab>
    </el-tabs></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    for (const name of ['Members', 'Billing history', 'Overview']) {
      const tab = canvas.getByRole('tab', { name });
      await userEvent.click(tab);
      await expectIndicatorOn(canvasElement, 'el-tabs__indicator', tab);
    }
  },
};

/** No moving element: the selected tab draws its own underline. */
export const IndicatorReducedMotion: Story = {
  decorators: [reduced],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector('.el-tabs__indicator')).toBeNull();
    const [first, second] = canvas.getAllByRole('tab');
    await expect(getComputedStyle(first).borderBottomColor).not.toBe(
      getComputedStyle(second).borderBottomColor,
    );
  },
};
