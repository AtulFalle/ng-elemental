import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElInput } from '@ng-elemental/ui/input/input';
import { EL_MOTION_OPTIONS, ElMotion } from '@ng-elemental/ui/motion/motion';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSlider } from '@ng-elemental/ui/slider/slider';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { CodeBlock } from './code-block';

export type MotionControlValue = string | number | boolean;

/** One control in the preview's prop panel. */
export interface MotionControl {
  /** Key in `values`. */
  readonly name: string;
  readonly label: string;
  readonly type: 'number' | 'select' | 'boolean' | 'text';
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  /** Shown after a number, e.g. "ms". */
  readonly unit?: string;
  /** Options for `select`. Up to four short ones render as a segmented button, others as a select. */
  readonly options?: readonly string[];
}

/** Marks the template the preview renders; it is re-created on every replay. */
@Directive({ selector: 'ng-template[appMotionPreviewContent]' })
export class DocsMotionPreviewContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

let nextPreviewId = 0;

/**
 * Frame for motion examples: Replay, a Reduced motion switch scoped to the
 * preview, a prop panel generated from `controls`, and the code for the
 * current values underneath. Its own `ElMotion` keeps the switch from
 * changing the rest of the page.
 */
@Component({
  selector: 'app-docs-motion-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    CodeBlock,
    ElButton,
    ElIcon,
    ElInput,
    ElSelect,
    ElSelectItem,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSlider,
    ElSlideToggle,
  ],
  providers: [
    { provide: EL_MOTION_OPTIONS, useValue: { mirrorToDocument: false } },
    ElMotion,
  ],
  templateUrl: './docs-motion-preview.html',
  styleUrl: './docs-motion-preview.scss',
})
export class DocsMotionPreview {
  /** Name of the effect; used for the preview region's accessible name. */
  readonly label = input.required<string>();
  readonly controls = input<readonly MotionControl[]>([]);
  /** Current control values, via `[(values)]`. */
  readonly values = model<Readonly<Record<string, MotionControlValue>>>({});
  /** Code for the current values. The page builds it from `values`. */
  readonly code = input('');
  readonly language = input('html');
  /** Emitted after Replay re-created the preview. */
  readonly replayed = output<void>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly content = contentChild.required(DocsMotionPreviewContent);
  protected readonly id = `docs-motion-preview-${nextPreviewId++}`;

  /** Changing it destroys and re-creates the preview content. */
  protected readonly run = signal(0);
  protected readonly runs = computed(() => [this.run()]);
  protected readonly reduced = signal(false);

  constructor() {
    effect(() => {
      const reduced = this.reduced();
      untracked(() => {
        this.motion.setReducedMotion(reduced ? 'always' : 'system');
        // CSS-only effects read the scale; follow the system setting otherwise.
        const style = this.host.nativeElement.style;
        if (reduced) {
          style.setProperty('--el-motion-scale', '0');
        } else {
          style.removeProperty('--el-motion-scale');
        }
      });
    });
    // Restart the effect whenever a control or the switch changes.
    effect(() => {
      this.values();
      this.reduced();
      untracked(() => this.run.update((n) => n + 1));
    });
  }

  protected replay(): void {
    this.run.update((n) => n + 1);
    this.replayed.emit();
  }

  protected value(name: string): MotionControlValue | undefined {
    return this.values()[name];
  }

  protected setValue(name: string, value: MotionControlValue): void {
    if (this.values()[name] === value) {
      return;
    }
    this.values.update((values) => ({ ...values, [name]: value }));
  }

  protected asNumber(name: string): number {
    return Number(this.value(name) ?? 0);
  }

  protected asString(name: string): string {
    return String(this.value(name) ?? '');
  }

  protected asBoolean(name: string): boolean {
    return this.value(name) === true;
  }

  protected setSelect(name: string, value: unknown): void {
    if (typeof value === 'string') {
      this.setValue(name, value);
    }
  }

  /** Short option lists fit a segmented button; longer ones become a select. */
  protected useSegments(control: MotionControl): boolean {
    const options = control.options ?? [];
    return options.length <= 4 && options.join('').length <= 22;
  }

  protected controlId(control: MotionControl): string {
    return `${this.id}-${control.name}`;
  }
}
