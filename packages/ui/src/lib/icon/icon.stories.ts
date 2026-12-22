import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { Component } from '@angular/core';
import { expect, spyOn } from 'storybook/test';
import {
  EL_ICON_FONT,
  ElIcon,
  provideElIcons,
  type ElIconData,
} from './icon';

const check: ElIconData = {
  name: 'demo-check',
  shapes: [{ path: 'M4.75 12.75 9.5 17.5 19.25 6.75' }],
};
const search: ElIconData = {
  name: 'demo-search',
  shapes: [{ circle: [10.75, 10.75, 6.5] }, { path: 'M15.5 15.5 20.25 20.25' }],
};
const calendar: ElIconData = {
  name: 'demo-calendar',
  shapes: [
    { rect: [3.75, 5.25, 16.5, 15, 2.25] },
    { path: 'M3.75 10H20.25M8 3V7M16 3V7' },
    { circle: [12, 15, 1.25], fill: true },
  ],
};
const forward: ElIconData = {
  name: 'demo-forward',
  mirror: true,
  shapes: [{ path: 'M4.5 12H19.5M13.5 6 19.5 12 13.5 18' }],
};

const all = [check, search, calendar, forward];
const row =
  'display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; color: var(--el-color-on-surface);';

@Component({
  selector: 'el-icon-nested-host',
  imports: [ElIcon],
  providers: [
    provideElIcons({ ...calendar, name: 'demo-check' }, forward),
  ],
  template: `
    <el-icon data-testid="replaced" name="demo-check" />
    <el-icon data-testid="added" name="demo-forward" />
    <el-icon data-testid="inherited" name="demo-search" />
  `,
})
class NestedHost {}

const meta: Meta<ElIcon> = {
  title: 'Components/Icon',
  component: ElIcon,
  decorators: [applicationConfig({ providers: [provideElIcons(...all)] })],
  argTypes: {
    name: { control: 'select', options: all.map((icon) => icon.name) },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    strokeWidth: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
    decorative: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    name: 'demo-check',
    size: 'md',
    strokeWidth: 1.75,
    decorative: true,
    label: '',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElIcon] },
    template: `<el-icon [name]="name" [size]="size" [strokeWidth]="strokeWidth" [decorative]="decorative" [label]="label" />`,
  }),
};

export default meta;
type Story = StoryObj<ElIcon>;

const part = (root: HTMLElement, id: string): HTMLElement => {
  const host = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!host) {
    throw new Error(`missing ${id}`);
  }
  return host;
};

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('.el-icon');
    const path = canvasElement.querySelector('svg path');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).not.toHaveAttribute('role');
    await expect(path).toHaveAttribute('d', check.shapes[0].path);
    await expect(path?.namespaceURI).toBe('http://www.w3.org/2000/svg');
  },
};

/** The icon as an object: no registration, and the build checks that it exists. */
export const FromData: Story = {
  render: () => ({
    props: { calendar, search },
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon data-testid="calendar" [icon]="calendar" />
      <el-icon data-testid="both" [icon]="search" name="demo-check" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = part(canvasElement, 'calendar');
    await expect(host.querySelector('rect')).toHaveAttribute('rx', '2.25');
    await expect(host.querySelector('rect')).not.toHaveAttribute('fill');
    await expect(host.querySelector('circle')).toHaveAttribute(
      'fill',
      'currentColor',
    );
    await expect(
      part(canvasElement, 'both').querySelector('circle'),
    ).not.toBeNull();
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row} --el-icon-size-sm: 14px; --el-icon-size-md: 18px; --el-icon-size-lg: 20px">
      <el-icon data-testid="sm" name="demo-calendar" size="sm" />
      <el-icon data-testid="md" name="demo-calendar" />
      <el-icon data-testid="lg" name="demo-calendar" size="lg" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const width = (id: string) =>
      part(canvasElement, id).querySelector('svg')?.getBoundingClientRect()
        .width;
    await expect(width('sm')).toBe(14);
    await expect(width('md')).toBe(18);
    await expect(width('lg')).toBe(20);
  },
};

export const LineWidthAndColour: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon name="demo-search" size="lg" strokeWidth="1.25" />
      <el-icon name="demo-search" size="lg" />
      <el-icon name="demo-search" size="lg" strokeWidth="2.5" />
      <span data-testid="colour" style="color: rgb(20, 110, 60)"><el-icon name="demo-check" size="lg" /></span>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const widths = Array.from(canvasElement.querySelectorAll('svg')).map(
      (svg) => svg.getAttribute('stroke-width'),
    );
    await expect(widths).toEqual(['1.25', '1.75', '2.5', '1.75']);
    const path = part(canvasElement, 'colour').querySelector('path');
    await expect(path && getComputedStyle(path).stroke).toBe(
      'rgb(20, 110, 60)',
    );
  },
};

export const Labelled: Story = {
  args: { decorative: false, label: 'Paid' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'Paid' })).toBeVisible();
    await expect(canvasElement.querySelector('.el-icon')).not.toHaveAttribute(
      'aria-hidden',
    );
  },
};

export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div dir="rtl" style="${row}">
      <el-icon data-testid="mirrored" name="demo-forward" size="lg" />
      <el-icon data-testid="same" name="demo-check" size="lg" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const transform = (id: string) => {
      const svg = part(canvasElement, id).querySelector('svg');
      return svg && getComputedStyle(svg).transform;
    };
    await expect(transform('mirrored')).toBe('matrix(-1, 0, 0, 1, 0, 0)');
    await expect(transform('same')).toBe('none');
  },
};

/** Icons registered on a component or a route are added to those of the app. */
export const NestedRegistration: Story = {
  render: () => ({
    moduleMetadata: { imports: [NestedHost] },
    template: `<el-icon-nested-host />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      part(canvasElement, 'replaced').querySelector('rect'),
    ).not.toBeNull();
    await expect(
      part(canvasElement, 'added').querySelector('svg'),
    ).not.toBeNull();
    await expect(
      part(canvasElement, 'inherited').querySelector('circle'),
    ).not.toBeNull();
  },
};

export const UnknownName: Story = {
  decorators: [
    applicationConfig({
      providers: [{ provide: EL_ICON_FONT, useValue: null }],
    }),
  ],
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined);
    return () => warn.mockRestore();
  },
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<el-icon name="no-such-icon" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toBeNull();
    await expect(canvasElement.querySelector('.el-icon')?.className).toBe(
      'el-icon el-icon--md',
    );
    await expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('no icon named "no-such-icon"'),
    );
  },
};

/** Names that are not registered use the icon font, with `provideElFontAwesome()`. */
export const FontAwesome: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon name="magnifying-glass" />
      <el-icon name="heart" variant="regular" />
      <el-icon name="github" variant="brands" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const icons = canvasElement.querySelectorAll('.el-icon');
    await expect(icons[0]).toHaveClass('fa-solid', 'fa-magnifying-glass');
    await expect(icons[1]).toHaveClass('fa-regular', 'fa-heart');
    await expect(icons[2]).toHaveClass('fa-brands', 'fa-github');
  },
};
