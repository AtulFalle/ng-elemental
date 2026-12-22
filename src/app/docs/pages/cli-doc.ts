import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../ui/code-block';
import { DocsSnippet } from '../ui/docs-snippet';
import { ScrollFocus } from '../ui/scroll-focus';

@Component({
  selector: 'app-cli-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, DocsSnippet, ScrollFocus, RouterLink],
  templateUrl: './cli-doc.html',
  styleUrls: ['./page.scss', './guide.scss'],
})
export class CliDocPage {
  protected readonly initCode = `npx @ng-elemental/cli init`;

  protected readonly addManyCode = `npx @ng-elemental/cli add checkbox select`;

  // Output below is from @ng-elemental/cli 1.2.0.
  protected readonly addManyOutput = `Added icon to src/app/ui/icon (needed by checkbox, select)

Added checkbox to src/app/ui/checkbox
  import { ElCheckbox } from './ui/checkbox/checkbox';
  <el-checkbox [(checked)]="accepted" inputId="terms">
    Accept terms and conditions
  </el-checkbox>

Added select to src/app/ui/select
  import { ElSelect, ElSelectItem, ElSelectGroup } from './ui/select/select';
  <el-select [(value)]="city" placeholder="Choose a city" ariaLabel="City">
    <el-select-item value="pune" label="Pune">Pune</el-select-item>
    <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
  </el-select>`;

  protected readonly existsOutput = `src/app/ui/select already exists. Use --force to overwrite. Nothing was added.`;

  protected readonly forceCode = `npx @ng-elemental/cli add select --force`;

  protected readonly addIconCode = `npx @ng-elemental/cli add icon/calendar-check`;

  protected readonly addIconOutput = `Added calendar-check to src/app/ui/icon/icons.ts

Import it in a component (the path is relative to src/app):

  import { elIconCalendarCheck } from './ui/icon/icons';

Pass it to el-icon:

  <el-icon [icon]="elIconCalendarCheck" />`;

  protected readonly listCode = `npx @ng-elemental/cli list --kind directive`;

  protected readonly listOutput = `infinite-scroll  Infinite Scroll  directive  Attribute directive that emits loadMore when the user scrolls near the end.
tooltip          Tooltip          directive  Hover and focus tooltip with an arrow toward the trigger.
hover-card       Hover Card       directive  Preview card that opens after the pointer rests on a link or keyboard focus reaches it, and stays open while the pointer is over the card.`;

  protected readonly configCode = `{
  "componentsDir": "src/app/ui"
}`;
}
