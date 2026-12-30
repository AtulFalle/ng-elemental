import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElQrCode } from './qr-code';

/** A made-up mark, inline so the stories never depend on the network. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#171717"/><path d="M11 27V13h11v4h-7v2h6v4h-6v4z" fill="#fafafa"/><circle cx="28" cy="25" r="3" fill="#fafafa"/></svg>',
)}`;

const svgOf = (root: Element, index = 0) =>
  root.querySelectorAll('el-qr-code svg')[index] as SVGSVGElement;
/** Modules per side including the quiet zone, from the viewBox. */
const extentOf = (svg: SVGSVGElement) =>
  Number(svg.getAttribute('viewBox')?.split(' ')[2]);
const fillOf = (root: Element, selector: string, index = 0) =>
  getComputedStyle(root.querySelectorAll(selector)[index]).fill;

const meta: Meta<ElQrCode> = {
  title: 'Components/QR Code',
  component: ElQrCode,
  argTypes: {
    errorLevel: { control: 'select', options: [undefined, 'L', 'M', 'Q', 'H'] },
    color: {
      control: 'select',
      options: ['neutral', 'primary', 'info', 'success', 'error'],
    },
    tone: { control: 'select', options: ['light', 'theme'] },
    size: { control: { type: 'number', min: 64, max: 480, step: 8 } },
    margin: { control: { type: 'number', min: 0, max: 8 } },
  },
  args: {
    value: 'https://example.com/tickets/2049?seat=14C',
    size: 160,
    margin: 4,
    color: 'neutral',
    tone: 'light',
    label: '',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElQrCode] },
    template: `<el-qr-code
      [value]="value"
      [errorLevel]="errorLevel"
      [size]="size"
      [margin]="margin"
      [color]="color"
      [tone]="tone"
      [label]="label"
    />`,
  }),
};

export default meta;
type Story = StoryObj<ElQrCode>;

/** A link at level M: version 3, 29 modules plus a quiet zone of 4 on each side. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const svg = svgOf(canvasElement);
    await expect(svg).toHaveAttribute('role', 'img');
    await expect(svg).toHaveAttribute(
      'aria-label',
      'QR code: https://example.com/tickets/2049?seat=14C',
    );
    await expect(extentOf(svg)).toBe(29 + 8);
    await expect(svg).toHaveAttribute('width', '160');
    await expect(svg.querySelector('path')?.getAttribute('d')).toMatch(
      /^M4 4h7v1h-7z/,
    );
  },
};

/** The same text at each level: more error correction needs a larger version. */
export const ErrorLevels: Story = {
  name: 'Error levels',
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1.5rem; font: 0.8125rem var(--el-font-sans)">
        @for (level of levels; track level) {
          <figure style="margin: 0; display: grid; gap: 0.5rem; justify-items: center">
            <el-qr-code value="https://example.com/tickets/2049?seat=14C" [errorLevel]="level" [size]="128" />
            <figcaption>{{ level }}</figcaption>
          </figure>
        }
      </div>`,
    props: { levels: ['L', 'M', 'Q', 'H'] },
  }),
  play: async ({ canvasElement }) => {
    const extents = [0, 1, 2, 3].map((i) => extentOf(svgOf(canvasElement, i)));
    // 41 bytes: version 3 at L and M, 4 at Q, 5 at H.
    await expect(extents).toEqual([37, 37, 41, 45]);
  },
};

/** Dark modules take a colour role. Each keeps enough contrast on the light tile to scan. */
export const Colors: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1rem">
        @for (color of colors; track color) {
          <el-qr-code value="Room 4.12, Thursday 10:00" [color]="color" [size]="112" />
        }
      </div>`,
    props: { colors: ['neutral', 'primary', 'info', 'success', 'error'] },
  }),
  play: async ({ canvasElement }) => {
    const fills = [0, 1, 2, 3, 4].map((i) =>
      fillOf(canvasElement, '.el-qr-code__modules', i),
    );
    await expect(new Set(fills).size).toBeGreaterThanOrEqual(4);
    await expect(fills[2]).toBe('rgb(29, 78, 216)');
  },
};

/**
 * In dark mode, `tone="light"` (the default) keeps the code dark on light, which every
 * reader handles. `tone="theme"` follows the page: light modules on a dark tile.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `
      <div data-el-theme="dark" style="display: flex; flex-wrap: wrap; gap: 1.5rem; padding: 1.5rem; background: var(--el-color-surface); color: var(--el-color-on-surface); font: 0.8125rem var(--el-font-sans)">
        <figure style="margin: 0; display: grid; gap: 0.5rem; justify-items: center">
          <el-qr-code value="https://example.com/app" [size]="128" />
          <figcaption>tone="light"</figcaption>
        </figure>
        <figure style="margin: 0; display: grid; gap: 0.5rem; justify-items: center">
          <el-qr-code value="https://example.com/app" tone="theme" [size]="128" />
          <figcaption>tone="theme"</figcaption>
        </figure>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(fillOf(canvasElement, '.el-qr-code__tile', 0)).toBe(
      'rgb(255, 255, 255)',
    );
    await expect(fillOf(canvasElement, '.el-qr-code__modules', 0)).toBe(
      'rgb(23, 23, 23)',
    );
    await expect(fillOf(canvasElement, '.el-qr-code__tile', 1)).toBe(
      'rgb(10, 10, 10)',
    );
    await expect(fillOf(canvasElement, '.el-qr-code__modules', 1)).toBe(
      'rgb(250, 250, 250)',
    );
  },
};

/** An image in the middle: level H by default, and the modules under it are left out. */
export const WithImage: Story = {
  name: 'With image',
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `<el-qr-code value="https://example.com/download" [image]="logo" [size]="200" />`,
    props: { logo: LOGO },
  }),
  play: async ({ canvasElement }) => {
    const svg = svgOf(canvasElement);
    const image = svg.querySelector('image');
    await expect(image).not.toBeNull();
    // 28 bytes at H: version 4, 33 modules. The image box is 7 modules, centred.
    await expect(extentOf(svg)).toBe(33 + 8);
    await expect(image).toHaveAttribute('x', String(13 + 4 + 0.5));
    await expect(image).toHaveAttribute('width', '6');
    // No module is drawn inside the box.
    await expect(svg.querySelector('path')?.getAttribute('d')).not.toMatch(
      /M(1[7-9]|2[0-3]) (1[7-9]|2[0-3])h/,
    );
  },
};

/** A label replaces the encoded text as the accessible name. */
export const WithLabel: Story = {
  name: 'With label',
  args: { label: 'Scan to open your ticket on your phone' },
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement)).toHaveAttribute(
      'aria-label',
      'Scan to open your ticket on your phone',
    );
  },
};

/** With no value there is no code, only a dashed box of the same size. */
export const Empty: Story = {
  args: { value: '' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toBeNull();
    const box = canvasElement.querySelector(
      '.el-qr-code__placeholder',
    ) as HTMLElement;
    await expect(box).toHaveAttribute('role', 'img');
    await expect(box).toHaveAttribute('aria-label', 'QR code: no value');
    await expect(box.getBoundingClientRect().width).toBe(160);
  },
};

/** Past 2,331 bytes at level M (version 40) the text does not fit, and the box says so. */
export const TooLong: Story = {
  name: 'Too long',
  args: { value: 'x'.repeat(2332) },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toBeNull();
    const box = canvasElement.querySelector(
      '.el-qr-code__placeholder--error',
    ) as HTMLElement;
    await expect(box).toHaveAttribute(
      'aria-label',
      'No QR code: the text is too long',
    );
    await expect(box).toHaveTextContent('Too long for a QR code');
  },
};

/** The largest version: 177 modules, still one path, shrunk to the container width. */
export const LargestVersion: Story = {
  name: 'Largest version, narrow container',
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `<div style="width: 240px"><el-qr-code [value]="text" errorLevel="L" [size]="480" /></div>`,
    props: { text: 'x'.repeat(2953) },
  }),
  play: async ({ canvasElement }) => {
    const svg = svgOf(canvasElement);
    await expect(extentOf(svg)).toBe(177 + 8);
    await expect(svg.getBoundingClientRect().width).toBe(240);
    await expect(svg.querySelectorAll('path').length).toBe(1);
  },
};

/** Right to left: the code itself never mirrors. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    moduleMetadata: { imports: [ElQrCode] },
    template: `<div dir="rtl"><el-qr-code value="https://example.com/tickets/2049?seat=14C" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      svgOf(canvasElement).querySelector('path')?.getAttribute('d'),
    ).toMatch(/^M4 4h7v1h-7z/);
  },
};
