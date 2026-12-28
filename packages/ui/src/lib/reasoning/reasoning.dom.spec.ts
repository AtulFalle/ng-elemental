import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { settle } from '../../test/keyboard';
import { ElReasoning, elReasoningDoneLabel } from './reasoning';

@Component({
  imports: [ElReasoning],
  template: `<el-reasoning [streaming]="streaming()" [duration]="12"><p class="text">{{ text() }}</p></el-reasoning>`,
})
class Host {
  readonly streaming = signal(true);
  readonly text = signal('The customer was charged twice');
}

describe('ElReasoning', () => {
  let fixture: ComponentFixture<Host>;
  let root: HTMLElement;
  const trigger = () => root.querySelector('button') as HTMLButtonElement;
  const live = () => root.querySelector('[aria-live]') as HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    root = fixture.nativeElement as HTMLElement;
    await settle(fixture);
  });

  afterEach(() => {
    fixture.destroy();
    root.remove();
  });

  it('is open with "Thinking" while streaming and folds once when it ends', async () => {
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(trigger().textContent).toContain('Thinking');
    expect(live().textContent).toBe('');
    fixture.componentInstance.text.set('The customer was charged twice for INV-2041');
    await settle(fixture);
    expect(live().textContent).toBe('');

    fixture.componentInstance.streaming.set(false);
    await settle(fixture);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().textContent).toContain('Thought for 12 s');
    expect(live().textContent).toBe('Thought for 12 s');

    trigger().click();
    await settle(fixture);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    fixture.detectChanges();
    await settle(fixture);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('stays open when the reader opened it on purpose', async () => {
    trigger().click();
    await settle(fixture);
    trigger().click();
    await settle(fixture);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    fixture.componentInstance.streaming.set(false);
    await settle(fixture);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('labels the duration', () => {
    expect(elReasoningDoneLabel(null)).toBe('Thought');
    expect(elReasoningDoneLabel(0.4)).toBe('Thought for 1 s');
    expect(elReasoningDoneLabel(12.3)).toBe('Thought for 12 s');
    expect(elReasoningDoneLabel(95)).toBe('Thought for 1 min 35 s');
  });
});
