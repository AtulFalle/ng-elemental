import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { press, settle } from '../../test/keyboard';
import { ElScrollArea } from './scroll-area';

@Component({
  imports: [ElScrollArea],
  template: `
    <el-scroll-area ariaLabel="Example" style="height: 10rem; width: 20rem;">
      <div style="height: 40rem">Scrollable content</div>
    </el-scroll-area>
  `,
})
class Host {}

describe('ElScrollArea keyboard', () => {
  let fixture: ComponentFixture<Host>;
  let root: HTMLElement;
  let area: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    await settle(fixture);
    area = root.querySelector('el-scroll-area')!;
    area.focus();
  });

  afterEach(() => {
    fixture.destroy();
    root.remove();
  });

  it('scrolls with PageDown and returns to the top with Home', async () => {
    expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);
    expect(document.activeElement).toBe(area);
    expect(area.scrollTop).toBe(0);
    await press(fixture, '{PageDown}');
    await expect.poll(() => area.scrollTop).toBeGreaterThan(0);
    expect(document.activeElement).toBe(area);
    await press(fixture, '{Home}');
    await expect.poll(() => area.scrollTop).toBe(0);
    expect(document.activeElement).toBe(area);
  });
});
