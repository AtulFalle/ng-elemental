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
  provideElIconOverrides,
  provideElIconResolver,
  provideElIcons,
  type ElIconData,
} from './icon';
import { ElCheckbox } from '../checkbox/checkbox';
import { ElPagination } from '../pagination/pagination';
import { elIconFromSvg, elIconsFromSvg } from './icon-from-svg';
import {
  elCoreIcons,
  elIconCalendar,
  elIconCheck,
  elIconSearch,
  elIcons,
} from './icons';

const invoice: ElIconData = {
  name: 'invoice',
  shapes: [
    {
      path: 'M5.75 3.75H18.25V20.25L15.1 18.25 12 20.25 8.9 18.25 5.75 20.25Z',
    },
    { path: 'M9 8.25H15M9 12.25H13' },
    { circle: [15, 12.25, 0.6], fill: true },
  ],
};

const row =
  'display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; color: var(--el-color-on-surface);';

@Component({
  selector: 'el-icon-nested-host',
  imports: [ElIcon],
  providers: [provideElIcons({ ...elIconCalendar, name: 'check' }, invoice)],
  template: `
    <el-icon data-testid="replaced" name="check" />
    <el-icon data-testid="added" name="invoice" />
    <el-icon data-testid="inherited" name="search" />
  `,
})
class NestedHost {}

const meta: Meta<ElIcon> = {
  title: 'Components/Icon',
  component: ElIcon,
  decorators: [
    applicationConfig({ providers: [provideElIcons(...elCoreIcons)] }),
  ],
  argTypes: {
    name: { control: 'select', options: elCoreIcons.map((icon) => icon.name) },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    strokeWidth: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
    decorative: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    name: 'check',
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
    await expect(path).toHaveAttribute('d', elIconCheck.shapes[0].path);
    await expect(path?.namespaceURI).toBe('http://www.w3.org/2000/svg');
  },
};

/** All icons that come with the library. */
export const AllIcons: Story = {
  render: () => ({
    props: { icons: elIcons },
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: 1.5rem 0.5rem; color: var(--el-color-on-surface); font: 0.75rem var(--el-font-sans);">
      @for (icon of icons; track icon.name) {
        <div style="display: grid; justify-items: center; gap: 0.5rem;">
          <el-icon [icon]="icon" size="lg" />{{ icon.name }}
        </div>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const drawings = Array.from(canvasElement.querySelectorAll('svg'));
    await expect(drawings).toHaveLength(elIcons.length);
    // Every drawing keeps to the grid: 3 units free on each side for the line.
    const outside = drawings.filter((svg) => {
      const box = svg.getBBox();
      return (
        box.x < 3 ||
        box.y < 3 ||
        box.x + box.width > 21 ||
        box.y + box.height > 21
      );
    });
    await expect(
      outside.map((svg) => elIcons[drawings.indexOf(svg)].name),
    ).toEqual([]);
  },
};

/** The icon as an object: no registration, and the build checks that it exists. */
export const FromData: Story = {
  render: () => ({
    props: { invoice, search: elIconSearch },
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon data-testid="invoice" [icon]="invoice" />
      <el-icon data-testid="both" [icon]="search" name="check" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = part(canvasElement, 'invoice');
    await expect(host.querySelector('path')).not.toHaveAttribute('fill');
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
      <el-icon data-testid="sm" name="calendar" size="sm" />
      <el-icon data-testid="md" name="calendar" />
      <el-icon data-testid="lg" name="calendar" size="lg" />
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
      <el-icon name="search" size="lg" strokeWidth="1.25" />
      <el-icon name="search" size="lg" />
      <el-icon name="search" size="lg" strokeWidth="2.5" />
      <span data-testid="colour" style="color: rgb(20, 110, 60)"><el-icon name="check" size="lg" /></span>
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
      <el-icon data-testid="mirrored" name="arrow-right" size="lg" />
      <el-icon data-testid="same" name="check" size="lg" />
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

/** Font Awesome names of the icons in the set still work, with a warning. */
export const OldName: Story = {
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined);
    return () => warn.mockRestore();
  },
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<el-icon name="magnifying-glass" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('circle')).toHaveAttribute(
      'r',
      '7',
    );
    await expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('"magnifying-glass" is another name of "search"'),
    );
  },
};

/** Icons from SVG files: a line icon, a solid one on another grid, and an unsafe one. */
export const FromSvg: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideElIcons(
          ...elIconsFromSvg({
            flag: `<svg viewBox="0 0 24 24" fill="none" stroke="#c00" stroke-width="2"><path d="M6 21V4H18L15 8L18 12H6"/></svg>`,
            tag: `<svg viewBox="0 -960 960 960"><path fill-rule="evenodd" d="M160-800H480L840-440L520-120L160-480ZM280-680V-600H360V-680Z"/></svg>`,
            unsafe: `<svg viewBox="0 0 24 24" onload="window.hacked = 1"><script>window.hacked = 1</script><path d="M4 12H20" stroke="red" onclick="window.hacked = 1"/></svg>`,
          }),
        ),
      ],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon data-testid="flag" name="flag" size="lg" />
      <el-icon data-testid="tag" name="tag" size="lg" />
      <el-icon data-testid="wide" name="tag" size="lg" strokeWidth="1.5" />
      <el-icon data-testid="unsafe" name="unsafe" size="lg" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const svg = (id: string) => part(canvasElement, id).querySelector('svg');
    await expect(svg('flag')).toHaveAttribute('stroke-width', '2');
    await expect(svg('flag')?.querySelector('path')).not.toHaveAttribute(
      'stroke',
    );
    await expect(svg('tag')).toHaveAttribute('viewBox', '0 -960 960 960');
    await expect(svg('tag')?.querySelector('path')).toHaveAttribute(
      'stroke',
      'none',
    );
    await expect(svg('tag')?.querySelector('path')).toHaveAttribute(
      'fill-rule',
      'evenodd',
    );
    // The line width is given for a 24 grid and scales to the grid of the icon.
    await expect(svg('wide')).toHaveAttribute('stroke-width', '60');
    await expect(svg('unsafe')?.innerHTML).not.toMatch(/script|onclick|red/);
    await expect(window).not.toHaveProperty('hacked');
  },
};

const thickCheck = elIconFromSvg(
  'thick-check',
  '<svg viewBox="0 0 16 16"><path d="M2 8L4 6L7 9L12.500 3L14.500 5L7 13Z"/></svg>',
);
const triangle = elIconFromSvg(
  'triangle',
  '<svg viewBox="0 0 16 16"><path d="M11 3V13L4 8Z"/></svg>',
);

/** Replacing an icon of the library changes it in every component. */
export const Overrides: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideElIconOverrides({ check: thickCheck, 'chevron-left': triangle }),
      ],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElIcon, ElCheckbox, ElPagination] },
    template: `<div style="${row}">
      <el-icon data-testid="icon" name="check" />
      <el-checkbox data-testid="checkbox" [checked]="true">Paid</el-checkbox>
      <div dir="rtl"><el-pagination data-testid="pages" [length]="50" [pageSize]="10" /></div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const path = thickCheck.shapes[0].path;
    for (const id of ['icon', 'checkbox']) {
      await expect(
        part(canvasElement, id).querySelector('path'),
      ).toHaveAttribute('d', path);
    }
    // The replacement of a chevron still turns around in right-to-left text.
    const previous = part(canvasElement, 'pages')
      .querySelector(`path[d="${triangle.shapes[0].path}"]`)
      ?.closest('.el-icon');
    await expect(previous).toHaveClass('el-icon--mirror');
  },
};

/** Names that are not registered can come from a whole set. */
export const Resolver: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideElIconResolver((name) =>
          name === 'set-flag'
            ? elIconFromSvg(
                name,
                '<svg viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2"><path d="M6 21V4H18"/></svg>',
              )
            : null,
        ),
      ],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElIcon] },
    template: `<div style="${row}">
      <el-icon data-testid="set" name="set-flag" />
      <el-icon data-testid="ours" name="search" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      part(canvasElement, 'set').querySelector('path'),
    ).toHaveAttribute('d', 'M6 21V4H18');
    await expect(
      part(canvasElement, 'ours').querySelector('circle'),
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
      <el-icon name="truck" />
      <el-icon name="heart" variant="regular" />
      <el-icon name="github" variant="brands" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const icons = canvasElement.querySelectorAll('.el-icon');
    await expect(icons[0]).toHaveClass('fa-solid', 'fa-truck');
    await expect(icons[1]).toHaveClass('fa-regular', 'fa-heart');
    await expect(icons[2]).toHaveClass('fa-brands', 'fa-github');
  },
};
