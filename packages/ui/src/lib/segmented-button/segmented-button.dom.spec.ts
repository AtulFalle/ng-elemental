import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { settle } from '../../test/keyboard';
import { ElSegmentedButton, ElSegmentedButtonItem } from './segmented-button';

interface Control {
  readonly name: string;
  readonly options: readonly string[];
}

/** Items from an `@for`, nested like the docs motion preview's controls. */
@Component({
  imports: [ElSegmentedButton, ElSegmentedButtonItem, NgTemplateOutlet],
  template: `
    <ng-template #content><p class="content">Preview</p></ng-template>
    @for (key of runs(); track key) {
      <ng-container [ngTemplateOutlet]="content" />
    }
    @for (control of controls(); track control.name) {
      @switch (control.name) {
        @case ('easing') {
          @if (control.options.length) {
            <el-segmented-button
              size="sm"
              [value]="values()[control.name]"
              (valueChange)="set(control.name, $event)"
              ariaLabel="Easing"
            >
              @for (option of control.options; track option) {
                <el-segmented-button-item [value]="option">{{
                  option
                }}</el-segmented-button-item>
              }
            </el-segmented-button>
          }
        }
      }
    }
  `,
})
class MotionControls {
  readonly runs = signal([0]);
  readonly controls = signal<readonly Control[]>([
    { name: 'easing', options: ['standard', 'emphasized', 'linear'] },
  ]);
  readonly values = signal<Record<string, string>>({ easing: 'emphasized' });

  set(name: string, value: string): void {
    this.values.update((values) => ({ ...values, [name]: value }));
  }
}

describe('ElSegmentedButton with items from @for', () => {
  let fixture: ComponentFixture<MotionControls>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(MotionControls);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
  });

  afterEach(() => fixture.destroy());

  const items = (): HTMLElement[] =>
    Array.from(
      fixture.nativeElement.querySelectorAll('.el-segmented-button-item'),
    );

  it('renders every item with its label and marks the selected one', () => {
    expect(items().map((item) => item.textContent?.trim())).toEqual([
      'standard',
      'emphasized',
      'linear',
    ]);
    expect(items().map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(items().map((item) => item.getAttribute('tabindex'))).toEqual([
      '-1',
      '0',
      '-1',
    ]);
  });

  it('keeps working when items are added and the selection moves', async () => {
    fixture.componentInstance.controls.set([
      { name: 'easing', options: ['standard', 'emphasized', 'linear', 'spring'] },
    ]);
    await settle(fixture);
    items()[3].click();
    await settle(fixture);
    expect(fixture.componentInstance.values().easing).toBe('spring');
    expect(items()[3].getAttribute('aria-checked')).toBe('true');
  });
});
