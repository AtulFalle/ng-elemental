import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElIcon,
  type ElIconData,
  type ElIconSize,
} from '@ng-elemental/ui/icon/icon';
import { elIcons, elIconSearch } from '@ng-elemental/ui/icon/icons';
import { EL_ICON_KEYWORDS } from '@ng-elemental/ui/icon/icon-keywords';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { CodeBlock } from '../ui/code-block';

interface IconEntry {
  readonly icon: ElIconData;
  readonly constName: string;
  /** Name, other names and search words, lower case. */
  readonly words: readonly string[];
}

const SIZES: Record<string, ElIconSize> = {
  '16': 'sm',
  '18': 'md',
  '20': 'lg',
};

function constName(name: string): string {
  return `elIcon${name.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase())}`;
}

const ENTRIES: readonly IconEntry[] = elIcons.map((icon) => ({
  icon,
  constName: constName(icon.name),
  words: [
    icon.name,
    ...(icon.aliases ?? []),
    ...(EL_ICON_KEYWORDS[icon.name] ?? []),
  ].map((word) => word.toLowerCase()),
}));

/** Every word of the query must start a word of the icon, so "bin" finds trash. */
export function matchesIcon(words: readonly string[], query: string): boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((term) =>
    words.some(
      (word) =>
        word.split(/[\s-]/).some((part) => part.startsWith(term)) ||
        word.startsWith(term),
    ),
  );
}

@Component({
  selector: 'app-icons-browser-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    ElIcon,
    ElInput,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    RouterLink,
  ],
  templateUrl: './icons-browser.html',
  styleUrls: ['./page.scss', './guide.scss', './icons-browser.scss'],
})
export class IconsBrowserPage {
  protected readonly searchIcon = elIconSearch;
  protected readonly total = ENTRIES.length;

  protected readonly query = signal('');
  protected readonly size = signal('20');
  protected readonly line = signal('1.75');
  protected readonly selectedName = signal(ENTRIES[0]?.icon.name ?? '');

  protected readonly iconSize = computed(() => SIZES[this.size()] ?? 'lg');
  protected readonly lineWidth = computed(() => Number(this.line()));

  protected readonly results = computed(() => {
    const query = this.query().trim();
    return query
      ? ENTRIES.filter((entry) => matchesIcon(entry.words, query))
      : ENTRIES;
  });

  protected readonly selected = computed(
    () =>
      ENTRIES.find((entry) => entry.icon.name === this.selectedName()) ??
      ENTRIES[0],
  );

  protected readonly markupCode = computed(() => {
    const entry = this.selected();
    const size = this.iconSize() === 'md' ? '' : ` size="${this.iconSize()}"`;
    const line = this.line() === '1.75' ? '' : ` strokeWidth="${this.line()}"`;
    return `<el-icon name="${entry.icon.name}"${size}${line} />`;
  });

  protected readonly importCode = computed(() => {
    const entry = this.selected();
    return `import { ${entry.constName} } from './ui/icon/icons';

// In a component:  protected readonly icon = ${entry.constName};
// In the template: <el-icon [icon]="icon" />
// Or by name, once: provideElIcons(${entry.constName}) in app.config.ts`;
  });

  protected select(name: string): void {
    this.selectedName.set(name);
  }

  protected otherNames(icon: ElIconData): string {
    return icon.aliases?.join(', ') ?? '';
  }
}
