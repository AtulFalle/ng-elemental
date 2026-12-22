import type { ElIconData, ElIconShape } from './icon-data';

// The icons the library uses. All drawn for it on a 24 × 24 grid: line 1.75, round
// ends and joins, corner radius 2.25, shapes between 3.75 and 20.25. Each icon is a
// const of its own, so a build keeps only the ones it uses.

const RING: ElIconShape = { circle: [12, 12, 8.25] };

const PAGE: ElIconShape = {
  path: 'M13.25 3.75H7A2.25 2.25 0 0 0 4.75 6V18A2.25 2.25 0 0 0 7 20.25H17A2.25 2.25 0 0 0 19.25 18V9.75ZM13.25 3.75V7.5A2.25 2.25 0 0 0 15.5 9.75H19.25',
};

export const elIconCheck: ElIconData = {
  name: 'check',
  shapes: [{ path: 'M4.75 12.75 9.5 17.5 19.25 6.75' }],
};

export const elIconX: ElIconData = {
  name: 'x',
  aliases: ['xmark', 'times'],
  shapes: [{ path: 'M6 6 18 18M18 6 6 18' }],
};

export const elIconPlus: ElIconData = {
  name: 'plus',
  shapes: [{ path: 'M12 5V19M5 12H19' }],
};

export const elIconMinus: ElIconData = {
  name: 'minus',
  shapes: [{ path: 'M5 12H19' }],
};

export const elIconChevronUp: ElIconData = {
  name: 'chevron-up',
  shapes: [{ path: 'M6 15 12 9 18 15' }],
};

export const elIconChevronDown: ElIconData = {
  name: 'chevron-down',
  shapes: [{ path: 'M6 9 12 15 18 9' }],
};

export const elIconChevronLeft: ElIconData = {
  name: 'chevron-left',
  mirror: true,
  shapes: [{ path: 'M15 6 9 12 15 18' }],
};

export const elIconChevronRight: ElIconData = {
  name: 'chevron-right',
  mirror: true,
  shapes: [{ path: 'M9 6 15 12 9 18' }],
};

export const elIconChevronsLeft: ElIconData = {
  name: 'chevrons-left',
  aliases: ['angles-left'],
  mirror: true,
  shapes: [{ path: 'M11.75 6 5.75 12 11.75 18M18.25 6 12.25 12 18.25 18' }],
};

export const elIconChevronsRight: ElIconData = {
  name: 'chevrons-right',
  aliases: ['angles-right'],
  mirror: true,
  shapes: [{ path: 'M12.25 6 18.25 12 12.25 18M5.75 6 11.75 12 5.75 18' }],
};

export const elIconArrowUp: ElIconData = {
  name: 'arrow-up',
  shapes: [{ path: 'M12 19.5V4.5M6 10.5 12 4.5 18 10.5' }],
};

export const elIconArrowDown: ElIconData = {
  name: 'arrow-down',
  shapes: [{ path: 'M12 4.5V19.5M6 13.5 12 19.5 18 13.5' }],
};

export const elIconArrowLeft: ElIconData = {
  name: 'arrow-left',
  mirror: true,
  shapes: [{ path: 'M19.5 12H4.5M10.5 6 4.5 12 10.5 18' }],
};

export const elIconArrowRight: ElIconData = {
  name: 'arrow-right',
  mirror: true,
  shapes: [{ path: 'M4.5 12H19.5M13.5 6 19.5 12 13.5 18' }],
};

export const elIconSort: ElIconData = {
  name: 'sort',
  shapes: [{ path: 'M7.5 9.5 12 5 16.5 9.5M7.5 14.5 12 19 16.5 14.5' }],
};

export const elIconSearch: ElIconData = {
  name: 'search',
  aliases: ['magnifying-glass'],
  shapes: [{ circle: [10.75, 10.75, 7] }, { path: 'M15.75 15.75 20.25 20.25' }],
};

export const elIconMore: ElIconData = {
  name: 'more',
  aliases: ['ellipsis'],
  shapes: [
    { circle: [5.25, 12, 0.6], fill: true },
    { circle: [12, 12, 0.6], fill: true },
    { circle: [18.75, 12, 0.6], fill: true },
  ],
};

export const elIconPen: ElIconData = {
  name: 'pen',
  shapes: [
    {
      path: 'M15.25 4.75 19.25 8.75 8.5 19.5 3.95 20.05 4.5 15.5ZM12.25 7.75 16.25 11.75',
    },
  ],
};

export const elIconTrash: ElIconData = {
  name: 'trash',
  shapes: [
    {
      path: 'M4.25 6.75H19.75M9 6.75V5.5A1.75 1.75 0 0 1 10.75 3.75H13.25A1.75 1.75 0 0 1 15 5.5V6.75',
    },
    {
      path: 'M6 6.75 6.8 18.15A2.25 2.25 0 0 0 9.05 20.25H14.95A2.25 2.25 0 0 0 17.2 18.15L18 6.75M10 11V16M14 11V16',
    },
  ],
};

export const elIconCopy: ElIconData = {
  name: 'copy',
  shapes: [
    { rect: [8.75, 8.75, 11.5, 11.5, 2.25] },
    {
      path: 'M5.5 15.25A1.75 1.75 0 0 1 3.75 13.5V6A2.25 2.25 0 0 1 6 3.75H13.5A1.75 1.75 0 0 1 15.25 5.5',
    },
  ],
};

export const elIconCalendar: ElIconData = {
  name: 'calendar',
  shapes: [
    { rect: [3.75, 5.25, 16.5, 15, 2.25] },
    { path: 'M3.75 10.25H20.25M8.25 3.25V7M15.75 3.25V7' },
  ],
};

export const elIconClock: ElIconData = {
  name: 'clock',
  shapes: [RING, { path: 'M12 7.25V12L15.25 14' }],
};

export const elIconPlay: ElIconData = {
  name: 'play',
  shapes: [{ path: 'M7.5 5 18.75 12 7.5 19Z' }],
};

export const elIconPause: ElIconData = {
  name: 'pause',
  shapes: [{ path: 'M8.25 5.25V18.75M15.75 5.25V18.75' }],
};

export const elIconSpinner: ElIconData = {
  name: 'spinner',
  shapes: [{ path: 'M12 3.75A8.25 8.25 0 1 1 3.75 12' }],
};

export const elIconImage: ElIconData = {
  name: 'image',
  shapes: [
    { rect: [3.75, 4.75, 16.5, 14.5, 2.25] },
    { circle: [8.5, 9.25, 1.25] },
    { path: 'M4.25 18 9.25 13.5 12.25 16.25 15.75 12.5 20.25 16.75' },
  ],
};

export const elIconCloudUpload: ElIconData = {
  name: 'cloud-upload',
  aliases: ['cloud-arrow-up'],
  shapes: [
    {
      path: 'M8 17.25H7.4A3.8 3.8 0 0 1 6.7 9.7 5.5 5.5 0 0 1 17 9 4.15 4.15 0 0 1 16.5 17.25H16',
    },
    { path: 'M12 20.25V12M8.75 15 12 11.75 15.25 15' },
  ],
};

export const elIconColumns: ElIconData = {
  name: 'columns',
  aliases: ['table-columns'],
  shapes: [
    { rect: [3.75, 4.75, 16.5, 14.5, 2.25] },
    { path: 'M12 4.75V19.25' },
  ],
};

export const elIconInbox: ElIconData = {
  name: 'inbox',
  shapes: [
    {
      path: 'M7 4.75H17A2.25 2.25 0 0 1 19.15 6.35L20.25 13V17A2.25 2.25 0 0 1 18 19.25H6A2.25 2.25 0 0 1 3.75 17V13L4.85 6.35A2.25 2.25 0 0 1 7 4.75Z',
    },
    { path: 'M3.75 13H8.25L9.75 15.5H14.25L15.75 13H20.25' },
  ],
};

export const elIconUser: ElIconData = {
  name: 'user',
  shapes: [
    { circle: [12, 7.75, 4] },
    { path: 'M4.25 20.25A7.75 5.5 0 0 1 19.75 20.25' },
  ],
};

export const elIconCircleCheck: ElIconData = {
  name: 'circle-check',
  shapes: [RING, { path: 'M8.25 12.25 11 15 15.75 9.5' }],
};

export const elIconCircleX: ElIconData = {
  name: 'circle-x',
  aliases: ['circle-xmark'],
  shapes: [RING, { path: 'M9.25 9.25 14.75 14.75M14.75 9.25 9.25 14.75' }],
};

export const elIconCircleInfo: ElIconData = {
  name: 'circle-info',
  shapes: [RING, { path: 'M12 11.5V16' }, { path: 'M12 8.1V8.11' }],
};

export const elIconWarning: ElIconData = {
  name: 'warning',
  aliases: ['triangle-exclamation'],
  shapes: [
    {
      path: 'M10.05 4.65 3.3 16.65A2.25 2.25 0 0 0 5.25 20H18.75A2.25 2.25 0 0 0 20.7 16.65L13.95 4.65A2.25 2.25 0 0 0 10.05 4.65Z',
    },
    { path: 'M12 9V12.75' },
    { path: 'M12 16.15V16.16' },
  ],
};

export const elIconFile: ElIconData = { name: 'file', shapes: [PAGE] };

export const elIconFileText: ElIconData = {
  name: 'file-text',
  aliases: ['file-lines'],
  shapes: [PAGE, { path: 'M8.5 13.25H15.5M8.5 16.5H13' }],
};

export const elIconFileImage: ElIconData = {
  name: 'file-image',
  shapes: [
    PAGE,
    { circle: [8.75, 10.75, 0.6], fill: true },
    { path: 'M5 17.5 9 14 12 16.75 15 13.75 19 17.5' },
  ],
};

export const elIconFilePdf: ElIconData = {
  name: 'file-pdf',
  shapes: [PAGE, { rect: [8.25, 13.5, 7.5, 2.75, 0.75], fill: true }],
};

export const elIconFileArchive: ElIconData = {
  name: 'file-archive',
  aliases: ['file-zipper'],
  shapes: [PAGE, { path: 'M8.5 7.25H10M8.5 10.5H10M8.5 13.75H10M8.5 17H10' }],
};

export const elIconFileCode: ElIconData = {
  name: 'file-code',
  shapes: [
    PAGE,
    { path: 'M10 12.5 7.75 14.75 10 17M14 12.5 16.25 14.75 14 17' },
  ],
};

export const elIconFileSheet: ElIconData = {
  name: 'file-sheet',
  aliases: ['file-excel', 'file-csv'],
  shapes: [PAGE, { path: 'M8 12.75H16V17H8ZM12 12.75V17' }],
};

/** Every icon of this file, for `provideElIcons(...elCoreIcons)`. */
export const elCoreIcons: readonly ElIconData[] = [
  elIconCheck,
  elIconX,
  elIconPlus,
  elIconMinus,
  elIconChevronUp,
  elIconChevronDown,
  elIconChevronLeft,
  elIconChevronRight,
  elIconChevronsLeft,
  elIconChevronsRight,
  elIconArrowUp,
  elIconArrowDown,
  elIconArrowLeft,
  elIconArrowRight,
  elIconSort,
  elIconSearch,
  elIconMore,
  elIconPen,
  elIconTrash,
  elIconCopy,
  elIconCalendar,
  elIconClock,
  elIconPlay,
  elIconPause,
  elIconSpinner,
  elIconImage,
  elIconCloudUpload,
  elIconColumns,
  elIconInbox,
  elIconUser,
  elIconCircleCheck,
  elIconCircleX,
  elIconCircleInfo,
  elIconWarning,
  elIconFile,
  elIconFileText,
  elIconFileImage,
  elIconFilePdf,
  elIconFileArchive,
  elIconFileCode,
  elIconFileSheet,
];
