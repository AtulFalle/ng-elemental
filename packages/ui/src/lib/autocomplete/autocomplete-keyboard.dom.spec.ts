import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { parkPointer, press, settle } from '../../test/keyboard';
import { ElAutocomplete } from './autocomplete';
import { ElAutocompleteItem } from './autocomplete-item';

@Component({
  imports: [ElAutocomplete, ElAutocompleteItem],
  template: `
    <el-autocomplete
      [(value)]="city"
      ariaLabel="Delivery city"
      placeholder="Type a city"
    >
      <el-autocomplete-item value="pune" label="Pune"
        >Pune</el-autocomplete-item
      >
      <el-autocomplete-item value="mumbai" label="Mumbai"
        >Mumbai</el-autocomplete-item
      >
      <el-autocomplete-item value="nagpur" label="Nagpur" [disabled]="true"
        >Nagpur</el-autocomplete-item
      >
      <el-autocomplete-item value="nashik" label="Nashik"
        >Nashik</el-autocomplete-item
      >
    </el-autocomplete>
  `,
})
class DeliveryCity {
  readonly city = signal('');
}

describe('ElAutocomplete keyboard', () => {
  let fixture: ComponentFixture<DeliveryCity>;
  let input: HTMLInputElement;

  /** Label of the option that aria-activedescendant points at. */
  const active = () => {
    const id = input.getAttribute('aria-activedescendant');
    return id ? (document.getElementById(id)?.textContent ?? '').trim() : null;
  };

  beforeEach(async () => {
    await parkPointer();
    fixture = TestBed.createComponent(DeliveryCity);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    input = fixture.nativeElement.querySelector('input');
    input.focus();
  });

  afterEach(() => fixture.destroy());

  it('keeps focus in the field and opens on the first option with ArrowDown', async () => {
    await press(fixture, '{ArrowDown}');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(input);
    expect(active()).toBe('Pune');
  });

  it('opens on the last option with ArrowUp', async () => {
    await press(fixture, '{ArrowUp}');
    expect(active()).toBe('Nashik');
  });

  it('moves past a disabled option, and Home and End jump to the ends', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    expect(active()).toBe('Mumbai');
    await press(fixture, '{ArrowDown}');
    expect(active()).toBe('Nashik');
    await press(fixture, '{Home}');
    expect(active()).toBe('Pune');
    await press(fixture, '{End}');
    expect(active()).toBe('Nashik');
  });

  it('filters as you type and activates the first match', async () => {
    await press(fixture, 'na');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(active()).toBe('Nashik');
  });

  it('picks the active option with Enter and writes its label', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Enter}');
    expect(fixture.componentInstance.city()).toBe('mumbai');
    expect(input.value).toBe('Mumbai');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes with Escape and puts back the text from before', async () => {
    await press(fixture, '{ArrowDown}');
    await press(fixture, '{Enter}');
    await press(fixture, '{Backspace}{Backspace}');
    await press(fixture, '{Escape}');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Pune');
    expect(fixture.componentInstance.city()).toBe('pune');
  });
});
