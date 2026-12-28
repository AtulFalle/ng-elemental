import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { press, settle } from '../../test/keyboard';
import { ElTrace } from './trace';
import { ElTraceStep, ElTraceStepDetail } from './trace-step';
import type { ElTraceStatus } from './trace.token';

@Component({
  imports: [ElTrace, ElTraceStep, ElTraceStepDetail],
  template: `
    <el-trace ariaLabel="Agent steps">
      <el-trace-step label="Read the ticket" [duration]="420" />
      <el-trace-step label="Search orders" [status]="search()" [duration]="1400">
        <ng-template elTraceStepDetail>
          <p class="detail">2 charges found</p>
          <el-trace>
            <el-trace-step label="Query billing" [status]="query()" />
          </el-trace>
        </ng-template>
      </el-trace-step>
      <el-trace-step label="Refund" status="pending" />
    </el-trace>
  `,
})
class Host {
  readonly search = signal<ElTraceStatus>('running');
  readonly query = signal<ElTraceStatus>('running');
}

@Component({
  imports: [ElTrace, ElTraceStep, ElTraceStepDetail],
  template: `
    <el-trace summary="Ran 1,000 steps in 2 min" [(collapsed)]="collapsed">
      @for (n of steps; track n) {
        <el-trace-step [label]="'Step ' + n">
          <ng-template elTraceStepDetail><p class="detail">Detail {{ n }}</p></ng-template>
        </el-trace-step>
      }
    </el-trace>
  `,
})
class Many {
  readonly steps = Array.from({ length: 1000 }, (_, i) => i + 1);
  collapsed = true;
}

const live = (root: HTMLElement) =>
  root.querySelectorAll('.el-trace__live');

describe('ElTrace', () => {
  let fixture: ComponentFixture<Host>;
  let root: HTMLElement;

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

  it('is a list of steps with status in their names', () => {
    const list = root.querySelector('[role="list"]') as HTMLElement;
    expect(list.getAttribute('aria-label')).toBe('Agent steps');
    expect(list.querySelectorAll(':scope > [role="listitem"]').length).toBe(3);
    const toggle = root.querySelector('.el-trace-step__toggle') as HTMLElement;
    expect(toggle.textContent?.replace(/\s+/g, ' ').trim()).toMatch(
      /^Search orders ?, Running$/,
    );
  });

  it('toggles a step with Enter and Space and keeps focus on it', async () => {
    const toggle = root.querySelector('.el-trace-step__toggle') as HTMLButtonElement;
    toggle.focus();
    expect(root.querySelector('.detail')).toBeNull();
    await press(fixture, '{Enter}');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.detail')?.textContent).toBe('2 charges found');
    expect(document.activeElement).toBe(toggle);
    await press(fixture, ' ');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.detail')).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('announces a status change once, in one live region, nested steps included', async () => {
    const region = () => live(root)[0] as HTMLElement;
    expect(region().textContent).toBe('');
    fixture.componentInstance.search.set('done');
    await settle(fixture);
    expect(region().textContent).toBe('Search orders: Done');
    // A re-render without a change says nothing new.
    fixture.detectChanges();
    await settle(fixture);
    expect(region().textContent).toBe('Search orders: Done');

    (root.querySelector('.el-trace-step__toggle') as HTMLElement).click();
    await settle(fixture);
    expect(live(root).length).toBe(1);
    fixture.componentInstance.query.set('error');
    await settle(fixture);
    expect(region().textContent).toBe('Query billing: Failed');
  });
});

describe('ElTrace with 1,000 steps', () => {
  it('renders no steps while folded and no details until a step opens', async () => {
    const fixture = TestBed.createComponent(Many);
    document.body.appendChild(fixture.nativeElement);
    const root = fixture.nativeElement as HTMLElement;
    await settle(fixture);
    expect(root.querySelectorAll('el-trace-step').length).toBe(0);
    const summary = root.querySelector('.el-trace__summary') as HTMLButtonElement;
    expect(summary.getAttribute('aria-expanded')).toBe('false');

    const start = performance.now();
    summary.click();
    await settle(fixture);
    const elapsed = performance.now() - start;
    expect(root.querySelectorAll('el-trace-step').length).toBe(1000);
    expect(root.querySelectorAll('.detail').length).toBe(0);
    expect(elapsed).toBeLessThan(1500);
    expect(fixture.componentInstance.collapsed).toBe(false);
    fixture.destroy();
    root.remove();
  });
});
