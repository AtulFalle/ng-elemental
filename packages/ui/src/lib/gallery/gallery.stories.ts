import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { provideElMotion } from '../motion/motion';
import { ElGallery, type ElGalleryItem } from './gallery';

/** Self-contained sample pictures: flat landscapes drawn in SVG. */
const scene = (sky: string, ground: string, sun: string, peak: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${sky}"/><circle cx="900" cy="200" r="90" fill="${sun}"/><path d="M0 800 L${peak} 330 L640 620 L860 420 L1200 800 Z" fill="${ground}"/></svg>`,
  )}`;

const photos: ElGalleryItem[] = [
  { src: scene('#bae6fd', '#166534', '#fde68a', 320), alt: 'Green hills under a pale blue sky', caption: 'Sample picture 1: morning over the hills' },
  { src: scene('#fed7aa', '#9a3412', '#fef3c7', 420), alt: 'Red rocks under an orange sky', caption: 'Sample picture 2: desert at sunset' },
  { src: scene('#1e293b', '#334155', '#e2e8f0', 260), alt: 'Dark hills under a night sky with a full moon', caption: 'Sample picture 3: night' },
  { src: scene('#e0e7ff', '#4338ca', '#fafafa', 500), alt: 'Blue mountains under a white sun' },
  { src: scene('#dcfce7', '#15803d', '#facc15', 380), alt: 'A green valley with a yellow sun', caption: 'Sample picture 5: valley' },
  { src: scene('#f1f5f9', '#64748b', '#cbd5e1', 300), alt: 'Grey hills under a grey sky', caption: 'Sample picture 6: fog' },
];

interface GalleryArgs {
  loop: boolean;
  zoomable: boolean;
  ratio: string;
}

const meta: Meta<GalleryArgs> = {
  title: 'Components/Gallery',
  args: { loop: true, zoomable: true, ratio: '1' },
  render: (args) => ({
    props: { ...args, photos },
    moduleMetadata: { imports: [ElGallery] },
    template: `<div style="max-width: 40rem">
      <el-gallery label="Sample landscapes" [items]="photos" [loop]="loop" [zoomable]="zoomable" [ratio]="ratio" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<GalleryArgs>;

const dialog = () => within(document.body).findByRole('dialog', { name: 'Sample landscapes' });
const counter = (el: HTMLElement) => el.querySelector('.el-gallery__count')?.textContent?.trim();

/** Thumbnails in a list; a click opens the lightbox on that picture, with focus inside. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Sample landscapes' });
    const thumbs = within(list).getAllByRole('button');
    await expect(thumbs).toHaveLength(6);
    await expect(thumbs[1]).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(within(thumbs[1]).getByAltText('Red rocks under an orange sky')).toBeInTheDocument();

    await userEvent.click(thumbs[1]);
    const box = await dialog();
    await expect(box).toHaveAttribute('open');
    await expect(counter(box)).toBe('2 of 6');
    await expect(within(box).getByText('Sample picture 2: desert at sunset')).toBeVisible();
    await expect(within(box).getByRole('button', { name: 'Close' })).toHaveFocus();
    await expect(within(box).getByRole('list', { name: 'Pictures' })).toBeVisible();
    const current = box.querySelector('.el-gallery__strip-thumb[aria-current="true"]');
    await expect(current?.querySelector('img')).toHaveAttribute('alt', 'Red rocks under an orange sky');
    await userEvent.click(within(box).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(document.querySelector('.el-gallery__lightbox')).toBeNull());
  },
};

/** Arrow keys, Home and End move; Escape closes and focus goes back to the current thumbnail. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const thumbs = within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button');
    thumbs[0].focus();
    await userEvent.keyboard('{Enter}');
    const box = await dialog();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(counter(box)).toBe('3 of 6');
    await waitFor(() =>
      expect(box.querySelector('[aria-live="polite"]')).toHaveTextContent(
        'Picture 3 of 6: Sample picture 3: night',
      ),
    );
    await userEvent.keyboard('{ArrowLeft}');
    await expect(counter(box)).toBe('2 of 6');
    await userEvent.keyboard('{End}');
    await expect(counter(box)).toBe('6 of 6');
    // Loop is on: next after the last is the first.
    await userEvent.keyboard('{ArrowRight}');
    await expect(counter(box)).toBe('1 of 6');
    // And previous before the first is the last.
    await userEvent.keyboard('{ArrowLeft}');
    await expect(counter(box)).toBe('6 of 6');
    await userEvent.keyboard('{Home}{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(counter(box)).toBe('4 of 6');
    // A picture without a caption is announced by its alt text.
    await waitFor(() =>
      expect(box.querySelector('[aria-live="polite"]')).toHaveTextContent(
        'Picture 4 of 6: Blue mountains under a white sun',
      ),
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('.el-gallery__lightbox')).toBeNull());
    await waitFor(() => expect(thumbs[3]).toHaveFocus());
  },
};

/** Without loop, previous is off on the first picture and next on the last. */
export const NoLoop: Story = {
  args: { loop: false },
  play: async ({ canvas }) => {
    await userEvent.click(within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button')[0]);
    const box = await dialog();
    const previous = within(box).getByRole('button', { name: 'Previous picture' });
    const next = within(box).getByRole('button', { name: 'Next picture' });
    await expect(previous).toBeDisabled();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(counter(box)).toBe('1 of 6');
    await userEvent.click(next);
    await expect(counter(box)).toBe('2 of 6');
    await expect(previous).toBeEnabled();
    await userEvent.keyboard('{End}{ArrowRight}');
    await expect(counter(box)).toBe('6 of 6');
    await expect(next).toBeDisabled();
    await userEvent.keyboard('{Escape}');
  },
};

/** Zoom is a toggle button; + and − zoom in and out, and the picture scrolls while zoomed. */
export const Zoom: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button')[2]);
    const box = await dialog();
    const zoom = within(box).getByRole('button', { name: 'Zoom' });
    await expect(zoom).toHaveAttribute('aria-pressed', 'false');
    // A click on the picture zooms in, and another zooms out.
    const image = box.querySelector('.el-gallery__image') as HTMLElement;
    await expect(image).toHaveAttribute('alt', 'Dark hills under a night sky with a full moon');
    const click = () => {
      const rect = image.getBoundingClientRect();
      const at = { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
      image.dispatchEvent(new PointerEvent('pointerdown', at));
      image.dispatchEvent(new PointerEvent('pointerup', at));
    };
    click();
    await waitFor(() => expect(zoom).toHaveAttribute('aria-pressed', 'true'));
    click();
    await waitFor(() => expect(zoom).toHaveAttribute('aria-pressed', 'false'));
    await userEvent.click(zoom);
    await expect(zoom).toHaveAttribute('aria-pressed', 'true');
    const stage = box.querySelector('.el-gallery__stage') as HTMLElement;
    await expect(stage).toHaveClass('el-gallery__stage--zoomed');
    await waitFor(() => expect(stage.scrollWidth).toBeGreaterThan(stage.clientWidth));
    // While zoomed, arrow keys scroll instead of changing the picture.
    box.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(counter(box)).toBe('3 of 6');
    await userEvent.keyboard('-');
    await expect(zoom).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard('+');
    await expect(zoom).toHaveAttribute('aria-pressed', 'true');
    // Moving to another picture ends zoom.
    await userEvent.click(within(box).getByRole('button', { name: 'Next picture' }));
    await expect(counter(box)).toBe('4 of 6');
    await expect(zoom).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard('{Escape}');
  },
};

/** The strip jumps to a picture; a touch swipe turns it. */
export const StripAndSwipe: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button')[0]);
    const box = await dialog();
    const strip = within(box).getByRole('list', { name: 'Pictures' });
    await userEvent.click(within(strip).getAllByRole('button')[4]);
    await expect(counter(box)).toBe('5 of 6');
    const stage = box.querySelector('.el-gallery__stage') as HTMLElement;
    const swipe = (from: number, to: number) => {
      const y = stage.getBoundingClientRect().top + 100;
      stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: from, clientY: y }));
      stage.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: to, clientY: y }));
    };
    swipe(300, 150);
    await waitFor(() => expect(counter(box)).toBe('6 of 6'));
    swipe(150, 300);
    await waitFor(() => expect(counter(box)).toBe('5 of 6'));
    // A short move is not a swipe.
    swipe(300, 280);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(counter(box)).toBe('5 of 6');
    await userEvent.keyboard('{Escape}');
  },
};

/** Right to left: the left arrow key shows the next picture. */
export const RightToLeft: Story = {
  render: (args) => ({
    props: { ...args, photos },
    moduleMetadata: { imports: [ElGallery] },
    template: `<div dir="rtl" style="max-width: 40rem">
      <el-gallery label="Sample landscapes" [items]="photos" ratio="4 / 3" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button')[0]);
    const box = await dialog();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(counter(box)).toBe('2 of 6');
    await userEvent.keyboard('{ArrowRight}');
    await expect(counter(box)).toBe('1 of 6');
    await userEvent.keyboard('{Escape}');
  },
};

/** Narrow screens hide the side buttons; the strip, keys and swipes still move. */
export const Narrow: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: (args) => ({
    props: { ...args, photos },
    moduleMetadata: { imports: [ElGallery] },
    template: `<div style="max-width: 320px">
      <el-gallery label="Sample landscapes" [items]="photos" style="--el-gallery-min: 6rem" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const thumbs = within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button');
    await expect(thumbs[0].getBoundingClientRect().width).toBeLessThanOrEqual(160);
  },
};

/** Reduced motion: pictures change at once, without a slide. */
export const ReducedMotion: Story = {
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-gallery') as HTMLElement;
    await expect(host).toHaveClass('el-gallery--still');
    await userEvent.click(within(canvas.getByRole('list', { name: 'Sample landscapes' })).getAllByRole('button')[0]);
    const box = await dialog();
    await userEvent.keyboard('{ArrowRight}');
    const figure = box.querySelector('.el-gallery__figure') as HTMLElement;
    await expect(getComputedStyle(figure).transitionDuration).toBe('0s');
    await expect(getComputedStyle(figure).transform).toBe('none');
    await userEvent.keyboard('{Escape}');
  },
};
