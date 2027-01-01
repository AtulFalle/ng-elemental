/**
 * QR code encoder, written for `el-qr-code` (ISO/IEC 18004, model 2).
 *
 * Byte mode only: the text is written as UTF-8 bytes, which phone cameras and
 * common readers decode as text. Versions 1 to 40, error correction levels
 * L, M, Q and H, Reed-Solomon over GF(256), and the mask with the lowest
 * penalty score.
 */

/** How much of the code can be damaged or covered and still read: about 7, 15, 25 or 30%. */
export type ElQrErrorLevel = 'L' | 'M' | 'Q' | 'H';

/** An encoded code: `modules[row][column]` is `true` for a dark module. */
export interface ElQrMatrix {
  /** 1 to 40. Version v is 4v + 17 modules wide. */
  readonly version: number;
  readonly errorLevel: ElQrErrorLevel;
  /** The mask pattern used, 0 to 7. */
  readonly mask: number;
  /** Modules per side, without the quiet zone. */
  readonly size: number;
  readonly modules: readonly (readonly boolean[])[];
}

export interface ElQrEncodeOptions {
  readonly errorLevel?: ElQrErrorLevel;
  /** Smallest version to use. The encoder still goes higher when the text needs it. */
  readonly minVersion?: number;
  /** Forces a mask pattern, 0 to 7, instead of choosing the lowest penalty. */
  readonly mask?: number;
}

const LEVELS: readonly ElQrErrorLevel[] = ['L', 'M', 'Q', 'H'];

/** The two format bits of each level, as the standard numbers them. */
const LEVEL_BITS: Record<ElQrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };

/**
 * Error correction codewords in each block, by level and version
 * (index 0 is unused). Values from the standard's table 9.
 */
// prettier-ignore
const ECC_PER_BLOCK: Record<ElQrErrorLevel, readonly number[]> = {
  L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};

/** Number of error correction blocks, by level and version (index 0 is unused). */
// prettier-ignore
const BLOCKS: Record<ElQrErrorLevel, readonly number[]> = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

// ── GF(256) with the QR polynomial x^8 + x^4 + x^3 + x^2 + 1 ───────────────

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    EXP[i] = EXP[i - 255];
  }
}

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

/** Coefficients of (x - α^0)(x - α^1)…(x - α^(degree-1)), highest power first, leading 1 left out. */
function generatorPolynomial(degree: number): Uint8Array {
  // poly[0] is the coefficient of x^degree (always 1) during the build.
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly.subarray(1);
}

/** Reed-Solomon error correction codewords for `data`: the remainder of data·x^n divided by the generator. */
export function reedSolomon(
  data: ArrayLike<number>,
  eccLength: number,
): number[] {
  const generator = generatorPolynomial(eccLength);
  const remainder = new Uint8Array(eccLength);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ remainder[0];
    remainder.copyWithin(0, 1);
    remainder[eccLength - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < eccLength; j++) {
        remainder[j] ^= gfMul(generator[j], factor);
      }
    }
  }
  return Array.from(remainder);
}

// ── Layout ──────────────────────────────────────────────────────────────────

/** Row and column centres of the alignment patterns of a version. */
export function alignmentCentres(version: number): number[] {
  if (version === 1) {
    return [];
  }
  const size = version * 4 + 17;
  const count = Math.floor(version / 7) + 2;
  // Even spacing between the second centre and the last one, at size - 7.
  // Version 32 is the one exception to the rounding in the standard's table.
  const step =
    version === 32 ? 26 : Math.ceil((size - 13) / (count * 2 - 2)) * 2;
  const centres = [6];
  for (let i = count - 2; i >= 0; i--) {
    centres.push(size - 7 - i * step);
  }
  return centres;
}

/** A grid of modules plus a map of the ones that belong to fixed patterns. */
class Grid {
  readonly dark: boolean[][];
  readonly reserved: boolean[][];

  constructor(readonly size: number) {
    this.dark = Array.from({ length: size }, () =>
      new Array<boolean>(size).fill(false),
    );
    this.reserved = Array.from({ length: size }, () =>
      new Array<boolean>(size).fill(false),
    );
  }

  set(row: number, col: number, dark: boolean): void {
    this.dark[row][col] = dark;
    this.reserved[row][col] = true;
  }
}

function drawFinder(grid: Grid, top: number, left: number): void {
  // The 7×7 square plus its one-module light separator, clipped to the grid.
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const row = top + dr;
      const col = left + dc;
      if (row < 0 || col < 0 || row >= grid.size || col >= grid.size) {
        continue;
      }
      const ring = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
      grid.set(row, col, ring !== 2 && ring !== 4);
    }
  }
}

function drawFunctionPatterns(grid: Grid, version: number): void {
  const size = grid.size;
  drawFinder(grid, 0, 0);
  drawFinder(grid, 0, size - 7);
  drawFinder(grid, size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    grid.set(6, i, i % 2 === 0);
    grid.set(i, 6, i % 2 === 0);
  }

  const centres = alignmentCentres(version);
  const last = centres.length - 1;
  centres.forEach((row, i) => {
    centres.forEach((col, j) => {
      // Skip the three corners that hold finder patterns.
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === last) ||
        (i === last && j === 0)
      ) {
        return;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          grid.set(
            row + dr,
            col + dc,
            Math.max(Math.abs(dr), Math.abs(dc)) !== 1,
          );
        }
      }
    });
  });

  // Reserve the format areas now; their bits are written after masking.
  drawFormat(grid, 0);
  // The single dark module beside the lower-left finder.
  grid.set(size - 8, 8, true);
  if (version >= 7) {
    drawVersion(grid, version);
  }
}

/** The 15 format bits: level and mask, BCH(15, 5) and the fixed XOR mask. */
export function formatBits(level: ElQrErrorLevel, mask: number): number {
  const data = (LEVEL_BITS[level] << 3) | mask;
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= 0x537 << (bit - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

/** The 18 version bits: version number and BCH(18, 6). */
export function versionBits(version: number): number {
  let rem = version << 12;
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= 0x1f25 << (bit - 12);
    }
  }
  return (version << 12) | rem;
}

function drawFormat(grid: Grid, bits: number): void {
  const size = grid.size;
  const bit = (i: number) => ((bits >> i) & 1) === 1;
  // First copy, around the upper-left finder. Bit 0 is the least significant.
  for (let i = 0; i <= 5; i++) {
    grid.set(i, 8, bit(i));
  }
  grid.set(7, 8, bit(6));
  grid.set(8, 8, bit(7));
  grid.set(8, 7, bit(8));
  for (let i = 9; i < 15; i++) {
    grid.set(8, 14 - i, bit(i));
  }
  // Second copy, split between the upper-right and lower-left finders.
  for (let i = 0; i < 8; i++) {
    grid.set(8, size - 1 - i, bit(i));
  }
  for (let i = 8; i < 15; i++) {
    grid.set(size - 15 + i, 8, bit(i));
  }
}

function drawVersion(grid: Grid, version: number): void {
  const bits = versionBits(version);
  const size = grid.size;
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >> i) & 1) === 1;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    grid.set(a, b, dark);
    grid.set(b, a, dark);
  }
}

/** Modules left for data and error correction once the fixed patterns are drawn. */
function codewordCapacity(version: number): number {
  const grid = new Grid(version * 4 + 17);
  drawFunctionPatterns(grid, version);
  let free = 0;
  for (const row of grid.reserved) {
    for (const used of row) {
      if (!used) {
        free++;
      }
    }
  }
  return Math.floor(free / 8);
}

const CAPACITY_CACHE = new Map<number, number>();

function totalCodewords(version: number): number {
  let total = CAPACITY_CACHE.get(version);
  if (total === undefined) {
    total = codewordCapacity(version);
    CAPACITY_CACHE.set(version, total);
  }
  return total;
}

/** Data codewords a version and level holds, after error correction. */
export function dataCodewords(version: number, level: ElQrErrorLevel): number {
  return (
    totalCodewords(version) -
    ECC_PER_BLOCK[level][version] * BLOCKS[level][version]
  );
}

/** The most UTF-8 bytes a code of this version and level holds in byte mode. */
export function byteCapacity(version: number, level: ElQrErrorLevel): number {
  const countBits = version < 10 ? 8 : 16;
  return Math.floor((dataCodewords(version, level) * 8 - 4 - countBits) / 8);
}

// ── Data ────────────────────────────────────────────────────────────────────

class BitBuffer {
  readonly bits: number[] = [];

  push(value: number, length: number): void {
    for (let i = length - 1; i >= 0; i--) {
      this.bits.push((value >>> i) & 1);
    }
  }
}

function dataCodewordsFor(
  bytes: Uint8Array,
  version: number,
  level: ElQrErrorLevel,
): number[] {
  const capacity = dataCodewords(version, level);
  const buffer = new BitBuffer();
  buffer.push(0b0100, 4);
  buffer.push(bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) {
    buffer.push(byte, 8);
  }
  const capacityBits = capacity * 8;
  buffer.push(0, Math.min(4, capacityBits - buffer.bits.length));
  buffer.push(0, (8 - (buffer.bits.length % 8)) % 8);
  const words: number[] = [];
  for (let i = 0; i < buffer.bits.length; i += 8) {
    let word = 0;
    for (let j = 0; j < 8; j++) {
      word = (word << 1) | buffer.bits[i + j];
    }
    words.push(word);
  }
  for (let pad = 0xec; words.length < capacity; pad ^= 0xec ^ 0x11) {
    words.push(pad);
  }
  return words;
}

/** Splits data into blocks, adds error correction to each, and interleaves them. */
function interleave(
  data: number[],
  version: number,
  level: ElQrErrorLevel,
): number[] {
  const blockCount = BLOCKS[level][version];
  const eccLength = ECC_PER_BLOCK[level][version];
  const total = totalCodewords(version);
  const longBlocks = total % blockCount;
  const shortData = Math.floor(total / blockCount) - eccLength;

  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let offset = 0;
  for (let b = 0; b < blockCount; b++) {
    const length = shortData + (b >= blockCount - longBlocks ? 1 : 0);
    const block = data.slice(offset, offset + length);
    offset += length;
    dataBlocks.push(block);
    eccBlocks.push(reedSolomon(block, eccLength));
  }

  const out: number[] = [];
  for (let i = 0; i <= shortData; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) {
        out.push(block[i]);
      }
    }
  }
  for (let i = 0; i < eccLength; i++) {
    for (const block of eccBlocks) {
      out.push(block[i]);
    }
  }
  return out;
}

function placeCodewords(grid: Grid, codewords: number[]): void {
  const size = grid.size;
  const totalBits = codewords.length * 8;
  let index = 0;
  let upward = true;
  // Column pairs from the right edge; column 6 holds the timing pattern.
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5;
    }
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const col = right - dc;
        if (grid.reserved[row][col]) {
          continue;
        }
        if (index < totalBits) {
          grid.dark[row][col] =
            ((codewords[index >> 3] >> (7 - (index & 7))) & 1) === 1;
          index++;
        }
        // Remainder modules stay light.
      }
    }
    upward = !upward;
  }
}

/** True where mask pattern `mask` flips the module at row `r`, column `c`. */
export function maskFlips(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function applyMask(grid: Grid, mask: number): boolean[][] {
  return grid.dark.map((row, r) =>
    row.map((dark, c) =>
      !grid.reserved[r][c] && maskFlips(mask, r, c) ? !dark : dark,
    ),
  );
}

// ── Mask penalty ────────────────────────────────────────────────────────────

/** Penalty score of a finished symbol, by the four rules of the standard. Lower is easier to read. */
export function maskPenalty(modules: readonly (readonly boolean[])[]): number {
  const size = modules.length;
  let penalty = 0;
  const at = (r: number, c: number, vertical: boolean) =>
    vertical ? modules[c][r] : modules[r][c];
  // Outside the symbol counts as light, as the quiet zone is.
  const lightRun = (
    line: number,
    from: number,
    to: number,
    vertical: boolean,
  ) => {
    for (let i = Math.max(from, 0); i < Math.min(to, size); i++) {
      if (at(line, i, vertical)) {
        return false;
      }
    }
    return true;
  };

  for (const vertical of [false, true]) {
    for (let line = 0; line < size; line++) {
      // Rule 1: five or more in a row of one colour.
      let run = 1;
      for (let i = 1; i <= size; i++) {
        if (i < size && at(line, i, vertical) === at(line, i - 1, vertical)) {
          run++;
        } else {
          if (run >= 5) {
            penalty += 3 + (run - 5);
          }
          run = 1;
        }
      }
      // Rule 3: a dark-light-dark-dark-dark-light-dark run with four light modules on one side.
      for (let i = 0; i + 6 < size; i++) {
        if (
          at(line, i, vertical) &&
          !at(line, i + 1, vertical) &&
          at(line, i + 2, vertical) &&
          at(line, i + 3, vertical) &&
          at(line, i + 4, vertical) &&
          !at(line, i + 5, vertical) &&
          at(line, i + 6, vertical) &&
          (lightRun(line, i - 4, i, vertical) ||
            lightRun(line, i + 7, i + 11, vertical))
        ) {
          penalty += 40;
        }
      }
    }
  }

  // Rule 2: 2×2 blocks of one colour.
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        dark++;
      }
      if (
        r + 1 < size &&
        c + 1 < size &&
        modules[r][c] === modules[r][c + 1] &&
        modules[r][c] === modules[r + 1][c] &&
        modules[r][c] === modules[r + 1][c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 4: 10 points for each full 5% the dark share is away from half.
  const total = size * size;
  penalty += Math.floor((Math.abs(dark * 2 - total) * 10) / total) * 10;
  return penalty;
}

// ── Entry point ─────────────────────────────────────────────────────────────

/** UTF-8 bytes of `text`. */
export function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** The smallest version from `minVersion` that holds `byteLength` bytes at `level`, or 0 when none does. */
export function qrVersionFor(
  byteLength: number,
  level: ElQrErrorLevel,
  minVersion = 1,
): number {
  for (
    let version = Math.max(1, Math.min(40, Math.floor(minVersion)));
    version <= 40;
    version++
  ) {
    if (byteCapacity(version, level) >= byteLength) {
      return version;
    }
  }
  return 0;
}

/**
 * Encodes `text` as a QR code in byte mode.
 * Throws a `RangeError` when the text is too long for version 40 at the level.
 */
export function encodeQr(
  text: string,
  options: ElQrEncodeOptions = {},
): ElQrMatrix {
  const level = options.errorLevel ?? 'M';
  if (!LEVELS.includes(level)) {
    throw new RangeError(`Unknown error correction level "${level}"`);
  }
  const bytes = utf8Bytes(text);
  const version = qrVersionFor(bytes.length, level, options.minVersion);
  if (version === 0) {
    throw new RangeError(
      `${bytes.length} bytes do not fit in a QR code at level ${level} (at most ${byteCapacity(40, level)})`,
    );
  }

  const grid = new Grid(version * 4 + 17);
  drawFunctionPatterns(grid, version);
  placeCodewords(
    grid,
    interleave(dataCodewordsFor(bytes, version, level), version, level),
  );

  const masks =
    options.mask !== undefined
      ? [Math.max(0, Math.min(7, Math.floor(options.mask)))]
      : [0, 1, 2, 3, 4, 5, 6, 7];
  let best: { mask: number; modules: boolean[][]; penalty: number } | undefined;
  for (const mask of masks) {
    const masked = new Grid(grid.size);
    const flipped = applyMask(grid, mask);
    for (let r = 0; r < grid.size; r++) {
      masked.dark[r] = flipped[r];
      masked.reserved[r] = grid.reserved[r].slice();
    }
    drawFormat(masked, formatBits(level, mask));
    const penalty = masks.length === 1 ? 0 : maskPenalty(masked.dark);
    if (!best || penalty < best.penalty) {
      best = { mask, modules: masked.dark, penalty };
    }
  }

  const chosen = best as { mask: number; modules: boolean[][] };
  return {
    version,
    errorLevel: level,
    mask: chosen.mask,
    size: grid.size,
    modules: chosen.modules,
  };
}
