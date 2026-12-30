import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElAvatar } from '../avatar/avatar';
import { ElButton } from '../button/button';
import { ElIcon } from '../icon/icon';
import {
  elIconChevronRight,
  elIconCopy,
  elIconFile,
  elIconGlobe,
  elIconKey,
  elIconSend,
} from '../icon/icons';
import { ElSlideToggle } from '../slide-toggle/slide-toggle';
import {
  ElItem,
  ElItemActions,
  ElItemDescription,
  ElItemGroup,
  ElItemMedia,
  ElItemTitle,
} from './item';

const imports = [
  ElItem,
  ElItemGroup,
  ElItemMedia,
  ElItemTitle,
  ElItemDescription,
  ElItemActions,
  ElIcon,
  ElAvatar,
  ElButton,
  ElSlideToggle,
];

const icons = {
  send: elIconSend,
  key: elIconKey,
  chevron: elIconChevronRight,
  file: elIconFile,
  globe: elIconGlobe,
  copy: elIconCopy,
};

const meta: Meta<ElItem> = {
  title: 'Components/Item',
  component: ElItem,
};

export default meta;
type Story = StoryObj<ElItem>;

// Sample settings of a fictional account.
export const SettingsGroup: Story = {
  name: 'Group with separators',
  render: () => ({
    props: { icons, manage: fn() },
    moduleMetadata: { imports },
    template: `<el-item-group style="max-width: 32rem;">
      <el-item>
        <el-icon elItemMedia [icon]="icons.send" />
        <label elItemTitle for="email-switch">Email notifications</label>
        <span elItemDescription>Weekly summary and mentions</span>
        <div elItemActions><el-slide-toggle inputId="email-switch" [checked]="true" /></div>
      </el-item>
      <el-item>
        <el-icon elItemMedia [icon]="icons.key" />
        <span elItemTitle>Two-factor sign-in</span>
        <span elItemDescription>Authenticator app added 3 Dec</span>
        <div elItemActions><el-button variant="outline" size="sm" (click)="manage()">Manage</el-button></div>
      </el-item>
      <el-item>
        <el-avatar elItemMedia="plain" initials="ML" />
        <a elItemTitle href="#members/maya">Maya Lindqvist</a>
        <span elItemDescription>maya&#64;example.com · Admin</span>
        <div elItemActions aria-hidden="true"><el-icon [icon]="icons.chevron" size="sm" /></div>
      </el-item>
    </el-item-group>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    await step('The group is a list of list items', async () => {
      const list = canvas.getByRole('list');
      await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
      await expect(list).toHaveClass('el-item-group--separators');
      const second = canvasElement.querySelectorAll('el-item')[1];
      await expect(getComputedStyle(second).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    });

    await step('The switch is named by the row title', async () => {
      await expect(canvas.getByRole('switch', { name: 'Email notifications' })).toBeChecked();
    });

    await step('The link is named by its title only', async () => {
      await expect(canvas.getByRole('link', { name: 'Maya Lindqvist' })).toHaveAttribute(
        'href',
        '#members/maya',
      );
    });
  },
};

export const Variants: Story = {
  render: () => ({
    props: { icons },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 0.75rem; max-width: 30rem;">
      <el-item>
        <el-icon elItemMedia [icon]="icons.file" />
        <span elItemTitle>Plain</span>
        <span elItemDescription>variant="plain", the default</span>
      </el-item>
      <el-item variant="outline">
        <el-icon elItemMedia [icon]="icons.file" />
        <span elItemTitle>Outline</span>
        <span elItemDescription>variant="outline"</span>
      </el-item>
      <el-item variant="muted">
        <el-icon elItemMedia [icon]="icons.file" />
        <span elItemTitle>Muted</span>
        <span elItemDescription>variant="muted"</span>
      </el-item>
      <el-item variant="outline" size="sm">
        <el-icon elItemMedia [icon]="icons.file" />
        <span elItemTitle>Small</span>
        <span elItemDescription>size="sm"</span>
      </el-item>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const [plain, outline, muted, small] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('el-item'),
    );
    await expect(getComputedStyle(plain).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(outline).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(muted).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(small.getBoundingClientRect().height).toBeLessThan(
      outline.getBoundingClientRect().height,
    );
  },
};

export const WholeRowLink: Story = {
  name: 'Whole row is a link',
  render: () => ({
    props: { icons, copy: fn(), open: fn() },
    moduleMetadata: { imports },
    template: `<div style="max-width: 30rem;">
      <el-item variant="outline">
        <el-icon elItemMedia [icon]="icons.globe" />
        <a elItemTitle href="#domains/example" (click)="$event.preventDefault(); open()">Whole row is a link</a>
        <span elItemDescription>Inner buttons stay separate</span>
        <div elItemActions>
          <el-button variant="outline" size="sm" ariaLabel="Copy domain" (click)="copy()">
            <el-icon [icon]="icons.copy" size="sm" /> Copy
          </el-button>
        </div>
      </el-item>
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const item = canvasElement.querySelector('el-item') as HTMLElement;
    const link = canvas.getByRole('link', { name: 'Whole row is a link' });
    const copy = canvas.getByRole('button', { name: 'Copy domain' });

    await step('A click on the description follows the link', async () => {
      await userEvent.click(canvas.getByText('Inner buttons stay separate'));
      await expect(link).toBeInTheDocument();
      const box = item.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + 8, box.top + box.height / 2);
      await expect(hit).toBe(link);
    });

    await step('The inner button stays on top and is named on its own', async () => {
      const box = copy.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      await expect(copy.contains(hit)).toBe(true);
    });

    await step('Tab reaches the link, then the button; the row shows the focus ring', async () => {
      link.focus();
      await expect(link).toHaveFocus();
      await userEvent.tab();
      await expect(copy).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(getComputedStyle(item).outlineStyle).toBe('solid');
    });
  },
};

export const WholeRowButton: Story = {
  name: 'Whole row is a button',
  render: () => ({
    props: { icons, pick: fn() },
    moduleMetadata: { imports },
    template: `<el-item-group [separators]="false" style="max-width: 24rem;">
      <el-item size="sm">
        <el-icon elItemMedia [icon]="icons.file" />
        <button elItemTitle type="button" (click)="pick('q4-report.pdf')">q4-report.pdf</button>
        <span elItemDescription>2.4 MB · edited yesterday</span>
      </el-item>
      <el-item size="sm">
        <el-icon elItemMedia [icon]="icons.file" />
        <button elItemTitle type="button" (click)="pick('budget-2027.xlsx')">budget-2027.xlsx</button>
        <span elItemDescription>310 KB · edited 2 Dec</span>
      </el-item>
    </el-item-group>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'budget-2027.xlsx' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    const rows = canvasElement.querySelectorAll('el-item');
    await expect(getComputedStyle(rows[1]).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    await expect(button).toHaveFocus();
  },
};

export const RightToLeft: Story = {
  name: 'Right to left, 320 px',
  render: () => ({
    props: { icons },
    moduleMetadata: { imports },
    template: `<div dir="rtl" style="width: 320px;">
      <el-item variant="outline">
        <el-icon elItemMedia [icon]="icons.key" />
        <span elItemTitle>Two-factor sign-in with a long title that wraps</span>
        <span elItemDescription>Authenticator app added 3 Dec</span>
        <div elItemActions><el-button variant="outline" size="sm">Manage</el-button></div>
      </el-item>
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const item = canvasElement.querySelector('el-item') as HTMLElement;
    const media = canvasElement.querySelector('.el-item-media') as HTMLElement;
    await expect(media.getBoundingClientRect().right).toBeGreaterThan(
      item.getBoundingClientRect().right - 40,
    );
    await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth + 1);
    await expect(canvas.getByRole('button', { name: 'Manage' })).toBeVisible();
  },
};
