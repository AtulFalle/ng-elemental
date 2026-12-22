import type { ElIconData, ElIconShape } from './icon-data';

// Icons of the library. All drawn for it on a 24 × 24 grid: line 1.75, round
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

// More icons for apps. The components do not use these.

const FOLDER: ElIconShape = {
  path: 'M6 4.75H9.1A2.25 2.25 0 0 1 10.7 5.4L12.05 6.75H18A2.25 2.25 0 0 1 20.25 9V17A2.25 2.25 0 0 1 18 19.25H6A2.25 2.25 0 0 1 3.75 17V7A2.25 2.25 0 0 1 6 4.75Z',
};

export const elIconFolder: ElIconData = {
  name: 'folder',
  shapes: [FOLDER],
};

export const elIconFolderOpen: ElIconData = {
  name: 'folder-open',
  shapes: [
    {
      path: 'M3.75 16.5V7A2.25 2.25 0 0 1 6 4.75H9.1A2.25 2.25 0 0 1 10.7 5.4L12.05 6.75H17A2.25 2.25 0 0 1 19.25 9V10.25',
    },
    {
      path: 'M7.1 10.25H19.5A1.25 1.25 0 0 1 20.7 11.85L19.05 17.6A2.25 2.25 0 0 1 16.9 19.25H5.25A1.5 1.5 0 0 1 3.8 17.35L5.6 11.35A1.55 1.55 0 0 1 7.1 10.25Z',
    },
  ],
};

export const elIconFolderPlus: ElIconData = {
  name: 'folder-plus',
  shapes: [FOLDER, { path: 'M12 10.25V15.75M9.25 13H14.75' }],
};

export const elIconDownload: ElIconData = {
  name: 'download',
  shapes: [
    {
      path: 'M12 4V15.25M7.25 10.5 12 15.25 16.75 10.5M4 16.75V18A2.25 2.25 0 0 0 6.25 20.25H17.75A2.25 2.25 0 0 0 20 18V16.75',
    },
  ],
};

export const elIconPrinter: ElIconData = {
  name: 'printer',
  aliases: ['print'],
  shapes: [
    {
      path: 'M7.25 8.5V3.75H16.75V8.5M7.25 17H6A2.25 2.25 0 0 1 3.75 14.75V10.75A2.25 2.25 0 0 1 6 8.5H18A2.25 2.25 0 0 1 20.25 10.75V14.75A2.25 2.25 0 0 1 18 17H16.75',
    },
    { rect: [7.25, 13.5, 9.5, 6.75, 1] },
  ],
};

export const elIconPaperclip: ElIconData = {
  name: 'paperclip',
  shapes: [
    {
      path: 'M19 11.25 11.9 18.35A4.4 4.4 0 0 1 5.65 12.1L12.9 4.85A2.95 2.95 0 0 1 17.1 9.05L9.95 16.2A1.5 1.5 0 0 1 7.8 14.1L14.25 7.65',
    },
  ],
};

export const elIconReceipt: ElIconData = {
  name: 'receipt',
  aliases: ['file-invoice'],
  shapes: [
    {
      path: 'M5.25 20.25V6A2.25 2.25 0 0 1 7.5 3.75H16.5A2.25 2.25 0 0 1 18.75 6V20.25L15.4 18.25 12 20.25 8.6 18.25Z',
    },
    { path: 'M9 8.5H15M9 12.5H13' },
  ],
};

export const elIconCreditCard: ElIconData = {
  name: 'credit-card',
  shapes: [
    { rect: [3.75, 5.25, 16.5, 13.5, 2.25] },
    { path: 'M3.75 9.75H20.25M7.25 14.75H10.75' },
  ],
};

export const elIconChartLine: ElIconData = {
  name: 'chart-line',
  shapes: [
    { path: 'M3.75 4.25V18A2.25 2.25 0 0 0 6 20.25H20.25' },
    { path: 'M7.75 14.5 11.25 10.25 14.25 13 19.25 7' },
  ],
};

export const elIconUsers: ElIconData = {
  name: 'users',
  shapes: [
    { circle: [9, 8, 3.5] },
    {
      path: 'M3.25 19.75A5.75 5.25 0 0 1 14.75 19.75M15.25 4.8A3.5 3.5 0 0 1 15.25 11.2M17.25 14.9A5.6 5.2 0 0 1 20.75 19.75',
    },
  ],
};

export const elIconUserPlus: ElIconData = {
  name: 'user-plus',
  shapes: [
    { circle: [10, 8, 3.75] },
    {
      path: 'M3.5 20.25A6.75 5.5 0 0 1 16.5 20.25M18.25 8V13M15.75 10.5H20.75',
    },
  ],
};

export const elIconHome: ElIconData = {
  name: 'home',
  aliases: ['house'],
  shapes: [
    {
      path: 'M4.25 10.5 12 4 19.75 10.5M6 9.25V18A2.25 2.25 0 0 0 8.25 20.25H15.75A2.25 2.25 0 0 0 18 18V9.25',
    },
    {
      path: 'M9.75 20.25V15A1 1 0 0 1 10.75 14H13.25A1 1 0 0 1 14.25 15V20.25',
    },
  ],
};

export const elIconSettings: ElIconData = {
  name: 'settings',
  aliases: ['gear'],
  shapes: [
    {
      path: 'M10.29 5.62 10.65 3.51 13.35 3.51 13.71 5.62 15.3 6.28 17.05 5.04 18.96 6.95 17.72 8.7 18.38 10.29 20.49 10.65 20.49 13.35 18.38 13.71 17.72 15.3 18.96 17.05 17.05 18.96 15.3 17.72 13.71 18.38 13.35 20.49 10.65 20.49 10.29 18.38 8.7 17.72 6.95 18.96 5.04 17.05 6.28 15.3 5.62 13.71 3.51 13.35 3.51 10.65 5.62 10.29 6.28 8.7 5.04 6.95 6.95 5.04 8.7 6.28Z',
    },
    { circle: [12, 12, 2.75] },
  ],
};

export const elIconSliders: ElIconData = {
  name: 'sliders',
  shapes: [
    { path: 'M4.25 7.75H12.5M17 7.75H19.75M4.25 16.25H7M11.5 16.25H19.75' },
    { circle: [14.75, 7.75, 2.25] },
    { circle: [9.25, 16.25, 2.25] },
  ],
};

export const elIconFilter: ElIconData = {
  name: 'filter',
  shapes: [{ path: 'M4 5.25H20L14 12.25V18L10 20V12.25Z' }],
};

export const elIconMenu: ElIconData = {
  name: 'menu',
  aliases: ['bars'],
  shapes: [{ path: 'M4.25 6.75H19.75M4.25 12H19.75M4.25 17.25H19.75' }],
};

export const elIconMoreVertical: ElIconData = {
  name: 'more-vertical',
  aliases: ['ellipsis-vertical'],
  shapes: [
    { circle: [12, 5.25, 0.6], fill: true },
    { circle: [12, 12, 0.6], fill: true },
    { circle: [12, 18.75, 0.6], fill: true },
  ],
};

export const elIconLogOut: ElIconData = {
  name: 'log-out',
  aliases: ['right-from-bracket'],
  mirror: true,
  shapes: [
    {
      path: 'M14.25 4.25H7A2.25 2.25 0 0 0 4.75 6.5V17.5A2.25 2.25 0 0 0 7 19.75H14.25',
    },
    { path: 'M10 12H20.25M16.25 8 20.25 12 16.25 16' },
  ],
};

export const elIconBell: ElIconData = {
  name: 'bell',
  shapes: [
    {
      path: 'M6.25 10A5.75 5.75 0 0 1 17.75 10C17.75 14.25 19.5 15 19.5 16.75H4.5C4.5 15 6.25 14.25 6.25 10Z',
    },
    { path: 'M9.75 19.25A2.5 2.5 0 0 0 14.25 19.25' },
  ],
};

export const elIconMail: ElIconData = {
  name: 'mail',
  aliases: ['envelope'],
  shapes: [
    { rect: [3.75, 5.25, 16.5, 13.5, 2.25] },
    { path: 'M4.25 7.25 12 13 19.75 7.25' },
  ],
};

export const elIconSend: ElIconData = {
  name: 'send',
  aliases: ['paper-plane'],
  shapes: [
    {
      path: 'M20.25 3.75 3.75 10.25 10.25 13.75 13.75 20.25ZM20.25 3.75 10.25 13.75',
    },
  ],
};

export const elIconMessage: ElIconData = {
  name: 'message',
  aliases: ['comment'],
  shapes: [
    {
      path: 'M6 4.25H18A2.25 2.25 0 0 1 20.25 6.5V14A2.25 2.25 0 0 1 18 16.25H12L7.75 20V16.25H6A2.25 2.25 0 0 1 3.75 14V6.5A2.25 2.25 0 0 1 6 4.25Z',
    },
  ],
};

export const elIconStar: ElIconData = {
  name: 'star',
  shapes: [
    {
      path: 'M12 3.7 14.44 9.24 20.46 9.85 15.95 13.88 17.23 19.8 12 16.75 6.77 19.8 8.05 13.88 3.54 9.85 9.56 9.24Z',
    },
  ],
};

export const elIconStarFilled: ElIconData = {
  name: 'star-filled',
  shapes: [
    {
      path: 'M12 3.7 14.44 9.24 20.46 9.85 15.95 13.88 17.23 19.8 12 16.75 6.77 19.8 8.05 13.88 3.54 9.85 9.56 9.24Z',
      fill: true,
    },
  ],
};

export const elIconHeart: ElIconData = {
  name: 'heart',
  shapes: [
    {
      path: 'M12 20C7 16.25 3.75 13.25 3.75 9.25A4.5 4.5 0 0 1 12 6.75 4.5 4.5 0 0 1 20.25 9.25C20.25 13.25 17 16.25 12 20Z',
    },
  ],
};

export const elIconHeartFilled: ElIconData = {
  name: 'heart-filled',
  shapes: [
    {
      path: 'M12 20C7 16.25 3.75 13.25 3.75 9.25A4.5 4.5 0 0 1 12 6.75 4.5 4.5 0 0 1 20.25 9.25C20.25 13.25 17 16.25 12 20Z',
      fill: true,
    },
  ],
};

export const elIconLink: ElIconData = {
  name: 'link',
  shapes: [
    {
      path: 'M10 14A3.75 3.75 0 0 0 15.3 14L18.9 10.4A3.75 3.75 0 0 0 13.6 5.1L12.4 6.3',
    },
    {
      path: 'M14 10A3.75 3.75 0 0 0 8.7 10L5.1 13.6A3.75 3.75 0 0 0 10.4 18.9L11.6 17.7',
    },
  ],
};

export const elIconUnlink: ElIconData = {
  name: 'unlink',
  aliases: ['link-slash'],
  shapes: [
    {
      path: 'M16.4 12.9 18.9 10.4A3.75 3.75 0 0 0 13.6 5.1L11.1 7.6M7.6 11.1 5.1 13.6A3.75 3.75 0 0 0 10.4 18.9L12.9 16.4',
    },
    { path: 'M4.5 4.5 19.5 19.5' },
  ],
};

export const elIconRefresh: ElIconData = {
  name: 'refresh',
  aliases: ['rotate-right'],
  shapes: [
    { path: 'M19.5 12A7.5 7.5 0 1 1 17 6.4L19.5 8.75M19.5 4.25V8.75H15' },
  ],
};

export const elIconUndo: ElIconData = {
  name: 'undo',
  aliases: ['rotate-left'],
  shapes: [
    {
      path: 'M8.5 4.75 4.25 9 8.5 13.25M4.25 9H14A5.25 5.25 0 0 1 14 19.5H9.5',
    },
  ],
};

export const elIconScissors: ElIconData = {
  name: 'scissors',
  shapes: [
    { circle: [6.5, 6.75, 2.5] },
    { circle: [6.5, 17.25, 2.5] },
    { path: 'M8.5 8.25 19.5 17.75M8.5 15.75 19.5 6.25' },
  ],
};

export const elIconBold: ElIconData = {
  name: 'bold',
  shapes: [
    {
      path: 'M7.25 4.75H12.75A3.6 3.6 0 0 1 12.75 11.95H7.25ZM7.25 11.95H13.75A3.65 3.65 0 0 1 13.75 19.25H7.25Z',
    },
  ],
};

export const elIconItalic: ElIconData = {
  name: 'italic',
  shapes: [{ path: 'M10.25 4.75H17M7 19.25H13.75M13.75 4.75 10.25 19.25' }],
};

export const elIconUnderline: ElIconData = {
  name: 'underline',
  shapes: [{ path: 'M7 4.25V10.75A5 5 0 0 0 17 10.75V4.25M5.5 19.75H18.5' }],
};

export const elIconLock: ElIconData = {
  name: 'lock',
  shapes: [
    { rect: [5.25, 10.75, 13.5, 9.5, 2.25] },
    { path: 'M8.25 10.75V7.5A3.75 3.75 0 0 1 15.75 7.5V10.75' },
  ],
};

export const elIconKey: ElIconData = {
  name: 'key',
  shapes: [
    { circle: [8.25, 15.75, 4.5] },
    { path: 'M11.5 12.5 20 4M16 8 18.75 10.75' },
  ],
};

export const elIconShield: ElIconData = {
  name: 'shield',
  aliases: ['shield-halved'],
  shapes: [
    {
      path: 'M12 3.75 18.75 6V11.5C18.75 15.75 16 18.75 12 20.25 8 18.75 5.25 15.75 5.25 11.5V6Z',
    },
  ],
};

export const elIconTag: ElIconData = {
  name: 'tag',
  shapes: [
    {
      path: 'M5.75 4.25H11.6A2.25 2.25 0 0 1 13.2 4.9L19.6 11.3A2.25 2.25 0 0 1 19.6 14.5L14.5 19.6A2.25 2.25 0 0 1 11.3 19.6L4.9 13.2A2.25 2.25 0 0 1 4.25 11.6V5.75A1.5 1.5 0 0 1 5.75 4.25Z',
    },
    { path: 'M8.5 8.5V8.51' },
  ],
};

export const elIconTruck: ElIconData = {
  name: 'truck',
  shapes: [
    {
      path: 'M5.25 17H4.75A1.5 1.5 0 0 1 3.25 15.5V7A1.75 1.75 0 0 1 5 5.25H12.5A1.75 1.75 0 0 1 14.25 7V17H9.25M14.25 9H17.3A1.75 1.75 0 0 1 18.75 9.8L20.45 12.35A1.75 1.75 0 0 1 20.75 13.3V15.5A1.5 1.5 0 0 1 19.25 17H18.75',
    },
    { circle: [7.25, 17.25, 2] },
    { circle: [16.75, 17.25, 2] },
  ],
};

export const elIconBox: ElIconData = {
  name: 'box',
  aliases: ['cubes'],
  shapes: [
    {
      path: 'M12 3.75 19.5 7.9V16.1L12 20.25 4.5 16.1V7.9ZM4.5 7.9 12 12 19.5 7.9M12 12V20.25',
    },
  ],
};

export const elIconServer: ElIconData = {
  name: 'server',
  shapes: [
    { rect: [3.75, 4.25, 16.5, 6.75, 2.25] },
    { rect: [3.75, 13, 16.5, 6.75, 2.25] },
    { path: 'M7.5 7.62V7.63M7.5 16.37V16.38' },
  ],
};

export const elIconBranch: ElIconData = {
  name: 'branch',
  aliases: ['code-branch'],
  shapes: [
    { circle: [7, 6, 2.25] },
    { circle: [7, 18, 2.25] },
    { circle: [17, 8, 2.25] },
    { path: 'M7 8.25V15.75M17 10.25V11A3 3 0 0 1 14 14H10A3 3 0 0 0 7 15.75' },
  ],
};

// Batch 2: lists, people, places, money and the names that the docs still use.

const BOARD: ElIconShape = {
  path: 'M8.75 5H7.5A2.25 2.25 0 0 0 5.25 7.25V18A2.25 2.25 0 0 0 7.5 20.25H16.5A2.25 2.25 0 0 0 18.75 18V7.25A2.25 2.25 0 0 0 16.5 5H15.25',
};

const CLIP: ElIconShape = { rect: [8.75, 3.75, 6.5, 3, 1] };

const EYE: ElIconShape = {
  path: 'M3.75 12C5.75 8 8.6 6 12 6S18.25 8 20.25 12C18.25 16 15.4 18 12 18S5.75 16 3.75 12Z',
};

export const elIconCircleUser: ElIconData = {
  name: 'circle-user',
  aliases: ['user-circle'],
  shapes: [
    RING,
    { circle: [12, 10, 2.75] },
    { path: 'M6.6 18.2A6.25 5.25 0 0 1 17.4 18.2' },
  ],
};

export const elIconClipboard: ElIconData = {
  name: 'clipboard',
  shapes: [BOARD, CLIP],
};

export const elIconClipboardList: ElIconData = {
  name: 'clipboard-list',
  shapes: [BOARD, CLIP, { path: 'M9 11.25H15M9 14.5H15M9 17.75H12.5' }],
};

export const elIconHistory: ElIconData = {
  name: 'history',
  aliases: ['clock-rotate-left'],
  shapes: [
    { path: 'M4.5 12A7.5 7.5 0 1 0 7 6.4L4.5 8.75M4.5 4.25V8.75H9' },
    { path: 'M12 8.25V12L14.75 13.75' },
  ],
};

export const elIconMerge: ElIconData = {
  name: 'merge',
  aliases: ['code-merge'],
  shapes: [
    { circle: [7, 6, 2.25] },
    { circle: [7, 18, 2.25] },
    { circle: [17, 16, 2.25] },
    { path: 'M7 8.25V15.75M7 8.5C7 12.5 10 16 14.75 16' },
  ],
};

export const elIconList: ElIconData = {
  name: 'list',
  aliases: ['list-ul'],
  mirror: true,
  shapes: [
    { circle: [5.25, 6.75, 0.6], fill: true },
    { circle: [5.25, 12, 0.6], fill: true },
    { circle: [5.25, 17.25, 0.6], fill: true },
    { path: 'M9.25 6.75H19.75M9.25 12H19.75M9.25 17.25H19.75' },
  ],
};

export const elIconListOrdered: ElIconData = {
  name: 'list-ordered',
  aliases: ['list-ol'],
  shapes: [
    { path: 'M4.5 5.5 6.25 4.25V9.5' },
    {
      path: 'M4.5 15.5A1.6 1.6 0 0 1 7.5 16.25C7.5 17.4 4.5 18.4 4.5 19.75H7.75',
    },
    { path: 'M11 6.75H19.75M11 17.5H19.75' },
  ],
};

export const elIconHeadset: ElIconData = {
  name: 'headset',
  shapes: [
    { path: 'M5.5 12.75V12A6.5 6.5 0 0 1 18.5 12V12.75' },
    { rect: [3.75, 12.5, 3.75, 5.75, 1.25] },
    { rect: [16.5, 12.5, 3.75, 5.75, 1.25] },
    { path: 'M18.4 18.25A2 2 0 0 1 16.4 20.25H13.25' },
  ],
};

export const elIconBot: ElIconData = {
  name: 'bot',
  aliases: ['robot'],
  shapes: [
    { rect: [5.25, 8, 13.5, 11.5, 2.25] },
    {
      path: 'M12 8V5.25M9.5 12.75V14.25M14.5 12.75V14.25M3.75 12.5V15M20.25 12.5V15',
    },
    { circle: [12, 4.25, 0.6], fill: true },
  ],
};

export const elIconSwap: ElIconData = {
  name: 'swap',
  aliases: ['right-left', 'arrow-right-arrow-left'],
  shapes: [
    {
      path: 'M4.75 8.5H19.25M15.75 5 19.25 8.5 15.75 12M19.25 15.5H4.75M8.25 12 4.75 15.5 8.25 19',
    },
  ],
};

export const elIconBan: ElIconData = {
  name: 'ban',
  shapes: [RING, { path: 'M6.17 6.17 17.83 17.83' }],
};

export const elIconBank: ElIconData = {
  name: 'bank',
  aliases: ['building-columns', 'landmark'],
  shapes: [
    { path: 'M4.25 9.25H19.75L12 4.25Z' },
    {
      path: 'M6.75 12V16.75M10.25 12V16.75M13.75 12V16.75M17.25 12V16.75M4.25 19.75H19.75',
    },
  ],
};

export const elIconPuzzle: ElIconData = {
  name: 'puzzle',
  aliases: ['puzzle-piece'],
  shapes: [
    {
      path: 'M5 8.5A1.5 1.5 0 0 1 6.5 7H9.25A2.25 2.25 0 1 1 13.75 7H16.5A1.5 1.5 0 0 1 18 8.5V11.25A2.25 2.25 0 1 1 18 15.75V18.5A1.5 1.5 0 0 1 16.5 20H6.5A1.5 1.5 0 0 1 5 18.5Z',
    },
  ],
};

export const elIconPalette: ElIconData = {
  name: 'palette',
  shapes: [
    {
      path: 'M12 3.75A8.25 8.25 0 0 0 12 20.25C13.25 20.25 13.75 19.5 13.75 18.6 13.75 17.4 12.75 17 12.75 15.9 12.75 14.9 13.5 14.25 14.6 14.25H16.5A3.75 3.75 0 0 0 20.25 10.5C20.25 6.75 16.5 3.75 12 3.75Z',
    },
    { circle: [7.75, 12, 0.6], fill: true },
    { circle: [9, 8.25, 0.6], fill: true },
    { circle: [13, 7.25, 0.6], fill: true },
    { circle: [16.5, 9.5, 0.6], fill: true },
  ],
};

export const elIconFileDownload: ElIconData = {
  name: 'file-download',
  aliases: ['file-arrow-down'],
  shapes: [PAGE, { path: 'M12 11.5V17.25M9.5 14.75 12 17.25 14.5 14.75' }],
};

export const elIconBanknote: ElIconData = {
  name: 'banknote',
  aliases: ['money-bill', 'money-bill-transfer'],
  shapes: [
    { rect: [3.75, 6.25, 16.5, 11.5, 2.25] },
    { circle: [12, 12, 2.5] },
    { path: 'M7 9.75V9.76M17 14.25V14.26' },
  ],
};

export const elIconMessages: ElIconData = {
  name: 'messages',
  aliases: ['comments'],
  shapes: [
    {
      path: 'M6 8.75H13.25A2.25 2.25 0 0 1 15.5 11V15A2.25 2.25 0 0 1 13.25 17.25H9.75L6.5 20V17.25H6A2.25 2.25 0 0 1 3.75 15V11A2.25 2.25 0 0 1 6 8.75Z',
    },
    {
      path: 'M8.5 8.75V6A2.25 2.25 0 0 1 10.75 3.75H18A2.25 2.25 0 0 1 20.25 6V10.5A2.25 2.25 0 0 1 18 12.75H15.5',
    },
  ],
};

export const elIconPointer: ElIconData = {
  name: 'pointer',
  aliases: ['arrow-pointer'],
  shapes: [
    { path: 'M5 5 10 19.25 12.5 12.5 19.25 10Z' },
    { path: 'M13 13 18.25 18.25' },
  ],
};

export const elIconType: ElIconData = {
  name: 'type',
  aliases: ['font'],
  shapes: [{ path: 'M5 7.25V5H19V7.25M12 5V19M9.25 19H14.75' }],
};

export const elIconSquare: ElIconData = {
  name: 'square',
  shapes: [{ rect: [4.25, 4.25, 15.5, 15.5, 2.25] }],
};

export const elIconFlag: ElIconData = {
  name: 'flag',
  shapes: [
    { path: 'M5.75 20.25V4.75' },
    { path: 'M5.75 4.75H18.25L15.75 9 18.25 13.25H5.75' },
  ],
};

export const elIconEye: ElIconData = {
  name: 'eye',
  shapes: [EYE, { circle: [12, 12, 2.75] }],
};

export const elIconEyeOff: ElIconData = {
  name: 'eye-off',
  aliases: ['eye-slash'],
  shapes: [EYE, { circle: [12, 12, 2.75] }, { path: 'M4.5 4.5 19.5 19.5' }],
};

export const elIconGlobe: ElIconData = {
  name: 'globe',
  shapes: [
    RING,
    {
      path: 'M3.75 12H20.25M12 3.75C9.75 6 8.75 9 8.75 12S9.75 18 12 20.25C14.25 18 15.25 15 15.25 12S14.25 6 12 3.75Z',
    },
  ],
};

export const elIconMapPin: ElIconData = {
  name: 'map-pin',
  aliases: ['location-dot'],
  shapes: [
    {
      path: 'M12 20.25C8 16.5 5.75 13.25 5.75 10A6.25 6.25 0 0 1 18.25 10C18.25 13.25 16 16.5 12 20.25Z',
    },
    { circle: [12, 10, 2.25] },
  ],
};

export const elIconPhone: ElIconData = {
  name: 'phone',
  shapes: [
    {
      path: 'M8.5 4.25H6.25A2 2 0 0 0 4.25 6.4C4.75 13.75 10.25 19.25 17.6 19.75A2 2 0 0 0 19.75 17.75V15.5L16 14 14 16C11.5 14.75 9.25 12.5 8 10L10 8Z',
    },
  ],
};

export const elIconBriefcase: ElIconData = {
  name: 'briefcase',
  shapes: [
    { rect: [3.75, 7.25, 16.5, 12.5, 2.25] },
    {
      path: 'M9 7.25V5.75A1.5 1.5 0 0 1 10.5 4.25H13.5A1.5 1.5 0 0 1 15 5.75V7.25M3.75 12.75H20.25',
    },
  ],
};

export const elIconChartBar: ElIconData = {
  name: 'chart-bar',
  aliases: ['chart-column', 'chart-simple'],
  shapes: [
    { path: 'M3.75 4.25V18A2.25 2.25 0 0 0 6 20.25H20.25' },
    { path: 'M8.75 16.25V12.5M12.75 16.25V8.25M16.75 16.25V10.75' },
  ],
};

export const elIconChartPie: ElIconData = {
  name: 'chart-pie',
  shapes: [
    { path: 'M11 5.75A7.25 7.25 0 1 0 18.25 13H11Z' },
    { path: 'M13.75 3.75V10.25H20.25A6.5 6.5 0 0 0 13.75 3.75Z' },
  ],
};

export const elIconUpload: ElIconData = {
  name: 'upload',
  shapes: [
    {
      path: 'M12 15.25V4M7.25 8.75 12 4 16.75 8.75M4 16.75V18A2.25 2.25 0 0 0 6.25 20.25H17.75A2.25 2.25 0 0 0 20 18V16.75',
    },
  ],
};

export const elIconExternalLink: ElIconData = {
  name: 'external-link',
  aliases: ['arrow-up-right-from-square', 'up-right-from-square'],
  shapes: [
    {
      path: 'M10.25 5.25H7A2.25 2.25 0 0 0 4.75 7.5V17A2.25 2.25 0 0 0 7 19.25H16.5A2.25 2.25 0 0 0 18.75 17V13.75',
    },
    { path: 'M13.75 4.75H19.25V10.25M19.25 4.75 11 13' },
  ],
};

export const elIconBookmark: ElIconData = {
  name: 'bookmark',
  shapes: [
    {
      path: 'M6.25 6A2.25 2.25 0 0 1 8.5 3.75H15.5A2.25 2.25 0 0 1 17.75 6V20.25L12 16.25 6.25 20.25Z',
    },
  ],
};

export const elIconArchive: ElIconData = {
  name: 'archive',
  aliases: ['box-archive'],
  shapes: [
    { rect: [3.75, 4.25, 16.5, 4.25, 1.25] },
    {
      path: 'M5.25 8.5V17.75A2.25 2.25 0 0 0 7.5 20H16.5A2.25 2.25 0 0 0 18.75 17.75V8.5M10 12.25H14',
    },
  ],
};

export const elIconSun: ElIconData = {
  name: 'sun',
  shapes: [
    { circle: [12, 12, 3.5] },
    {
      path: 'M12 3.75V5.25M12 18.75V20.25M3.75 12H5.25M18.75 12H20.25M6.15 6.15 7.2 7.2M16.8 16.8 17.85 17.85M6.15 17.85 7.2 16.8M16.8 7.2 17.85 6.15',
    },
  ],
};

export const elIconMoon: ElIconData = {
  name: 'moon',
  shapes: [
    { path: 'M19.75 14.5A8 8 0 1 1 9.5 4.25 6.25 6.25 0 0 0 19.75 14.5Z' },
  ],
};

// Batch 3: account, money, media, layout and editing.

export const elIconLogIn: ElIconData = {
  name: 'log-in',
  aliases: ['right-to-bracket'],
  mirror: true,
  shapes: [
    {
      path: 'M9.75 4.25H17A2.25 2.25 0 0 1 19.25 6.5V17.5A2.25 2.25 0 0 1 17 19.75H9.75',
    },
    { path: 'M3.75 12H14M10 8 14 12 10 16' },
  ],
};

export const elIconUserMinus: ElIconData = {
  name: 'user-minus',
  shapes: [
    { circle: [10, 8, 3.75] },
    { path: 'M3.5 20.25A6.75 5.5 0 0 1 16.5 20.25M15.75 10.5H20.75' },
  ],
};

export const elIconUserCheck: ElIconData = {
  name: 'user-check',
  shapes: [
    { circle: [10, 8, 3.75] },
    {
      path: 'M3.5 20.25A6.75 5.5 0 0 1 16.5 20.25M15.75 10.75 17.5 12.5 20.75 9',
    },
  ],
};

export const elIconBuilding: ElIconData = {
  name: 'building',
  shapes: [
    {
      path: 'M5.25 20.25V5.5A1.75 1.75 0 0 1 7 3.75H13.25A1.75 1.75 0 0 1 15 5.5V20.25M15 9.75H17A1.75 1.75 0 0 1 18.75 11.5V20.25M3.75 20.25H20.25',
    },
    { path: 'M8.5 7.5H11.75M8.5 11H11.75M8.5 14.5H11.75' },
  ],
};

export const elIconWallet: ElIconData = {
  name: 'wallet',
  shapes: [
    { rect: [3.75, 6.25, 16.5, 13, 2.25] },
    {
      path: 'M5.75 6.25 14.9 4A1.5 1.5 0 0 1 16.75 5.45V6.25M20.25 11H16.75A1.75 1.75 0 0 0 16.75 14.5H20.25',
    },
  ],
};

export const elIconPercent: ElIconData = {
  name: 'percent',
  shapes: [
    { path: 'M18.25 5.75 5.75 18.25' },
    { circle: [7.25, 7.25, 2] },
    { circle: [16.75, 16.75, 2] },
  ],
};

export const elIconCalculator: ElIconData = {
  name: 'calculator',
  shapes: [
    { rect: [5.25, 3.75, 13.5, 16.5, 2.25] },
    { rect: [8, 6.5, 8, 3.5, 0.75] },
    {
      path: 'M8.75 13.25V13.26M12 13.25V13.26M15.25 13.25V13.26M8.75 16.75V16.76M12 16.75V16.76M15.25 16.75V16.76',
    },
  ],
};

export const elIconTrendingUp: ElIconData = {
  name: 'trending-up',
  aliases: ['arrow-trend-up'],
  shapes: [{ path: 'M3.75 17.25 9.5 11.5 13 15 20.25 7.75M15 7.75H20.25V13' }],
};

export const elIconTrendingDown: ElIconData = {
  name: 'trending-down',
  aliases: ['arrow-trend-down'],
  shapes: [{ path: 'M3.75 6.75 9.5 12.5 13 9 20.25 16.25M15 16.25H20.25V11' }],
};

export const elIconActivity: ElIconData = {
  name: 'activity',
  aliases: ['wave-pulse'],
  shapes: [{ path: 'M3.75 12H7.5L9.75 6 14.25 18 16.5 12H20.25' }],
};

export const elIconDatabase: ElIconData = {
  name: 'database',
  shapes: [
    {
      path: 'M4.75 6.5C4.75 5 8 3.75 12 3.75S19.25 5 19.25 6.5 16 9.25 12 9.25 4.75 8 4.75 6.5ZM4.75 6.5V17.5C4.75 19 8 20.25 12 20.25S19.25 19 19.25 17.5V6.5M4.75 12C4.75 13.5 8 14.75 12 14.75S19.25 13.5 19.25 12',
    },
  ],
};

export const elIconCloud: ElIconData = {
  name: 'cloud',
  shapes: [
    {
      path: 'M7.4 18H16.5A4.15 4.15 0 0 0 17 9.75 5.5 5.5 0 0 0 6.7 10.45 3.8 3.8 0 0 0 7.4 18Z',
    },
  ],
};

export const elIconZap: ElIconData = {
  name: 'zap',
  aliases: ['bolt'],
  shapes: [{ path: 'M13.25 3.75 5.75 13.25H12L10.75 20.25 18.25 10.75H12Z' }],
};

export const elIconCamera: ElIconData = {
  name: 'camera',
  shapes: [
    {
      path: 'M6 7.25H7.75L9.25 5H14.75L16.25 7.25H18A2.25 2.25 0 0 1 20.25 9.5V16.75A2.25 2.25 0 0 1 18 19H6A2.25 2.25 0 0 1 3.75 16.75V9.5A2.25 2.25 0 0 1 6 7.25Z',
    },
    { circle: [12, 12.75, 3.25] },
  ],
};

export const elIconVideo: ElIconData = {
  name: 'video',
  shapes: [
    { rect: [3.75, 6.5, 11.5, 11, 2.25] },
    { path: 'M15.25 10.5 20.25 7.75V16.25L15.25 13.5' },
  ],
};

export const elIconMic: ElIconData = {
  name: 'mic',
  aliases: ['microphone'],
  shapes: [
    { rect: [9, 3.75, 6, 10.5, 3] },
    { path: 'M6 11.5A6 6 0 0 0 18 11.5M12 17.5V20.25M9 20.25H15' },
  ],
};

export const elIconVolume: ElIconData = {
  name: 'volume',
  aliases: ['volume-high'],
  shapes: [
    { path: 'M4.25 9.5H7.25L11.5 5.75V18.25L7.25 14.5H4.25Z' },
    {
      path: 'M15 9.25A3.9 3.9 0 0 1 15 14.75M17.75 6.75A7.5 7.5 0 0 1 17.75 17.25',
    },
  ],
};

export const elIconVolumeOff: ElIconData = {
  name: 'volume-off',
  aliases: ['volume-xmark'],
  shapes: [
    { path: 'M4.25 9.5H7.25L11.5 5.75V18.25L7.25 14.5H4.25Z' },
    { path: 'M15.25 9.5 20.25 14.5M20.25 9.5 15.25 14.5' },
  ],
};

export const elIconFilePlus: ElIconData = {
  name: 'file-plus',
  shapes: [PAGE, { path: 'M12 12V17.5M9.25 14.75H14.75' }],
};

export const elIconGrid: ElIconData = {
  name: 'grid',
  aliases: ['table-cells-large'],
  shapes: [
    { rect: [4.25, 4.25, 6.5, 6.5, 1.5] },
    { rect: [13.25, 4.25, 6.5, 6.5, 1.5] },
    { rect: [4.25, 13.25, 6.5, 6.5, 1.5] },
    { rect: [13.25, 13.25, 6.5, 6.5, 1.5] },
  ],
};

export const elIconPanelLeft: ElIconData = {
  name: 'panel-left',
  mirror: true,
  shapes: [
    { rect: [3.75, 4.75, 16.5, 14.5, 2.25] },
    { path: 'M9.25 4.75V19.25' },
  ],
};

export const elIconMaximize: ElIconData = {
  name: 'maximize',
  aliases: ['expand'],
  shapes: [
    {
      path: 'M14.25 4.25H19.75V9.75M19.75 4.25 13.75 10.25M9.75 19.75H4.25V14.25M4.25 19.75 10.25 13.75',
    },
  ],
};

export const elIconMinimize: ElIconData = {
  name: 'minimize',
  aliases: ['compress'],
  shapes: [
    {
      path: 'M19.75 4.25 14 10M14 5.25V10H18.75M4.25 19.75 10 14M10 18.75V14H5.25',
    },
  ],
};

export const elIconRedo: ElIconData = {
  name: 'redo',
  shapes: [
    {
      path: 'M15.5 4.75 19.75 9 15.5 13.25M19.75 9H10A5.25 5.25 0 0 0 10 19.5H14.5',
    },
  ],
};

export const elIconSave: ElIconData = {
  name: 'save',
  aliases: ['floppy-disk'],
  shapes: [
    {
      path: 'M6 3.75H15.5L20.25 8.5V18A2.25 2.25 0 0 1 18 20.25H6A2.25 2.25 0 0 1 3.75 18V6A2.25 2.25 0 0 1 6 3.75Z',
    },
    {
      path: 'M7.75 3.75V7.75H14.25V3.75M7.25 20.25V14.25A1 1 0 0 1 8.25 13.25H15.75A1 1 0 0 1 16.75 14.25V20.25',
    },
  ],
};

export const elIconShare: ElIconData = {
  name: 'share',
  aliases: ['share-nodes'],
  shapes: [
    { circle: [17.5, 5.75, 2.25] },
    { circle: [6.5, 12, 2.25] },
    { circle: [17.5, 18.25, 2.25] },
    { path: 'M8.5 10.9 15.5 6.85M8.5 13.1 15.5 17.15' },
  ],
};

export const elIconLockOpen: ElIconData = {
  name: 'lock-open',
  aliases: ['unlock'],
  shapes: [
    { rect: [5.25, 10.75, 13.5, 9.5, 2.25] },
    { path: 'M8.25 10.75V7.5A3.75 3.75 0 0 1 15.4 5.9' },
  ],
};

export const elIconCircleHelp: ElIconData = {
  name: 'circle-help',
  aliases: ['circle-question'],
  shapes: [
    RING,
    { path: 'M9.6 9.5A2.5 2.5 0 0 1 14.4 9.9C14.4 11.5 12 11.9 12 13.4' },
    { path: 'M12 16.4V16.41' },
  ],
};

export const elIconCirclePlus: ElIconData = {
  name: 'circle-plus',
  shapes: [RING, { path: 'M12 8.25V15.75M8.25 12H15.75' }],
};

export const elIconCircleMinus: ElIconData = {
  name: 'circle-minus',
  shapes: [RING, { path: 'M8.25 12H15.75' }],
};

export const elIconCalendarCheck: ElIconData = {
  name: 'calendar-check',
  shapes: [
    { rect: [3.75, 5.25, 16.5, 15, 2.25] },
    { path: 'M3.75 10.25H20.25M8.25 3.25V7M15.75 3.25V7' },
    { path: 'M9 15.25 11 17.25 15 13.25' },
  ],
};

export const elIconGift: ElIconData = {
  name: 'gift',
  shapes: [
    { rect: [3.75, 8, 16.5, 3.5, 1.25] },
    {
      path: 'M5.25 11.5V18A2.25 2.25 0 0 0 7.5 20.25H16.5A2.25 2.25 0 0 0 18.75 18V11.5M12 8V20.25',
    },
    {
      path: 'M12 8C10.5 4.5 7.25 4 7.25 6 7.25 7.5 9.5 8 12 8 14.5 8 16.75 7.5 16.75 6 16.75 4 13.5 4.5 12 8Z',
    },
  ],
};

export const elIconCart: ElIconData = {
  name: 'cart',
  aliases: ['cart-shopping'],
  shapes: [
    {
      path: 'M3.75 4.25H5.5L7.6 15A1.5 1.5 0 0 0 9.1 16.25H17.4A1.5 1.5 0 0 0 18.85 15.1L20.25 8H6.4',
    },
    { circle: [9.5, 19.4, 0.85], fill: true },
    { circle: [17, 19.4, 0.85], fill: true },
  ],
};

/** The icons that the components use, for `provideElIcons(...elCoreIcons)`. */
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

/** Every icon of this file, for `provideElIcons(...elIcons)`. */
export const elIcons: readonly ElIconData[] = [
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
  elIconFolder,
  elIconFolderOpen,
  elIconFolderPlus,
  elIconDownload,
  elIconPrinter,
  elIconPaperclip,
  elIconReceipt,
  elIconCreditCard,
  elIconChartLine,
  elIconUsers,
  elIconUserPlus,
  elIconHome,
  elIconSettings,
  elIconSliders,
  elIconFilter,
  elIconMenu,
  elIconMoreVertical,
  elIconLogOut,
  elIconBell,
  elIconMail,
  elIconSend,
  elIconMessage,
  elIconStar,
  elIconStarFilled,
  elIconHeart,
  elIconHeartFilled,
  elIconLink,
  elIconUnlink,
  elIconRefresh,
  elIconUndo,
  elIconScissors,
  elIconBold,
  elIconItalic,
  elIconUnderline,
  elIconLock,
  elIconKey,
  elIconShield,
  elIconTag,
  elIconTruck,
  elIconBox,
  elIconServer,
  elIconBranch,
  elIconCircleUser,
  elIconClipboard,
  elIconClipboardList,
  elIconHistory,
  elIconMerge,
  elIconList,
  elIconListOrdered,
  elIconHeadset,
  elIconBot,
  elIconSwap,
  elIconBan,
  elIconBank,
  elIconPuzzle,
  elIconPalette,
  elIconFileDownload,
  elIconBanknote,
  elIconMessages,
  elIconPointer,
  elIconType,
  elIconSquare,
  elIconFlag,
  elIconEye,
  elIconEyeOff,
  elIconGlobe,
  elIconMapPin,
  elIconPhone,
  elIconBriefcase,
  elIconChartBar,
  elIconChartPie,
  elIconUpload,
  elIconExternalLink,
  elIconBookmark,
  elIconArchive,
  elIconSun,
  elIconMoon,
  elIconLogIn,
  elIconUserMinus,
  elIconUserCheck,
  elIconBuilding,
  elIconWallet,
  elIconPercent,
  elIconCalculator,
  elIconTrendingUp,
  elIconTrendingDown,
  elIconActivity,
  elIconDatabase,
  elIconCloud,
  elIconZap,
  elIconCamera,
  elIconVideo,
  elIconMic,
  elIconVolume,
  elIconVolumeOff,
  elIconFilePlus,
  elIconGrid,
  elIconPanelLeft,
  elIconMaximize,
  elIconMinimize,
  elIconRedo,
  elIconSave,
  elIconShare,
  elIconLockOpen,
  elIconCircleHelp,
  elIconCirclePlus,
  elIconCircleMinus,
  elIconCalendarCheck,
  elIconGift,
  elIconCart,
];
