import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  InjectionToken,
  input,
  signal,
} from '@angular/core';

/** `mac` draws ⌘ ⌥ ⇧ ⌃; `other` writes Ctrl, Alt, Shift. */
export type ElKbdPlatform = 'mac' | 'other';
export type ElKbdVariant = 'key' | 'plain';
export type ElKbdSize = 'sm' | 'md';

/**
 * Fixes the platform for every `el-kbd`, for example from the user agent on the server.
 * Without it, the server and the first browser render use `other`, and the browser
 * switches to `mac` after it has started on a Mac, so the hydrated markup matches.
 */
export const EL_KBD_PLATFORM = new InjectionToken<ElKbdPlatform>(
  'EL_KBD_PLATFORM',
);

/** One key: what it looks like and what screen readers hear. */
export interface ElKbdKey {
  readonly label: string;
  readonly spoken: string;
}

const KEYS: Record<string, readonly [mac: ElKbdKey, other: ElKbdKey]> = {
  mod: [
    { label: '⌘', spoken: 'Command' },
    { label: 'Ctrl', spoken: 'Control' },
  ],
  cmd: [
    { label: '⌘', spoken: 'Command' },
    { label: 'Win', spoken: 'Windows' },
  ],
  ctrl: [
    { label: '⌃', spoken: 'Control' },
    { label: 'Ctrl', spoken: 'Control' },
  ],
  alt: [
    { label: '⌥', spoken: 'Option' },
    { label: 'Alt', spoken: 'Alt' },
  ],
  shift: [
    { label: '⇧', spoken: 'Shift' },
    { label: 'Shift', spoken: 'Shift' },
  ],
  enter: [
    { label: '↵', spoken: 'Return' },
    { label: 'Enter', spoken: 'Enter' },
  ],
  backspace: [
    { label: '⌫', spoken: 'Delete' },
    { label: 'Backspace', spoken: 'Backspace' },
  ],
  delete: [
    { label: '⌦', spoken: 'Forward delete' },
    { label: 'Del', spoken: 'Delete' },
  ],
  esc: [
    { label: 'Esc', spoken: 'Escape' },
    { label: 'Esc', spoken: 'Escape' },
  ],
  tab: [
    { label: '⇥', spoken: 'Tab' },
    { label: 'Tab', spoken: 'Tab' },
  ],
  space: [
    { label: 'Space', spoken: 'Space' },
    { label: 'Space', spoken: 'Space' },
  ],
  up: [
    { label: '↑', spoken: 'Up arrow' },
    { label: '↑', spoken: 'Up arrow' },
  ],
  down: [
    { label: '↓', spoken: 'Down arrow' },
    { label: '↓', spoken: 'Down arrow' },
  ],
  left: [
    { label: '←', spoken: 'Left arrow' },
    { label: '←', spoken: 'Left arrow' },
  ],
  right: [
    { label: '→', spoken: 'Right arrow' },
    { label: '→', spoken: 'Right arrow' },
  ],
};

const ALIASES: Record<string, string> = {
  command: 'cmd',
  meta: 'cmd',
  win: 'cmd',
  control: 'ctrl',
  option: 'alt',
  opt: 'alt',
  return: 'enter',
  escape: 'esc',
  del: 'delete',
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
};

const SPOKEN_SYMBOLS: Record<string, string> = {
  '?': 'Question mark',
  '/': 'Slash',
  '.': 'Period',
  ',': 'Comma',
  '-': 'Minus',
  '=': 'Equals',
  '[': 'Left bracket',
  ']': 'Right bracket',
  ';': 'Semicolon',
  "'": 'Quote',
  '`': 'Backtick',
  '\\': 'Backslash',
};

/**
 * Splits a shortcut such as `mod+k`, `shift+?` or `Ctrl+Alt+Delete` into keys for the
 * platform. Modifier names are case-insensitive; single letters are shown in capitals.
 * A literal plus is written `mod++` or `plus`.
 */
export function parseKeys(keys: string, platform: ElKbdPlatform): ElKbdKey[] {
  const parts = keys
    .trim()
    .replace(/\+\+$/, '+plus')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.map((part) => {
    const lower = part.toLowerCase();
    const name = ALIASES[lower] ?? lower;
    const known = KEYS[name];
    if (known) {
      return known[platform === 'mac' ? 0 : 1];
    }
    if (name === 'plus') {
      return { label: '+', spoken: 'Plus' };
    }
    if (/^f\d{1,2}$/.test(name)) {
      return { label: name.toUpperCase(), spoken: name.toUpperCase() };
    }
    if (part.length === 1) {
      const label = part.toUpperCase();
      return { label, spoken: SPOKEN_SYMBOLS[part] ?? label };
    }
    return { label: part, spoken: part };
  });
}

/** True on macOS, iPadOS and iOS. */
export function isApplePlatform(nav: Navigator | undefined): boolean {
  if (!nav) {
    return false;
  }
  const data = (nav as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData;
  const platform = data?.platform || nav.platform || nav.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * A keyboard shortcut, such as `keys="mod+k"`: ⌘ K on a Mac, Ctrl K elsewhere. Screen
 * readers hear the key names ("Command K"), not the symbols.
 */
@Component({
  selector: 'el-kbd',
  templateUrl: './kbd.html',
  styleUrl: './kbd.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-kbd',
    '[class.el-kbd--plain]': 'variant() === "plain"',
    '[class.el-kbd--sm]': 'size() === "sm"',
  },
})
export class ElKbd {
  private readonly fixed = inject(EL_KBD_PLATFORM, { optional: true });
  private readonly detected = signal<ElKbdPlatform>('other');

  /** The shortcut, keys joined with `+`: `mod+k`, `shift+?`, `ctrl+alt+delete`. */
  readonly keys = input('');
  /** `key` draws each key in a box; `plain` is text only, as in menus. */
  readonly variant = input<ElKbdVariant>('key');
  readonly size = input<ElKbdSize>('md');
  /** Overrides the platform for this shortcut. */
  readonly platform = input<ElKbdPlatform | undefined>(undefined);

  protected readonly resolvedPlatform = computed(
    () => this.platform() ?? this.fixed ?? this.detected(),
  );
  protected readonly parsed = computed(() =>
    parseKeys(this.keys(), this.resolvedPlatform()),
  );
  protected readonly spoken = computed(() =>
    this.parsed()
      .map((key) => key.spoken)
      .join(' '),
  );

  constructor() {
    afterNextRender(() => {
      if (isApplePlatform(globalThis.navigator)) {
        this.detected.set('mac');
      }
    });
  }
}
