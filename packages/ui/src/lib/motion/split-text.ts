/**
 * - `chars`: user-perceived characters (graphemes), so emoji, flags and
 *   combining marks stay whole.
 * - `words`: words and punctuation, with the spaces between them as their own
 *   segments.
 * - `lines`: explicit line breaks (`\n`). Lines produced by wrapping depend on
 *   layout and must be measured in the browser by the component.
 */
export type ElSplitMode = 'chars' | 'words' | 'lines';

export interface ElTextSegment {
  readonly text: string;
  /** Position among the non-whitespace segments (the ones that animate); -1 for whitespace. */
  readonly index: number;
  /** Spaces and line breaks. Render them as-is, without animation. */
  readonly whitespace: boolean;
}

interface Segmenter {
  segment(text: string): Iterable<{ segment: string }>;
}

type SegmenterConstructor = new (
  locale?: string,
  options?: { granularity: 'grapheme' | 'word' },
) => Segmenter;

function segmenter(
  granularity: 'grapheme' | 'word',
  locale?: string,
): Segmenter | null {
  const Ctor = (Intl as unknown as { Segmenter?: SegmenterConstructor })
    .Segmenter;
  return Ctor ? new Ctor(locale, { granularity }) : null;
}

const WHITESPACE = /^\s+$/u;

/**
 * Splits text for per-character, per-word or per-line animation. Join every
 * segment's `text` and you get the input back, so nothing is lost.
 *
 * Uses `Intl.Segmenter` (word boundaries in CJK and Thai need it) and falls
 * back to code points and whitespace where it is missing.
 */
export function splitText(
  text: string,
  mode: ElSplitMode,
  locale?: string,
): ElTextSegment[] {
  const parts: string[] = [];

  if (mode === 'lines') {
    for (const piece of text.split(/(\r?\n)/u)) {
      if (piece) {
        parts.push(piece);
      }
    }
  } else if (mode === 'chars') {
    const graphemes = segmenter('grapheme', locale);
    const chars = graphemes
      ? Array.from(graphemes.segment(text), (s) => s.segment)
      : Array.from(text);
    parts.push(...chars);
  } else {
    const words = segmenter('word', locale);
    if (words) {
      for (const s of words.segment(text)) {
        parts.push(s.segment);
      }
    } else {
      for (const piece of text.split(/(\s+)/u)) {
        if (piece) {
          parts.push(piece);
        }
      }
    }
  }

  let index = 0;
  return parts.map((part) => {
    const whitespace = WHITESPACE.test(part);
    return { text: part, whitespace, index: whitespace ? -1 : index++ };
  });
}
