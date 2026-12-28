import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { settle } from '../../test/keyboard';
import { ElToolCall, ElToolCallInput, ElToolCallOutput, type ElToolCallState } from './tool-call';

@Component({
  imports: [ElToolCall, ElToolCallInput, ElToolCallOutput],
  template: `
    <button class="before">Before</button>
    <el-tool-call name="run_sql" [state]="state()" reason (approve)="approved.set($event)" (deny)="denied.set($event)">
      <pre elToolCallInput>SELECT 1</pre>
      <pre elToolCallOutput>1 row</pre>
    </el-tool-call>
  `,
})
class Host {
  readonly state = signal<ElToolCallState>('awaiting-approval');
  readonly approved = signal<string | null>(null);
  readonly denied = signal<string | null>(null);
}

describe('ElToolCall', () => {
  let fixture: ComponentFixture<Host>;
  let root: HTMLElement;
  const header = () => root.querySelector('.el-tool-call__header') as HTMLButtonElement;
  const live = () => root.querySelector('.el-tool-call__live') as HTMLElement;
  const button = (name: string) =>
    root.querySelector(`button[aria-label="${name}"]`) as HTMLButtonElement | null;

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

  it('names Approve and Deny after the tool, and moves focus to the header after approve', async () => {
    expect(button('Approve run_sql')).not.toBeNull();
    expect(button('Deny run_sql')).not.toBeNull();
    expect(live().textContent).toBe('');
    const field = root.querySelector('textarea') as HTMLTextAreaElement;
    field.value = 'Read-only query';
    field.dispatchEvent(new Event('input'));
    button('Approve run_sql')!.click();
    await settle(fixture);
    expect(fixture.componentInstance.approved()).toBe('Read-only query');
    expect(button('Approve run_sql')).toBeNull();
    expect(document.activeElement).toBe(header());
  });

  it('moves focus to the header after deny too', async () => {
    button('Deny run_sql')!.click();
    await settle(fixture);
    expect(fixture.componentInstance.denied()).toBe('');
    expect(document.activeElement).toBe(header());
  });

  it('announces a state change once and folds when done', async () => {
    expect(header().getAttribute('aria-expanded')).toBe('true');
    fixture.componentInstance.state.set('running');
    await settle(fixture);
    expect(live().textContent).toBe('run_sql: Running');
    fixture.detectChanges();
    await settle(fixture);
    expect(live().textContent).toBe('run_sql: Running');
    fixture.componentInstance.state.set('done');
    await settle(fixture);
    expect(live().textContent).toBe('run_sql: Done');
    expect(header().getAttribute('aria-expanded')).toBe('false');
    header().click();
    await settle(fixture);
    expect(header().getAttribute('aria-expanded')).toBe('true');
  });
});
