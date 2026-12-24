import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  inject,
  Injectable,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ElButton } from '../button/button';
import { ElMotion } from '../motion/motion';
import {
  popoverPanelPosition,
  type ElPopoverPlacement,
} from '../popover/popover-position';

export type ElTourPlacement = ElPopoverPlacement;

/** Elements marked with `elTourTarget`, by name. Shared by every tour on the page. */
@Injectable({ providedIn: 'root' })
export class ElTourTargets {
  private readonly targets = new Map<string, HTMLElement>();

  register(name: string, el: HTMLElement): void {
    this.targets.set(name, el);
  }

  unregister(name: string, el: HTMLElement): void {
    if (this.targets.get(name) === el) {
      this.targets.delete(name);
    }
  }

  /** The element, if it is on the page and has a size (not hidden with `display: none`). */
  find(name: string): HTMLElement | null {
    const el = this.targets.get(name);
    if (!el || !el.isConnected) {
      return null;
    }
    const box = el.getBoundingClientRect();
    return box.width > 0 || box.height > 0 ? el : null;
  }
}

/** Marks the element a tour step points at: `<button elTourTarget="export">`. */
@Directive({
  selector: '[elTourTarget]',
})
export class ElTourTarget {
  readonly elTourTarget = input.required<string>();

  constructor() {
    const targets = inject(ElTourTargets);
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let name: string | null = null;
    afterRenderEffect(() => {
      const next = this.elTourTarget();
      if (next !== name) {
        if (name) {
          targets.unregister(name, el);
        }
        targets.register(next, el);
        name = next;
      }
    });
    inject(DestroyRef).onDestroy(() => {
      if (name) {
        targets.unregister(name, el);
      }
    });
  }
}

/** One step of a tour. The content is rendered only while the step is shown. */
@Component({
  selector: 'el-tour-step',
  template: '<ng-template #content><ng-content /></ng-template>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElTourStep {
  /** Name given to `elTourTarget` on the element this step points at. */
  readonly target = input.required<string>();
  readonly title = input.required<string>();
  /** Side of the target the card sits on. It flips when there is no room. */
  readonly placement = input<ElTourPlacement>('bottom');

  readonly content = viewChild.required<TemplateRef<unknown>>('content');
}

const CARD_GAP = 12;
const HIGHLIGHT_PAD = 6;

interface ElTourBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

@Component({
  selector: 'el-tour',
  imports: [ElButton, NgTemplateOutlet],
  templateUrl: './tour.html',
  styleUrl: './tour.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-tour-host',
  },
})
export class ElTour {
  private static nextId = 0;

  /** Names the card for screen readers along with the step title, such as "Invoice editor tour". */
  readonly ariaLabel = input('Tour');
  readonly open = model(false);
  /** Index of the step being shown. Two-way with `[(step)]`. */
  readonly step = model(0);
  /** Text of the button on the last step. */
  readonly doneLabel = input('Done');
  readonly nextLabel = input('Next');
  readonly backLabel = input('Back');
  readonly skipLabel = input('Skip tour');
  /** Dims the page around the target. */
  readonly backdrop = input(true, { transform: booleanAttribute });

  /** The last step was finished with the done button. */
  readonly finished = output<void>();
  /** The tour was closed early with the skip button or Escape. Carries the step it was on. */
  readonly skipped = output<number>();

  private readonly steps = contentChildren(ElTourStep);
  private readonly targets = inject(ElTourTargets);
  private readonly motion = inject(ElMotion);
  private readonly document = inject(DOCUMENT);
  private readonly cardRef = viewChild<ElementRef<HTMLElement>>('cardEl');
  private readonly uid = ElTour.nextId++;

  protected readonly titleId = `el-tour-${this.uid}-title`;
  protected readonly bodyId = `el-tour-${this.uid}-body`;

  /** The step that is shown: its index among all steps, after skipping missing targets. */
  protected readonly current = computed(() => {
    const steps = this.steps();
    const index = this.step();
    return this.open() && index >= 0 && index < steps.length
      ? steps[index]
      : null;
  });

  /** Steps whose target is on the page, counted for "2 of 4". */
  private readonly shownSteps = signal<readonly number[]>([]);

  protected readonly position = computed(() => {
    const shown = this.shownSteps();
    return { index: shown.indexOf(this.step()) + 1, total: shown.length };
  });

  protected readonly isFirst = computed(() => this.position().index <= 1);
  protected readonly isLast = computed(() => {
    const { index, total } = this.position();
    return index >= total;
  });

  protected readonly highlight = signal<ElTourBox | null>(null);
  protected readonly highlightTransform = computed(() => {
    const box = this.highlight();
    return box ? `translate(${box.left}px, ${box.top}px)` : null;
  });
  protected readonly card = signal<{
    left: number;
    top: number;
    placement: string;
  } | null>(null);
  protected readonly reduced = computed(() => this.motion.reduced());

  private returnFocus: HTMLElement | null = null;
  private targetEl: HTMLElement | null = null;
  private readonly onReposition = () => this.measure();
  private listening = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.unlisten());

    // Opening, and each change of step: find the target, skipping missing ones, then show it.
    afterRenderEffect(() => {
      const open = this.open();
      const index = this.step();
      this.steps();
      untracked(() => (open ? this.show(index) : this.hide()));
    });
  }

  /** Opens the tour at the first step whose target is on the page. */
  start(): void {
    this.step.set(0);
    this.open.set(true);
  }

  next(): void {
    if (this.isLast()) {
      this.close();
      this.finished.emit();
      return;
    }
    this.go(1);
  }

  back(): void {
    if (!this.isFirst()) {
      this.go(-1);
    }
  }

  skip(): void {
    const at = this.step();
    this.close();
    this.skipped.emit(at);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.skip();
    }
  }

  private go(direction: 1 | -1): void {
    const next = this.findStep(this.step() + direction, direction);
    if (next !== null) {
      this.step.set(next);
    }
  }

  /** The nearest step from `from` in `direction` whose target is on the page. */
  private findStep(from: number, direction: 1 | -1): number | null {
    const steps = this.steps();
    for (let i = from; i >= 0 && i < steps.length; i += direction) {
      if (this.targets.find(steps[i].target())) {
        return i;
      }
    }
    return null;
  }

  private show(index: number): void {
    const steps = this.steps();
    this.shownSteps.set(
      steps
        .map((step, i) => (this.targets.find(step.target()) ? i : -1))
        .filter((i) => i >= 0),
    );
    const found =
      this.findStep(Math.max(index, 0), 1) ?? this.findStep(index, -1);
    if (found === null) {
      // No step has a target on the page: there is nothing to show.
      this.close();
      return;
    }
    if (found !== index) {
      this.step.set(found);
      return;
    }
    if (!this.returnFocus) {
      const active = this.document.activeElement;
      this.returnFocus = active instanceof HTMLElement ? active : null;
    }
    this.targetEl = this.targets.find(steps[found].target());
    this.targetEl?.scrollIntoView({
      block: 'center',
      inline: 'nearest',
      behavior: this.reduced() ? 'auto' : 'smooth',
    });
    this.listen();
    this.measure();
    this.cardRef()?.nativeElement.focus({ preventScroll: true });
  }

  private hide(): void {
    this.unlisten();
    this.targetEl = null;
    this.highlight.set(null);
    this.card.set(null);
    const back = this.returnFocus;
    this.returnFocus = null;
    if (back?.isConnected) {
      back.focus({ preventScroll: true });
    }
  }

  private close(): void {
    this.open.set(false);
  }

  /** Places the highlight on the target and the card next to it, in viewport pixels. */
  private measure(): void {
    const el = this.targetEl;
    const cardEl = this.cardRef()?.nativeElement;
    const view = this.document.defaultView;
    if (!el || !cardEl || !view) {
      return;
    }
    const box = el.getBoundingClientRect();
    const pad = HIGHLIGHT_PAD;
    const highlight = {
      left: box.left - pad,
      top: box.top - pad,
      width: box.width + pad * 2,
      height: box.height + pad * 2,
    };
    this.highlight.set(highlight);
    const rtl = getComputedStyle(cardEl).direction === 'rtl';
    let placement = this.current()?.placement() ?? 'bottom';
    // On a narrow screen a card beside the target would cover it: put it below instead.
    if (placement === 'start' || placement === 'end') {
      const room = cardEl.offsetWidth + CARD_GAP + 8;
      const fits =
        highlight.left >= room ||
        view.innerWidth - (highlight.left + highlight.width) >= room;
      if (!fits) {
        placement = 'bottom';
      }
    }
    const coords = popoverPanelPosition({
      trigger: {
        left: highlight.left - CARD_GAP + 8,
        top: highlight.top - CARD_GAP + 8,
        right: highlight.left + highlight.width + CARD_GAP - 8,
        bottom: highlight.top + highlight.height + CARD_GAP - 8,
        width: highlight.width + (CARD_GAP - 8) * 2,
        height: highlight.height + (CARD_GAP - 8) * 2,
      },
      panelWidth: cardEl.offsetWidth,
      panelHeight: cardEl.offsetHeight,
      placement,
      rtl,
      viewWidth: view.innerWidth,
      viewHeight: view.innerHeight,
    });
    this.card.set({
      left: coords.left,
      top: coords.top,
      placement: coords.placement,
    });
  }

  private listen(): void {
    const view = this.document.defaultView;
    if (this.listening || !view) {
      return;
    }
    this.listening = true;
    view.addEventListener('scroll', this.onReposition, true);
    view.addEventListener('resize', this.onReposition);
  }

  private unlisten(): void {
    const view = this.document.defaultView;
    if (!this.listening || !view) {
      return;
    }
    this.listening = false;
    view.removeEventListener('scroll', this.onReposition, true);
    view.removeEventListener('resize', this.onReposition);
  }
}
