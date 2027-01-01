import type { ElChartBand } from '../core/scale';
import { TOOLTIP_ROOM } from './chart-layout';

/**
 * Where the tooltip sits: `start` and `end` as percentages of the plot width
 * from each edge, `room` the pixels it may use, `top` and `bottom` in pixels.
 * A null side is left to the layout.
 */
export interface ChartTooltipPlace {
  readonly start: number | null;
  readonly end: number | null;
  readonly room: number | null;
  readonly top: number | null;
  readonly bottom: number | null;
}

/**
 * Tooltip beside the active category `band`, on the side with more room.
 * When that side is narrower than a tooltip, as on a phone, it goes to the
 * far edge and may cover the band, so the text never wraps inside a word.
 */
export function tooltipPlacement(
  band: ElChartBand,
  width: number,
  height: number,
  horizontal: boolean,
): ChartTooltipPlace {
  if (horizontal) {
    // At the end of the plot, below the row in the top half and above it in
    // the bottom half. It may reach over the category names on a narrow
    // screen rather than wrap inside a word.
    const below = band.centre <= height / 2;
    return {
      start: null,
      end: 0,
      room: null,
      top: below ? band.start + band.width + 4 : null,
      bottom: below ? null : height - band.start + 4,
    };
  }
  const after = band.centre <= width / 2;
  const room = after ? width - band.start - band.width : band.start;
  if (room < TOOLTIP_ROOM) {
    return after
      ? { start: null, end: 0, room: null, top: null, bottom: null }
      : { start: 0, end: null, room: null, top: null, bottom: null };
  }
  return after
    ? {
        start: ((band.start + band.width) / width) * 100,
        end: null,
        room,
        top: null,
        bottom: null,
      }
    : {
        start: null,
        end: 100 - (band.start / width) * 100,
        room,
        top: null,
        bottom: null,
      };
}
