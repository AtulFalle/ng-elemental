import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { CodeBlock } from './code-block';

type BlockWidth = 'phone' | 'tablet' | 'desktop';

const WIDTHS: Record<BlockWidth, { label: string; max: string; note: string }> = {
  phone: { label: 'Phone', max: '23.4375rem', note: '375 px' },
  tablet: { label: 'Tablet', max: '48rem', note: '768 px' },
  desktop: { label: 'Desktop', max: '100%', note: 'Full width' },
};

/**
 * A block across the page's full width, with Phone, Tablet and Desktop widths and its code.
 * Blocks lay out by their own width (container queries), so a narrower frame shows the
 * phone layout without an iframe.
 */
@Component({
  selector: 'app-docs-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElSegmentedButton, ElSegmentedButtonItem, ElTabs, ElTab, ElTabContent, CodeBlock],
  template: `
    <div class="docs-block-preview">
      <el-tabs
        class="docs-block-preview__tabs"
        [value]="mode()"
        (valueChange)="mode.set($event)"
        ariaLabel="Block"
      >
        <el-tab value="preview" label="Preview">
          <ng-template elTabContent>
            <div class="docs-block-preview__toolbar">
              <el-segmented-button
                size="sm"
                [value]="width()"
                (valueChange)="setWidth($event)"
                ariaLabel="Preview width"
              >
                @for (key of widthKeys; track key) {
                  <el-segmented-button-item [value]="key">{{ widths[key].label }}</el-segmented-button-item>
                }
              </el-segmented-button>
              <span class="docs-block-preview__note">{{ widths[width()].note }}</span>
            </div>
            <div class="docs-block-preview__stage">
              <div class="docs-block-preview__frame" [style.max-width]="max()">
                <ng-content />
              </div>
            </div>
          </ng-template>
        </el-tab>
        <el-tab value="code" label="Code">
          <ng-template elTabContent>
            <app-code-block class="docs-block-preview__code" [code]="code()" language="html" />
          </ng-template>
        </el-tab>
      </el-tabs>
    </div>
  `,
  styleUrl: './docs-block-preview.scss',
})
export class DocsBlockPreview {
  /** The block's template, shown under Code. */
  readonly code = input('');

  protected readonly mode = signal('preview');
  protected readonly width = signal<BlockWidth>('desktop');
  protected readonly widths = WIDTHS;
  protected readonly widthKeys = Object.keys(WIDTHS) as BlockWidth[];
  protected readonly max = computed(() => WIDTHS[this.width()].max);

  protected setWidth(value: string): void {
    if (value in WIDTHS) {
      this.width.set(value as BlockWidth);
    }
  }
}
