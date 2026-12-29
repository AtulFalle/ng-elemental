import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  EL_COLOR_SWATCHES,
  ElColorArea,
  ElColorPicker,
} from '@ng-elemental/ui/color-picker/color-picker';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElTabContent, ElTab, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-color-picker-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    ElButton,
    ElColorPicker,
    ElColorArea,
    ElField,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './color-picker-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  styles: `
    .docs-color-demo {
      display: grid;
      gap: var(--el-space-3);
      width: 100%;
      max-width: 20rem;
      min-height: 30rem;
      align-self: flex-start;
    }

    .docs-color-demo--short {
      min-height: 0;
    }

    .docs-color-demo__preview {
      display: flex;
      align-items: center;
      gap: var(--el-space-2);
    }

    .docs-color-demo__chip {
      display: inline-block;
      inline-size: 1rem;
      block-size: 1rem;
      border-radius: var(--el-radius-xs);
      box-shadow: inset 0 0 0 var(--el-border-width) var(--el-color-outline-variant);
    }
  `,
})
export class ColorPickerDocPage {
  protected readonly installTab = signal('cli');
  protected readonly swatches = EL_COLOR_SWATCHES;

  protected readonly brand = signal<string | null>('#2563eb');
  protected readonly hex = signal<string | null>('#0d9488');
  protected readonly rgb = signal<string | null>('rgb(13 148 136)');
  protected readonly oklch = signal<string | null>('oklch(60% 0.104 184.7)');
  protected readonly overlay = signal<string | null>('rgb(23 23 23 / 0.6)');
  protected readonly accent = signal<string | null>('#db2777');
  protected readonly tag = signal<string | null>('#7c3aed');

  private readonly labelModel = signal<{ color: string | null }>({ color: null });
  protected readonly labelForm = form(this.labelModel, (path) => {
    required(path.color, { message: 'Pick a colour for the label.' });
  });
  protected readonly saved = signal('');

  protected save(event: Event): void {
    event.preventDefault();
    this.labelForm().markAsTouched();
    if (this.labelForm().valid()) {
      this.saved.set(`Saved ${this.labelModel().color}.`);
    } else {
      this.labelForm().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="Brand colour">
  <el-color-picker [swatches]="swatches" [(value)]="brand" />
</el-field>

// swatches = EL_COLOR_SWATCHES;
// brand = signal<string | null>('#2563eb');`;

  protected readonly addCode = `npx @ng-elemental/cli add color-picker`;

  protected readonly manualFilesCode = `ui/color-picker/color.ts
ui/color-picker/color-area.ts
ui/color-picker/color-area.html
ui/color-picker/color-area.scss
ui/color-picker/color-picker.ts
ui/color-picker/color-picker.html
ui/color-picker/color-picker.scss`;

  protected readonly importSnippet = `import { ElColorArea, ElColorPicker } from './ui/color-picker/color-picker';`;

  protected readonly usageSnippet = `<el-color-picker ariaLabel="Accent" [(value)]="accent" />`;

  protected readonly formatsCode = `<el-color-picker ariaLabel="Hex" [(value)]="hex" />
<el-color-picker ariaLabel="RGB" format="rgb" [(value)]="rgb" />
<el-color-picker ariaLabel="OKLCH" format="oklch" [(value)]="oklch" />`;

  protected readonly alphaCode = `<el-field label="Overlay">
  <el-color-picker alpha format="rgb" [(value)]="overlay" />
</el-field>
<!-- overlay = signal<string | null>('rgb(23 23 23 / 0.6)') -->`;

  protected readonly areaCode = `<el-color-area label="Accent" [swatches]="swatches" [(value)]="accent" />`;

  protected readonly swatchOnlyCode = `<el-color-picker swatchOnly ariaLabel="Tag colour" [(value)]="tag" />`;

  protected readonly formCode = `<el-field label="Label colour">
  <el-color-picker [swatches]="swatches" [formField]="labelForm.color" />
</el-field>

// labelModel = signal<{ color: string | null }>({ color: null });
// labelForm = form(this.labelModel, (path) => {
//   required(path.color, { message: 'Pick a colour for the label.' });
// });`;

  protected readonly pickerProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string | null (model)',
      default: 'null',
      description:
        'The colour in format. Reads any of #rgb, #rrggbb, #rrggbbaa, rgb() and oklch(); writes format. Two-way, and what Angular forms bind.',
    },
    {
      name: 'format',
      type: "'hex' | 'rgb' | 'oklch'",
      default: "'hex'",
      description: '#2563eb, rgb(37 99 235) or oklch(54.6% 0.215 262.9). Alpha below 1 is added.',
    },
    { name: 'alpha', type: 'boolean', default: 'false', description: 'Shows the opacity slider.' },
    {
      name: 'swatches',
      type: 'readonly string[]',
      default: '[]',
      description: 'Colours offered as buttons. EL_COLOR_SWATCHES has eight.',
    },
    {
      name: 'eyeDropper',
      type: 'boolean',
      default: 'true',
      description: 'Shows the eyedropper button in browsers with the EyeDropper API.',
    },
    {
      name: 'swatchOnly',
      type: 'boolean',
      default: 'false',
      description: 'The button shows only the colour. Its name still includes the value.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Pick a colour'",
      description: 'Shown while value is null.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Name of the colour. Inside el-field the field label names it.',
    },
    {
      name: 'disabled, readonly, required, error, invalid, touched, dirty, errors',
      type: '',
      default: '',
      description: 'Set by Angular forms, or by you.',
    },
  ];

  protected readonly areaProps: PropDefinition[] = [
    { name: 'value, format, alpha, swatches, eyeDropper, disabled', type: '', default: '', description: 'As on el-color-picker.' },
    {
      name: 'label',
      type: 'string',
      default: "'Colour'",
      description: 'Starts the name of each control: "Accent, hue".',
    },
  ];
}
