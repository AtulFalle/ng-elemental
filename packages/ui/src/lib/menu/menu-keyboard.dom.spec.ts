import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ElButton } from '../button/button';
import { focusedText, parkPointer, press, settle } from '../../test/keyboard';
import { ElMenu } from './menu';
import { ElMenuItem } from './menu-item';
import { ElMenuPanel } from './menu-panel';
import { ElMenuTrigger } from './menu-trigger';

@Component({
  imports: [ElButton, ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger],
  template: `
    <el-menu ariaLabel="Invoice actions">
      <el-button elMenuTrigger variant="secondary">Actions</el-button>
      <el-menu-panel>
        <el-menu-item (selected)="picked.set('duplicate')"
          >Duplicate</el-menu-item
        >
        <el-menu-item (selected)="picked.set('download')"
          >Download PDF</el-menu-item
        >
        <el-menu-item [disabled]="true">Send reminder</el-menu-item>
        <el-menu-item (selected)="picked.set('delete')">Delete</el-menu-item>
      </el-menu-panel>
    </el-menu>
  `,
})
class InvoiceActions {
  readonly picked = signal('');
}

describe('ElMenu keyboard', () => {
  let fixture: ComponentFixture<InvoiceActions>;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    await parkPointer();
    fixture = TestBed.createComponent(InvoiceActions);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    trigger = fixture.nativeElement.querySelector('button');
    trigger.focus();
  });

  afterEach(() => fixture.destroy());

  it('opens with ArrowDown and focuses the first item', async () => {
    await press(fixture, '{ArrowDown}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focusedText()).toBe('Duplicate');
  });

  it('opens with ArrowUp and focuses the last item', async () => {
    await press(fixture, '{ArrowUp}');
    expect(focusedText()).toBe('Delete');
  });

  it('moves with the arrows, skips a disabled item and wraps', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Download PDF');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Delete');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Duplicate');
    await press(fixture, '{End}');
    expect(focusedText()).toBe('Delete');
    await press(fixture, '{Home}');
    expect(focusedText()).toBe('Duplicate');
  });

  it('moves to the next item that starts with the typed letters', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, 'de');
    expect(focusedText()).toBe('Delete');
  });

  it('runs the item with Enter, closes and returns focus to the trigger', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Enter}');
    expect(fixture.componentInstance.picked()).toBe('download');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('closes with Escape and returns focus to the trigger without running anything', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Escape}');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(fixture.componentInstance.picked()).toBe('');
  });
});
