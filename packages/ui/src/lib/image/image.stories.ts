import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElImage, resolveImageSource } from './image';

/** Inline SVGs so the stories never depend on the network. */
const svg = (fill: string, label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${fill}"/><circle cx="620" cy="140" r="70" fill="#fde68a"/><path d="M0 500 L260 220 L430 400 L560 280 L800 500 Z" fill="#166534"/><text x="40" y="470" font-family="sans-serif" font-size="36" fill="#ffffff">${label}</text></svg>`,
  )}`;

const LANDSCAPE = svg('#0ea5e9', 'Lake District, 800×500');
const FALLBACK = svg('#64748b', 'Fallback image');
const BROKEN = 'data:image/png;base64,broken';

const meta: Meta<ElImage> = {
  title: 'Components/Image',
  component: ElImage,
  argTypes: {
    fit: { control: 'select', options: ['cover', 'contain'] },
    radius: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    loading: { control: 'select', options: ['lazy', 'eager'] },
    ratio: { control: 'text' },
    src: { control: 'text' },
    alt: { control: 'text' },
  },
  args: {
    src: LANDSCAPE,
    alt: 'Lake with hills at sunrise',
    ratio: '16/9',
    fit: 'cover',
    radius: 'md',
    loading: 'eager',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElImage] },
    template: `<div style="max-width: 28rem">
      <el-image
        [src]="src"
        [alt]="alt"
        [ratio]="ratio"
        [fit]="fit"
        [radius]="radius"
        [loading]="loading"
      />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElImage>;

export const Default: Story = {
  play: async ({ canvasElement, canvas }) => {
    const img = canvas.getByRole('img', { name: 'Lake with hills at sunrise' });
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-image--loaded'));
    await expect(host).not.toHaveAttribute('aria-busy');
    await expect(img).toHaveAttribute('loading', 'eager');
    const box = host.getBoundingClientRect();
    await expect(Math.round((box.width / box.height) * 100)).toBe(178);
  },
};

export const SquareContain: Story = {
  args: { ratio: '1', fit: 'contain', radius: 'lg' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-image--loaded'));
    const box = host.getBoundingClientRect();
    await expect(Math.round(box.width)).toBe(Math.round(box.height));
    await expect(host).toHaveClass('el-image--contain');
  },
};

export const Fallback: Story = {
  render: () => ({
    props: { src: BROKEN, fallback: FALLBACK, loadedSrc: '' },
    moduleMetadata: { imports: [ElImage] },
    template: `<div style="max-width: 28rem">
      <el-image
        [src]="src"
        [fallbackSrc]="fallback"
        alt="Product photo"
        ratio="16/9"
        loading="eager"
        (loaded)="loadedSrc = $event"
      />
      <p data-testid="loaded" style="font: 0.75rem var(--el-font-sans)">{{ loadedSrc === fallback ? 'Showing fallback' : 'Waiting' }}</p>
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-image--loaded'));
    await expect(
      canvas.getByRole('img', { name: 'Product photo' }),
    ).toHaveAttribute('src', FALLBACK);
    await expect(canvas.getByTestId('loaded')).toHaveTextContent(
      'Showing fallback',
    );
  },
};

export const ErrorState: Story = {
  render: () => ({
    props: { src: BROKEN, failed: false },
    moduleMetadata: { imports: [ElImage] },
    template: `<div style="max-width: 28rem">
      <el-image [src]="src" alt="Invoice scan, page 1" ratio="4/3" loading="eager" (failed)="failed = true" />
      <p data-testid="failed" style="font: 0.75rem var(--el-font-sans)">{{ failed ? 'Failed' : 'Pending' }}</p>
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-image--error'));
    const fallback = canvas.getByRole('img', { name: 'Invoice scan, page 1' });
    await expect(fallback.tagName).toBe('SPAN');
    await expect(canvas.getByTestId('failed')).toHaveTextContent('Failed');
    await expect(resolveImageSource('a.png', 'b.png', new Set(['a.png']))).toBe(
      'b.png',
    );
    await expect(
      resolveImageSource('a.png', '', new Set(['a.png'])),
    ).toBeNull();
  },
};

export const Decorative: Story = {
  args: { alt: '' },
  play: async ({ canvasElement, canvas }) => {
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-image--loaded'));
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(host.querySelector('img')).toHaveAttribute('alt', '');
  },
};

/** Lazy image far below the fold: the browser has not requested it yet. */
export const LazyOffscreen: Story = {
  render: () => ({
    props: { src: LANDSCAPE },
    moduleMetadata: { imports: [ElImage] },
    template: `<div style="max-width: 28rem">
      <p style="font: 0.875rem var(--el-font-sans)">Scroll down: the image loads when it gets close to the viewport.</p>
      <div style="height: 500vh"></div>
      <el-image [src]="src" alt="Gallery photo" ratio="3/2" loading="lazy" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-image') as HTMLElement;
    await expect(host).toHaveClass('el-image--loading');
    await expect(host).toHaveAttribute('aria-busy', 'true');
    await expect(host.querySelector('img')).toHaveAttribute('loading', 'lazy');
    await expect(host.querySelector('.el-image__placeholder')).not.toBeNull();
  },
};

export const IntrinsicSize: Story = {
  render: () => ({
    props: { src: LANDSCAPE },
    moduleMetadata: { imports: [ElImage] },
    template: `<div style="max-width: 20rem">
      <el-image [src]="src" alt="Lake with hills at sunrise" width="800" height="500" radius="none" loading="eager" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const img = canvas.getByRole('img', { name: 'Lake with hills at sunrise' });
    await expect(img).toHaveAttribute('width', '800');
    await waitFor(() =>
      expect(img.getBoundingClientRect().width).toBeLessThanOrEqual(320),
    );
  },
};
