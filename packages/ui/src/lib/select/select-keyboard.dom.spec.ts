import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { focusedText, parkPointer, press, settle } from '../../test/keyboard';
import { ElSelect } from './select';
import { ElSelectItem } from './select-item';

@Component({
  imports: [ElSelect, ElSelectItem],
  template: `
    <el-select
      [(value)]="status"
      ariaLabel="Invoice status"
      placeholder="Choose a status"
    >
      <el-select-item value="draft" label="Draft">Draft</el-select-item>
      <el-select-item value="sent" label="Sent">Sent</el-select-item>
      <el-select-item value="void" label="Void" [disabled]="true"
        >Void</el-select-item
      >
      <el-select-item value="paid" label="Paid">Paid</el-select-item>
    </el-select>
  `,
})
class InvoiceStatus {
  readonly status = signal('');
}

describe('ElSelect keyboard', () => {
  let fixture: ComponentFixture<InvoiceStatus>;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    await parkPointer();
    fixture = TestBed.createComponent(InvoiceStatus);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    trigger = fixture.nativeElement.querySelector('.el-select__trigger');
    trigger.focus();
  });

  afterEach(() => fixture.destroy());

  it('opens with ArrowDown and focuses the first option', async () => {
    await press(fixture, '{ArrowDown}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focusedText()).toBe('Draft');
  });

  it('opens with Enter and with Space', async () => {
    await press(fixture, '{Enter}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await press(fixture, '{Escape}');
    await press(fixture, ' ');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('moves with the arrows, skips a disabled option and wraps at both ends', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Sent');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Paid');
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Draft');
    await press(fixture, '{ArrowUp}');
    expect(focusedText()).toBe('Paid');
  });

  it('jumps to the first and last option with Home and End', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{End}');
    expect(focusedText()).toBe('Paid');
    await press(fixture, '{Home}');
    expect(focusedText()).toBe('Draft');
  });

  it('picks the focused option with Enter and closes', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Enter}');
    expect(fixture.componentInstance.status()).toBe('sent');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toContain('Sent');
  });

  it('reopens on the selected option', async () => {
    fixture.componentInstance.status.set('paid');
    await settle(fixture);
    await press(fixture, '{ArrowDown}');
    expect(focusedText()).toBe('Paid');
  });

  it('closes with Escape and returns focus to the trigger, keeping the value', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Escape}');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(fixture.componentInstance.status()).toBe('');
  });
});
