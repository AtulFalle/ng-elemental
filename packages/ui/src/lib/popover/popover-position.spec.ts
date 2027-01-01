import { popoverPanelPosition } from './popover-position';

const trigger = { left: 100, top: 100, right: 300, bottom: 140, width: 200, height: 40 };
const base = {
  trigger,
  panelWidth: 120,
  panelHeight: 80,
  placement: 'bottom' as const,
  rtl: false,
  viewWidth: 1000,
  viewHeight: 800,
};

describe('popoverPanelPosition', () => {
  it('centres a bottom panel on the trigger by default', () => {
    const placed = popoverPanelPosition(base);
    expect(placed).toMatchObject({ left: 140, top: 148, placement: 'bottom' });
  });

  it('lines up with the start edge when align is start', () => {
    expect(popoverPanelPosition({ ...base, align: 'start' }).left).toBe(100);
    expect(popoverPanelPosition({ ...base, align: 'start', rtl: true }).left).toBe(180);
  });

  it('flips above when there is no room below, keeping the alignment', () => {
    const placed = popoverPanelPosition({ ...base, align: 'start', viewHeight: 200 });
    expect(placed).toMatchObject({ left: 100, top: 12, placement: 'top' });
  });

  it('keeps a start-aligned panel inside the viewport', () => {
    const wide = popoverPanelPosition({ ...base, align: 'start', panelWidth: 300, viewWidth: 350 });
    expect(wide.left).toBe(42);
  });
});
