import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElToggle } from '@ng-elemental/ui/toggle/toggle';
import {
  ElToggleGroup,
  type ElToggleGroupValue,
} from '@ng-elemental/ui/toggle/toggle-group';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-toggle-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElToggle,
    ElToggleGroup,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './toggle-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ToggleDocPage {
  protected readonly installTab = signal('cli');

  protected readonly styles = signal<ElToggleGroupValue>(['bold']);
  protected readonly styleText = computed(() => {
    const value = this.styles();
    const list = Array.isArray(value) ? value : value ? [value] : [];
    return list.length ? list.join(', ') : 'plain text';
  });
  protected readonly watching = signal(true);
  protected readonly view = signal<ElToggleGroupValue>('list');

  protected readonly heroCode = `<el-toggle-group multiple ariaLabel="Text style" [(value)]="styles">
  <el-toggle variant="outline" value="bold" icon="bold" ariaLabel="Bold" />
  <el-toggle variant="outline" value="italic" icon="italic" ariaLabel="Italic" />
  <el-toggle variant="outline" value="underline" icon="underline" ariaLabel="Underline" />
</el-toggle-group>

// styles = signal<ElToggleGroupValue>(['bold']);`;

  protected readonly addCode = `npx @ng-elemental/cli add toggle`;

  protected readonly manualFilesCode = `ui/toggle/toggle.ts
ui/toggle/toggle.html
ui/toggle/toggle.scss
ui/toggle/toggle-group.ts
ui/toggle/toggle.token.ts
ui/button-group/button-group.ts
ui/button-group/button-group.scss`;

  protected readonly importSnippet = `import { ElToggle } from './ui/toggle/toggle';
import { ElToggleGroup } from './ui/toggle/toggle-group';`;

  protected readonly usageSnippet = `<el-toggle icon="bell" [(pressed)]="watching">Watch</el-toggle>`;

  protected readonly aloneCode = `<el-toggle variant="outline" icon="bell" [(pressed)]="watching">
  {{ watching() ? 'Watching' : 'Watch' }}
</el-toggle>`;

  protected readonly singleCode = `<el-toggle-group ariaLabel="View" [(value)]="view">
  <el-toggle variant="outline" value="list" icon="list">List</el-toggle>
  <el-toggle variant="outline" value="grid" icon="grid">Grid</el-toggle>
</el-toggle-group>`;

  protected readonly sizesCode = `<el-toggle size="sm" icon="star">Small</el-toggle>
<el-toggle size="md" icon="star">Medium</el-toggle>
<el-toggle size="lg" icon="star">Large</el-toggle>
<el-toggle variant="outline" icon="star" disabled>Disabled</el-toggle>`;

  protected readonly toggleProps: PropDefinition[] = [
    {
      name: 'pressed',
      type: 'boolean (model)',
      default: 'false',
      description:
        'Pressed or not, two-way with [(pressed)]. Inside el-toggle-group the group decides.',
    },
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'What this toggle stands for in the group value.',
    },
    {
      name: 'variant',
      type: "'ghost' | 'outline'",
      default: "'ghost'",
      description:
        'Ghost has no border until pressed; outline has one, and joins into a shape in a group.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: '32, 40 or 48 px tall, as el-button.',
    },
    {
      name: 'icon',
      type: 'ElIconSource',
      default: "''",
      description: 'Icon before the label. Without a label, set ariaLabel.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Name for an icon-only toggle. Keep it the same when pressed: "Bold", not "Unbold".',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the native button.',
    },
  ];

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string | string[] | null (model)',
      default: 'null',
      description:
        'The pressed value, or with multiple the list of them. Two-way with [(value)].',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description:
        'Lets several toggles be pressed. Without it, pressing one releases the other.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every toggle in the group.',
    },
    {
      name: 'ariaLabel, toolbar, orientation, attached',
      type: '',
      default: '',
      description: 'As on el-button-group.',
    },
  ];
}
