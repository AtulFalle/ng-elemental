import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  byteCapacity,
  encodeQr,
  utf8Bytes,
  type ElQrErrorLevel,
  type ElQrMatrix,
} from './qr-encode';

export {
  alignmentCentres,
  byteCapacity,
  encodeQr,
  formatBits,
  maskPenalty,
  qrVersionFor,
  reedSolomon,
  versionBits,
  type ElQrEncodeOptions,
  type ElQrErrorLevel,
  type ElQrMatrix,
} from './qr-encode';

/** Colour role of the dark modules. */
export type ElQrCodeColor =
  'neutral' | 'primary' | 'info' | 'success' | 'error';
/**
 * `light` keeps dark modules on a light tile in dark mode too, which every reader
 * handles. `theme` follows the page, so dark mode shows light modules on a dark tile.
 */
export type ElQrCodeTone = 'light' | 'theme';

/** Smallest and largest share of the code's width the centre image may take. */
export const EL_QR_IMAGE_SIZE_RANGE = [0.1, 0.3] as const;

/** Box of the centre image, in modules from the top-left corner of the code. */
export interface ElQrImageBox {
  readonly start: number;
  readonly length: number;
}

/**
 * The square the centre image covers: about `share` of the code's width, rounded to
 * whole modules with the same parity as the code so it sits exactly in the middle.
 */
export function qrImageBox(size: number, share: number): ElQrImageBox {
  const [min, max] = EL_QR_IMAGE_SIZE_RANGE;
  const clamped = Math.min(
    max,
    Math.max(min, Number.isFinite(share) ? share : min),
  );
  let length = Math.round(size * clamped);
  if (length % 2 !== size % 2) {
    length -= 1;
  }
  length = Math.max(1, length);
  return { start: (size - length) / 2, length };
}

/**
 * SVG path data for the dark modules: one rectangle per horizontal run, offset by the
 * quiet zone. Modules inside `skip` are left out, so the centre image sits on a clear tile.
 */
export function qrModulesPath(
  code: Pick<ElQrMatrix, 'modules' | 'size'>,
  margin: number,
  skip?: ElQrImageBox,
): string {
  const inSkip = (row: number, col: number) =>
    !!skip &&
    row >= skip.start &&
    row < skip.start + skip.length &&
    col >= skip.start &&
    col < skip.start + skip.length;
  const parts: string[] = [];
  for (let row = 0; row < code.size; row++) {
    let col = 0;
    while (col < code.size) {
      if (!code.modules[row][col] || inSkip(row, col)) {
        col++;
        continue;
      }
      const from = col;
      while (col < code.size && code.modules[row][col] && !inSkip(row, col)) {
        col++;
      }
      parts.push(
        `M${from + margin} ${row + margin}h${col - from}v1h${from - col}z`,
      );
    }
  }
  return parts.join('');
}

type ElQrState =
  | { readonly kind: 'empty' }
  | { readonly kind: 'too-long'; readonly bytes: number; readonly max: number }
  | { readonly kind: 'code'; readonly code: ElQrMatrix };

/**
 * A QR code drawn as one SVG path from `value`, with an optional image in the middle.
 * The encoder is part of the component: byte mode (UTF-8), versions 1 to 40,
 * error correction L, M, Q or H.
 */
@Component({
  selector: 'el-qr-code',
  templateUrl: './qr-code.html',
  styleUrl: './qr-code.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-qr-code',
    '[class.el-qr-code--theme]': 'tone() === "theme"',
    '[class.el-qr-code--primary]': 'color() === "primary"',
    '[class.el-qr-code--info]': 'color() === "info"',
    '[class.el-qr-code--success]': 'color() === "success"',
    '[class.el-qr-code--error]': 'color() === "error"',
  },
})
export class ElQrCode {
  /** The text to encode: a URL, a Wi-Fi string, an id. Written as UTF-8 bytes. */
  readonly value = input('');
  /**
   * How much of the code can be lost and still read: L about 7%, M 15%, Q 25%, H 30%.
   * Defaults to M, or H when there is an `image`.
   */
  readonly errorLevel = input<ElQrErrorLevel | undefined>(undefined);
  /** Width and height in CSS pixels. The code shrinks to fit a narrower container. */
  readonly size = input(160);
  /** Light border around the code, in modules. Readers expect 4; less works when the background around it is plain and light. */
  readonly margin = input(4);
  /** Colour role of the dark modules. */
  readonly color = input<ElQrCodeColor>('neutral');
  readonly tone = input<ElQrCodeTone>('light');
  /** URL of an image drawn in the middle, such as a logo. The modules under it are left out. */
  readonly image = input('');
  /** Width of the image as a share of the code, from 0.1 to 0.3. */
  readonly imageSize = input(0.22);
  /** Smallest version (1 to 40). A higher one is used when the text needs it. */
  readonly minVersion = input(1);
  /** Accessible name. Defaults to "QR code: " and the encoded text. */
  readonly label = input('');

  protected readonly level = computed<ElQrErrorLevel>(
    () => this.errorLevel() ?? (this.image() ? 'H' : 'M'),
  );

  protected readonly state = computed<ElQrState>(() => {
    const value = this.value() ?? '';
    if (value === '') {
      return { kind: 'empty' };
    }
    const level = this.level();
    try {
      return {
        kind: 'code',
        code: encodeQr(value, {
          errorLevel: level,
          minVersion: this.minVersion(),
        }),
      };
    } catch {
      return {
        kind: 'too-long',
        bytes: utf8Bytes(value).length,
        max: byteCapacity(40, level),
      };
    }
  });

  protected readonly quiet = computed(() =>
    Math.max(0, Math.floor(Number(this.margin()) || 0)),
  );

  protected readonly imageBox = computed(() => {
    const state = this.state();
    return state.kind === 'code' && this.image()
      ? qrImageBox(state.code.size, this.imageSize())
      : undefined;
  });

  protected readonly extent = computed(() => {
    const state = this.state();
    return state.kind === 'code' ? state.code.size + this.quiet() * 2 : 0;
  });

  protected readonly path = computed(() => {
    const state = this.state();
    return state.kind === 'code'
      ? qrModulesPath(state.code, this.quiet(), this.imageBox())
      : '';
  });

  protected readonly name = computed(() => {
    const label = this.label();
    if (label) {
      return label;
    }
    const state = this.state();
    if (state.kind === 'empty') {
      return 'QR code: no value';
    }
    if (state.kind === 'too-long') {
      return 'No QR code: the text is too long';
    }
    return `QR code: ${this.value()}`;
  });
}
