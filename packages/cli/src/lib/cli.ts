import { parseArgs } from 'node:util';
import { addComponents } from './add';
import { addIcons } from './icons';
import {
  formatCatalogJson,
  formatCatalogList,
  listCatalog,
  type ComponentKind,
} from './catalog';
import { readConfig } from './config';
import { initCommand } from './init';
import { isInteractive } from './prompt';
import { checkUpdates, formatUpdateList, updateComponents } from './update';

export async function run(argv: string[]): Promise<void> {
  const [command, ...rest] = argv;

  if (!command || command === '-h' || command === '--help') {
    printUsage();
    if (!command) {
      throw new Error('Missing command. Use --help to see available commands.');
    }
    return;
  }

  if (command === 'init') {
    const flags = parseInitArgv(rest);
    await initCommand({
      cwd: process.cwd(),
      ...flags,
    });
    return;
  }

  if (command === 'add') {
    const flags = parseAddArgv(rest);
    const icons = flags.names.filter((name) => name.startsWith('icon/'));
    const components = flags.names.filter((name) => !name.startsWith('icon/'));
    if (components.length > 0) {
      addComponents({
        cwd: process.cwd(),
        names: components,
        force: flags.force,
        dryRun: flags.dryRun,
      });
    }
    if (icons.length > 0) {
      addIcons({ cwd: process.cwd(), names: icons, dryRun: flags.dryRun });
    }
    return;
  }

  if (command === 'list') {
    const flags = parseListArgv(rest);
    const entries = listCatalog({ kind: flags.kind });
    console.log(flags.json ? formatCatalogJson(entries) : formatCatalogList(entries));
    return;
  }

  if (command === 'update') {
    const flags = parseUpdateArgv(rest);
    const cwd = process.cwd();
    let names = flags.names;
    if (flags.all) {
      names = checkUpdates(cwd)
        .filter((status) => status.state !== 'up-to-date')
        .map((status) => status.name);
      if (names.length === 0) {
        console.log('Everything is up to date.');
        return;
      }
    }
    if (names.length === 0) {
      console.log(formatUpdateList(checkUpdates(cwd), readConfig(cwd).componentsDir));
      return;
    }
    await updateComponents({
      cwd,
      names,
      force: flags.force,
      dryRun: flags.dryRun,
      interactive: isInteractive(),
    });
    return;
  }

  throw new Error(`Unknown command "${command}". Use --help to see available commands.`);
}

export function parseInitArgv(args: string[]): {
  yes: boolean;
  path?: string;
  skipTheme: boolean;
  styles?: string;
} {
  const { values } = parseArgs({
    args,
    options: {
      yes: { type: 'boolean', default: false },
      path: { type: 'string' },
      'skip-theme': { type: 'boolean', default: false },
      styles: { type: 'string' },
    },
    strict: true,
    allowPositionals: false,
  });

  return {
    yes: Boolean(values.yes),
    path: values.path,
    skipTheme: Boolean(values['skip-theme']),
    styles: values.styles,
  };
}

export function parseAddArgv(args: string[]): {
  names: string[];
  force: boolean;
  dryRun?: boolean;
} {
  const { values, positionals } = parseArgs({
    args,
    options: {
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });

  // Accept "add button,input" as well as "add button input".
  const names = positionals.flatMap((arg) => arg.split(',')).map((name) => name.trim()).filter(Boolean);
  if (names.length === 0) {
    throw new Error('Usage: ng-elemental add <component> [more components…] [--force] [--dry-run]');
  }
  return {
    names,
    force: Boolean(values.force),
    ...(values['dry-run'] ? { dryRun: true } : {}),
  };
}

export function parseUpdateArgv(args: string[]): {
  names: string[];
  all: boolean;
  force: boolean;
  dryRun: boolean;
} {
  const { values, positionals } = parseArgs({
    args,
    options: {
      all: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });
  const names = positionals.flatMap((arg) => arg.split(',')).map((name) => name.trim()).filter(Boolean);
  if (values.all && names.length > 0) {
    throw new Error('Pass component names or --all, not both.');
  }
  return {
    names,
    all: Boolean(values.all),
    force: Boolean(values.force),
    dryRun: Boolean(values['dry-run']),
  };
}

const CATALOG_KINDS = ['component', 'directive', 'pipe', 'service', 'theme'] as const;

export function parseListArgv(args: string[]): { kind?: ComponentKind; json: boolean } {
  const { values } = parseArgs({
    args,
    options: {
      kind: { type: 'string' },
      json: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  const kind = values.kind;
  if (kind !== undefined) {
    if (!CATALOG_KINDS.includes(kind as ComponentKind)) {
      throw new Error(`Unknown kind "${kind}". Use one of: ${CATALOG_KINDS.join(', ')}`);
    }
    return { kind: kind as ComponentKind, json: Boolean(values.json) };
  }
  return { json: Boolean(values.json) };
}

function printUsage(): void {
  console.log(`ng-elemental — copy Angular components into your app

Usage:
  npx @ng-elemental/cli init [--yes] [--path <dir>] [--skip-theme]
  npx @ng-elemental/cli add <component> [more components…] [--force] [--dry-run]
  npx @ng-elemental/cli update [component…] [--all] [--force] [--dry-run]
  npx @ng-elemental/cli list [--kind component|directive|pipe|service|theme] [--json]

Commands:
  init          Create elemental.json, prompt for the components path, and install theme tokens
  list          List copy-paste components (optional --kind filter)
  add           Copy one or more components, e.g. \`add button input select\`.
                Missing dependencies (such as icon) are copied too.
                Pass --dry-run to preview files without writing.
  update        List copied components that have a newer version.
                \`update <name>\` applies it: files you did not change are
                replaced, files you changed show a diff and stay yours unless
                you answer yes or pass --force. --dry-run shows every diff.
  add theme             Copy design tokens (installed automatically by init)
  add icon              Copy the Icon component into your project
  add icon/calendar     Add one icon of the set (copies icon first if it is missing)
  add button            Copy the Button component into your project
  add chip              Copy the Chip component into your project
  add badge             Copy the Badge component into your project
  add label             Copy the Label component into your project
  add form-error        Copy the Form Error component into your project
  add input             Copy the Input component into your project
  add checkbox          Copy the Checkbox component into your project
  add slide-toggle      Copy the Slide Toggle component into your project
  add radio             Copy the Radio component into your project
  add select            Copy the Select component into your project
  add autocomplete      Copy the Autocomplete component into your project
  add tabs              Copy the Tabs component into your project
  add stepper           Copy the Stepper component into your project
  add accordion         Copy the Accordion component into your project
  add segmented-button  Copy the Segmented Button component into your project
  add datepicker        Copy the Date Picker and Date Range Picker into your project
  add progress          Copy the Progress (line + circle) components into your project
  add slider            Copy the Slider component into your project
  add carousel          Copy the Carousel component into your project
  add initials          Copy the initials pipe into your project
  add user-profile      Copy the User Profile component into your project
  add avatar            Copy the Avatar component into your project
  add card              Copy the Card component into your project
  add container         Copy the Container layout component into your project
  add stack             Copy the Stack layout component into your project
  add grid              Copy the Grid layout component into your project
  add aspect-ratio      Copy the Aspect Ratio layout component into your project
  add scroll-area       Copy the Scroll Area layout component into your project
  add separator         Copy the Separator layout component into your project
  add resizable         Copy the Resizable panels into your project
  add list              Copy the List and List Item components into your project
  add tree              Copy the Tree component into your project
  add infinite-scroll   Copy the Infinite Scroll directive into your project
  add attachment        Copy the Attachment component into your project
  add file-upload       Copy the File Upload component into your project
  add table             Copy the Table component into your project
  add pagination        Copy the Pagination component into your project
  add skeleton          Copy the Skeleton placeholders and host directive into your project
  add breadcrumb        Copy the Breadcrumb component into your project
  add navigation        Copy the Navigation sidebar component into your project
  add sidebar           Copy the Sidebar, its layout, items, and trigger into your project
  add tooltip           Copy the Tooltip directive into your project
  add menu              Copy the Menu, panel, and item components into your project
  add menubar           Copy the Menubar component into your project
  add popover           Copy the Popover overlay into your project
  add dialog            Copy the Dialog overlay and dialog service into your project
  add alert             Copy the Alert banner component into your project
  add toast             Copy the Toast, Toaster, and toast service into your project
  add empty-state       Copy the Empty State placeholder into your project
  add snackbar          Copy the Snackbar bar and snackbar service into your project
  add sheet             Copy the Sheet overlay and sheet service into your project
  add drawer            Copy the Drawer overlay and drawer service into your project
`);
}
