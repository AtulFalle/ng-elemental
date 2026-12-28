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

  protected readonly updateCode = `npx @ng-elemental/cli update`;

  protected readonly updateListOutput = `Components in src/app/ui:

  card    1.3.0 → 1.4.0     update, you changed card.scss
  chip    1.3.0 → 1.4.0     update ready
  icon    1.4.0             up to date
  theme   1.4.0             up to date

2 can be updated. See the changes and apply them with:

  npx @ng-elemental/cli update card
  npx @ng-elemental/cli update --all`;

  protected readonly updateCardOutput = `card: 1.3.0 → 1.4.0
  differs card.scss (you changed it)
    --- src/app/ui/card/card.scss (yours)
    +++ src/app/ui/card/card.scss (1.4.0)
    @@ -6,7 +6,6 @@
     }

     .el-card {
    -  border-radius: 4px; // our brand uses square corners
       display: flex;
       flex-direction: column;
       box-sizing: border-box;
    …
src/app/ui/card: 1 kept as you had it.
Kept your card.scss. To take the new version instead:

  npx @ng-elemental/cli update card --force`;

  protected readonly verifyCode = `npx @ng-elemental/cli verify`;

  protected readonly verifyOutput = `Checked 10 components in src/app/ui against 1.4.0.

2 problems:

  - src/app/ui/chip is missing chip.html.
    Fix: npx @ng-elemental/cli add chip --force
  - datepicker needs @angular/forms, which is not in package.json.
    Fix: npm install @angular/forms

1 note:

  - You changed card.scss in src/app/ui/card. Updates keep your version unless
    you pass --force.
    Run: npx @ng-elemental/cli update card --dry-run

Run the Fix commands, then \`npx @ng-elemental/cli verify\` again. Exit code 1.`;

  protected readonly verifyJson = `{
  "ok": false,
  "componentsDir": "src/app/ui",
  "components": ["card", "chip", "datepicker", "font-inter", "icon", "theme"],
  "version": "1.4.0",
  "problems": [
    {
      "kind": "missing-file",
      "severity": "error",
      "component": "chip",
      "items": ["chip.html"],
      "message": "src/app/ui/chip is missing chip.html.",
      "fix": "npx @ng-elemental/cli add chip --force"
    }
  ]
}`;

  protected readonly addIconCode = `npx @ng-elemental/cli add icon/calendar-check`;

  protected readonly addIconOutput = `Added calendar-check to src/app/ui/icon/icons.ts

Import it in a component (the path is relative to src/app):

  import { elIconCalendarCheck } from './ui/icon/icons';

Pass it to el-icon:

  <el-icon [icon]="elIconCalendarCheck" />`;

  protected readonly listCode = `npx @ng-elemental/cli list --kind directive`;

  protected readonly listOutput = `infinite-scroll  Infinite Scroll  directive  Attribute directive that emits loadMore when the user scrolls near the end.
tooltip          Tooltip          directive  Hover and focus tooltip with an arrow toward the trigger.
hover-card       Hover Card       directive  Preview card that opens after the pointer rests on a link or keyboard focus reaches it, and stays open while the pointer is over the card.
border-beam      Border Beam      directive  Light that travels around a container's rounded border, for a recommended plan, an upload in progress or a focused prompt box. Variants: a short beam with a tail, a turning conic gradient ring, or a pulsing ring. CSS only (a registered --el-beam-angle turns a conic-gradient masked to the border), pauses off-screen, aria-hidden, and a still gradient border under reduced motion.`;

  protected readonly configCode = `{
  "componentsDir": "src/app/ui"
}`;
}
