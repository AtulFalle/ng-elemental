import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElWatermark } from './watermark';

/** A made-up mark, inline so the stories never depend on the network. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"><rect width="120" height="40" rx="8" fill="#dc2626"/><text x="60" y="26" font-family="sans-serif" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">DRAFT</text></svg>',
)}`;

const layerOf = (root: Element) =>
  root.querySelector(
    'el-watermark > .el-watermark__layer',
  ) as HTMLElement | null;

const CONTENT = `
  <article style="display: grid; gap: 0.75rem; padding: 1.5rem; min-height: 16rem; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md); background: var(--el-color-surface); color: var(--el-color-on-surface); font-family: var(--el-font-sans)">
    <h3 style="margin: 0">Q4 pricing review</h3>
    <p style="margin: 0">Team plan moves from 12 to 14 per seat on 1 February. Existing annual contracts keep their price until renewal.</p>
    <label style="display: grid; gap: 0.25rem; max-width: 20rem">Comment
      <input id="comment" style="font: inherit; padding: 0.375rem 0.5rem" />
    </label>
    <div><el-button id="approve" (click)="clicks = clicks + 1">Approve</el-button> <span id="clicks">{{ clicks }}</span></div>
  </article>`;

const meta: Meta<ElWatermark> = {
  title: 'Components/Watermark',
  component: ElWatermark,
  argTypes: {
    color: {
      control: 'select',
      options: ['neutral', 'primary', 'info', 'error'],
    },
    angle: { control: { type: 'range', min: -90, max: 90, step: 1 } },
    opacity: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    fontSize: { control: { type: 'number', min: 8, max: 48 } },
  },
  args: {
    text: 'Confidential',
    angle: -22,
    opacity: 0.12,
    fontSize: 14,
    color: 'neutral',
  },
  render: (args) => ({
    props: { ...args, clicks: 0 },
    moduleMetadata: { imports: [ElWatermark, ElButton] },
    template: `<el-watermark [text]="text" [angle]="angle" [opacity]="opacity" [fontSize]="fontSize" [color]="color">${CONTENT}</el-watermark>`,
  }),
};

export default meta;
type Story = StoryObj<ElWatermark>;

/** The layer covers the content, ignores the pointer and is hidden from screen readers. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    const layer = layerOf(canvasElement) as HTMLElement;
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    const style = getComputedStyle(layer);
    await expect(style.pointerEvents).toBe('none');
    await expect(style.position).toBe('absolute');
    await expect(style.opacity).toBe('0.12');
    await expect(style.maskImage).toMatch(/^url\("data:image\/png/);

    // The content under the layer is the one that gets the pointer and the keyboard.
    const button = canvasElement.querySelector(
      '#approve button',
    ) as HTMLElement;
    const rect = button.getBoundingClientRect();
    const hit = document.elementFromPoint(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
    );
    await expect(button.contains(hit)).toBe(true);
    await userEvent.click(button);
    await expect(canvasElement.querySelector('#clicks')).toHaveTextContent('1');
    const input = canvasElement.querySelector('#comment') as HTMLInputElement;
    await userEvent.click(input);
    await userEvent.keyboard('Looks right');
    await expect(input).toHaveValue('Looks right');
  },
};

/** One mark per line, from an array or a string with line breaks. */
export const MultipleLines: Story = {
  name: 'Multiple lines',
  args: {
    text: ['Ana Costa', 'ana.costa@example.com', '30 Dec 2026'],
    fontSize: 13,
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    const size = getComputedStyle(
      layerOf(canvasElement) as HTMLElement,
    ).maskSize;
    const [, height] = size.split(' ').map((part) => Number.parseFloat(part));
    // Three lines of 13 px at 1.4 line height, rotated, plus the gap, in two rows.
    await expect(height).toBeGreaterThan((3 * 13 * 1.4 + 72) * 2);
  },
};

/** Text takes a colour role, so it follows dark mode without a redraw. */
export const DarkMode: Story = {
  name: 'Dark mode',
  args: { color: 'error', opacity: 0.16 },
  render: (args) => ({
    props: { ...args, clicks: 0 },
    moduleMetadata: { imports: [ElWatermark, ElButton] },
    template: `<div data-el-theme="dark" style="padding: 1rem; background: var(--el-color-surface)"><el-watermark [text]="text" [opacity]="opacity" [color]="color">${CONTENT}</el-watermark></div>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    await expect(
      getComputedStyle(layerOf(canvasElement) as HTMLElement).backgroundColor,
    ).toBe('rgb(248, 113, 113)');
  },
};

/** An image instead of text, in its own colours. */
export const Image: Story = {
  render: () => ({
    props: { logo: LOGO, clicks: 0 },
    moduleMetadata: { imports: [ElWatermark, ElButton] },
    template: `<el-watermark [image]="logo" [imageWidth]="96" [opacity]="0.15" [gap]="[64, 56]">${CONTENT}</el-watermark>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    const style = getComputedStyle(layerOf(canvasElement) as HTMLElement);
    await expect(style.backgroundImage).toMatch(/^url\("data:image\/png/);
    await expect(style.maskImage).toBe('none');
  },
};

/** Removing the layer, or changing its style or attributes, puts it back as it was. */
export const PutBack: Story = {
  name: 'Put back after removal',
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    const layer = layerOf(canvasElement) as HTMLElement;
    const style = layer.getAttribute('style');

    layer.remove();
    await waitFor(() => expect(layerOf(canvasElement)).toBe(layer));

    layer.style.display = 'none';
    await waitFor(() => expect(layer.getAttribute('style')).toBe(style));

    layer.removeAttribute('aria-hidden');
    layer.setAttribute('hidden', '');
    await waitFor(() => expect(layer).toHaveAttribute('aria-hidden', 'true'));
    await expect(layer.hasAttribute('hidden')).toBe(false);
  },
};

/** The layer asks the browser to print its colours, so it prints with the page. */
export const Print: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
    await expect(
      getComputedStyle(layerOf(canvasElement) as HTMLElement).printColorAdjust,
    ).toBe('exact');
  },
};

/** With no text and no image there is no layer. */
export const Empty: Story = {
  args: { text: '' },
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(layerOf(canvasElement)).toBeNull();
    await expect(canvasElement.querySelector('#approve')).not.toBeNull();
  },
};

/** Right to left content keeps the same layer. */
export const RightToLeft: Story = {
  name: 'Right to left',
  args: { text: 'سري' },
  render: (args) => ({
    props: { ...args, clicks: 0 },
    moduleMetadata: { imports: [ElWatermark, ElButton] },
    template: `<div dir="rtl"><el-watermark [text]="text">${CONTENT}</el-watermark></div>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(layerOf(canvasElement)).not.toBeNull());
  },
};
