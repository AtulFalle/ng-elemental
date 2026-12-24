import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElButtonGroup } from '@ng-elemental/ui/button-group/button-group';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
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
  selector: 'app-button-group-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElButtonGroup,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuTrigger,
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
  templateUrl: './button-group-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ButtonGroupDocPage {
  protected readonly installTab = signal('cli');
  protected readonly saved = signal('');
  protected readonly textStyle = signal<ElToggleGroupValue>(['bold']);
  protected readonly list = signal<ElToggleGroupValue>('bullets');

  protected readonly heroCode = `<el-button-group ariaLabel="Save">
  <el-button iconStart="save">Save</el-button>
  <el-menu ariaLabel="More ways to save">
    <el-button elMenuTrigger iconStart="chevron-down" ariaLabel="More ways to save" />
    <el-menu-panel>
      <el-menu-item>Save as draft</el-menu-item>
      <el-menu-item>Save and close</el-menu-item>
      <el-menu-item>Save a copy</el-menu-item>
    </el-menu-panel>
  </el-menu>
</el-button-group>`;

  protected readonly addCode = `npx @ng-elemental/cli add button-group`;

  protected readonly manualFilesCode = `ui/button-group/button-group.ts
ui/button-group/button-group.scss`;

  protected readonly importSnippet = `import { ElButtonGroup } from './ui/button-group/button-group';`;

  protected readonly usageSnippet = `<el-button-group ariaLabel="Pages">
  <el-button variant="outline">Previous</el-button>
  <el-button variant="outline">Next</el-button>
</el-button-group>`;

  protected readonly toolbarCode = `<el-button-group toolbar [attached]="false" ariaLabel="Formatting">
  <el-toggle-group multiple ariaLabel="Text style" [(value)]="textStyle">
    <el-toggle variant="outline" value="bold" icon="bold" ariaLabel="Bold" />
    <el-toggle variant="outline" value="italic" icon="italic" ariaLabel="Italic" />
    <el-toggle variant="outline" value="underline" icon="underline" ariaLabel="Underline" />
  </el-toggle-group>
  <el-toggle-group ariaLabel="List" [(value)]="list">
    <el-toggle variant="outline" value="bullets" icon="list" ariaLabel="Bulleted list" />
    <el-toggle variant="outline" value="numbers" icon="list-ordered" ariaLabel="Numbered list" />
  </el-toggle-group>
  <el-button-group ariaLabel="History">
    <el-button variant="outline" iconStart="undo" ariaLabel="Undo" />
    <el-button variant="outline" iconStart="redo" ariaLabel="Redo" />
  </el-button-group>
</el-button-group>`;

  protected readonly verticalCode = `<el-button-group toolbar orientation="vertical" ariaLabel="Zoom">
  <el-button variant="outline" iconStart="plus">Zoom in</el-button>
  <el-button variant="outline" iconStart="minus">Zoom out</el-button>
  <el-button variant="outline" iconStart="maximize">Fit to screen</el-button>
</el-button-group>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Name of the group, such as "Save" or "Formatting". Screen readers read it when focus enters the group.',
    },
    {
      name: 'toolbar',
      type: 'boolean',
      default: 'false',
      description:
        'Makes the group a toolbar: one tab stop, and the arrow keys, Home and End move between its buttons, also into groups inside it.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description:
        'Vertical stacks the buttons at one width, and a toolbar then uses Up and Down.',
    },
    {
      name: 'attached',
      type: 'boolean',
      default: 'true',
      description:
        'Joins the buttons into one shape. Turn it off for a toolbar that holds groups, so they sit apart.',
    },
  ];

  protected save(how: string): void {
    this.saved.set(how);
  }
}
