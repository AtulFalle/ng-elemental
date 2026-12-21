import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElDock, ElDockItem } from '@ng-elemental/ui/dock/dock';
import { ElSeparator } from '@ng-elemental/ui/separator/separator';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

type Values = Readonly<Record<string, MotionControlValue>>;

@Component({
  selector: 'app-dock-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBadge,
    ElDock,
    ElDockItem,
    ElSeparator,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './dock-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-dock {
      display: flex;
      justify-content: center;
      padding-block-start: 4rem;
    }

    .docs-dock--side {
      justify-content: flex-start;
      padding-block-start: 0;
    }
  `,
})
export class DockDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'magnification',
      label: 'Magnification',
      type: 'number',
      min: 1,
      max: 2.5,
      step: 0.1,
      unit: '×',
    },
    {
      name: 'distance',
      label: 'Distance',
      type: 'number',
      min: 40,
      max: 300,
      step: 10,
      unit: 'px',
    },
  ];

  protected readonly values = signal<Values>({
    magnification: 1.5,
    distance: 120,
  });

  protected readonly magnification = computed(() =>
    Number(this.values()['magnification']),
  );
  protected readonly distance = computed(() =>
    Number(this.values()['distance']),
  );

  protected readonly apps = [
    { id: 'inbox', label: 'Inbox', icon: 'inbox' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    { id: 'files', label: 'Files', icon: 'folder' },
    { id: 'invoices', label: 'Invoices', icon: 'file-invoice' },
    { id: 'settings', label: 'Settings', icon: 'gear' },
  ];
  protected readonly open = signal('files');
  protected readonly tools = [
    { id: 'select', label: 'Select', icon: 'arrow-pointer' },
    { id: 'pen', label: 'Pen', icon: 'pen' },
    { id: 'text', label: 'Text', icon: 'font' },
    { id: 'shape', label: 'Shape', icon: 'square' },
    { id: 'comment', label: 'Comment', icon: 'comment' },
  ];
  protected readonly tool = signal('select');

  protected readonly heroCode = computed(
    () => `<el-dock ariaLabel="Apps" [magnification]="${this.magnification()}" [distance]="${this.distance()}">
  @for (app of apps; track app.id) {
    <el-dock-item
      [label]="app.label"
      [icon]="app.icon"
      [active]="open() === app.id"
      (activated)="open.set(app.id)"
    />
  }
</el-dock>`,
  );

  protected readonly usageSnippet = `<el-dock ariaLabel="Apps">
  <el-dock-item label="Inbox" icon="inbox" (activated)="go('/inbox')" />
  <el-dock-item label="Calendar" icon="calendar" (activated)="go('/calendar')" />
</el-dock>`;

  protected readonly sideCode = `<el-dock ariaLabel="Drawing tools" orientation="vertical" [magnification]="1.3">
  @for (item of tools; track item.id) {
    <el-dock-item
      [label]="item.label"
      [icon]="item.icon"
      [active]="tool() === item.id"
      (activated)="tool.set(item.id)"
    />
  }
</el-dock>`;

  protected readonly badgeCode = `<el-dock ariaLabel="Workspace">
  <el-dock-item label="Inbox, 4 unread" icon="inbox">
    <el-badge elDockBadge size="sm" color="error" [count]="4" aria-hidden="true" />
  </el-dock-item>
  <el-dock-item label="Your profile"><strong>AF</strong></el-dock-item>
  <el-separator orientation="vertical" />
  <el-dock-item label="Trash, empty" icon="trash" disabled />
</el-dock>`;

  protected readonly tokensCode = `el-dock {
  --el-dock-size: 3.25rem;      /* item at rest, 2.75rem by default */
  --el-dock-gap: 0.75rem;       /* 0.5rem by default */
  --el-dock-padding: 0.75rem;   /* 0.5rem by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion icon tooltip dock`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/icon/            (item icons)
ui/tooltip/         (the label bubble)
ui/dock/dock.ts
ui/dock/dock.html
ui/dock/dock.scss
ui/dock/dock-item.ts
ui/dock/dock-item.html
ui/dock/dock-item.scss`;

  protected readonly importSnippet = `import { ElDock, ElDockItem } from './ui/dock/dock';`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'magnification',
      type: 'number',
      default: '1.5',
      description:
        'el-dock. Size of the item under the pointer, as a multiple of its rest size. 1 turns the effect off.',
    },
    {
      name: 'distance',
      type: 'number',
      default: '120',
      description:
        'el-dock. How far from an item the pointer still enlarges it, in px. Smaller values affect fewer neighbours.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'el-dock. Direction of the bar and of the arrow keys.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'el-dock. Name of the toolbar.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        "el-dock-item. The button's accessible name, also shown on hover and focus.",
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: '—',
      description:
        'el-dock-item. Icon object or name. Leave it out to project your own content.',
    },
    {
      name: 'active',
      type: 'boolean',
      default: 'false',
      description: 'el-dock-item. Shows a dot and sets aria-current.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'el-dock-item. Arrow keys skip it.',
    },
    {
      name: '(activated)',
      type: 'void',
      default: '—',
      description: 'el-dock-item. Clicked, or pressed with Enter or Space.',
    },
    {
      name: '[elDockBadge]',
      type: 'content',
      default: '—',
      description: 'el-dock-item. Element pinned to the top corner.',
    },
  ];
}
