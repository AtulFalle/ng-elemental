import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ElAnimatedList,
  ElAnimatedListItem,
} from '@ng-elemental/ui/animated-list/animated-list';
import { ElBorderBeam } from '@ng-elemental/ui/border-beam/border-beam';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElMotion } from '@ng-elemental/ui/motion/motion';
import { ElTextType } from '@ng-elemental/ui/text-type/text-type';

const COMMAND = 'npx @ng-elemental/cli add button card';

/** Types the add command, then lists the files it writes. */
@Component({
  selector: 'app-landing-terminal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElAnimatedList,
    ElAnimatedListItem,
    ElBorderBeam,
    ElButton,
    ElTextType,
  ],
  template: `
    <div
      class="terminal"
      elBorderBeam
      [beamDuration]="8"
      [beamColors]="['info', 'success']"
    >
      <div class="terminal__line">
        <span class="terminal__prompt" aria-hidden="true">$</span>
        <!-- The hidden copy holds the full command's height, so the list below doesn't move when the typed text wraps. -->
        <span class="terminal__command">
          <span class="terminal__reserve" aria-hidden="true">{{ command[0] }}</span>
          <el-text-type
            class="terminal__typed"
            [strings]="command"
            [speed]="38"
            [startDelay]="500"
            trigger="mount"
            cursor="block"
            (finished)="typed.set(true)"
          />
        </span>
        <el-button
          variant="icon"
          size="sm"
          class="terminal__copy"
          [iconStart]="copied() ? 'check' : 'copy'"
          [ariaLabel]="copied() ? 'Copied' : 'Copy the command'"
          (click)="copy()"
        />
      </div>
      <el-animated-list
        class="terminal__files"
        ariaLabel="Files it adds"
        preset="fade"
        [items]="files()"
        [stagger]="70"
      >
        <ng-template elAnimatedListItem let-file>
          <span class="terminal__file"
            ><span class="terminal__plus" aria-hidden="true">+</span>
            {{ file }}</span
          >
        </ng-template>
      </el-animated-list>
    </div>
  `,
  styleUrl: './landing-terminal.scss',
})
export class LandingTerminal {
  private readonly motion = inject(ElMotion);

  protected readonly command = [COMMAND];
  protected readonly typed = signal(false);
  protected readonly copied = signal(false);
  protected readonly files = computed(() =>
    this.typed() || this.motion.reduced()
      ? [
          'src/app/ui/button/button.ts',
          'src/app/ui/button/button.html',
          'src/app/ui/button/button.scss',
          'src/app/ui/card/card.ts',
          'src/app/ui/card/card.html',
          'src/app/ui/card/card.scss',
          'src/app/ui/icon/ (needed by button)',
          'src/app/ui/motion/ (needed by button)',
          'src/app/ui/loader/ (needed by button)',
        ]
      : [],
  );

  protected copy(): void {
    void navigator.clipboard?.writeText(COMMAND).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
