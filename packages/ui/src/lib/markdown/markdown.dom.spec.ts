import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { settle } from '../../test/keyboard';
import { ElMarkdown } from './markdown';

@Component({
  imports: [ElMarkdown],
  template: `<el-markdown [source]="source()" [streaming]="streaming()" />`,
})
class Host {
  readonly source = signal('');
  readonly streaming = signal(false);
}

/** A reply of about 2,000 characters with every kind of block. */
function reply(): string {
  const parts: string[] = [];
  for (let i = 1; parts.join('\n\n').length < 2000; i++) {
    parts.push(
      `## Step ${i}`,
      `Check the **order ${i}** and the \`refund_${i}\` status before you reply.`,
      `- Find the [order](https://example.com/o/${i})\n- Confirm the amount\n  - [x] Card\n  - [ ] Bank`,
      `| Field | Value |\n| --- | ---: |\n| Order | ${i} |`,
      `> Reply within *two* days.`,
      '```sh\nnpx refund --order ' + i + '\n```',
    );
  }
  return parts.join('\n\n').slice(0, 2000);
}

describe('ElMarkdown', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    host = fixture.nativeElement as HTMLElement;
    await settle(fixture);
  });

  afterEach(() => {
    fixture.destroy();
    host.remove();
  });

  const markdown = () => host.querySelector('el-markdown') as HTMLElement;
  /** The rendered blocks, without Angular's comment anchors. */
  const blocks = () => Array.from(markdown().children);

  it('renders a script tag, an onerror attribute and a javascript: link inert', async () => {
    fixture.componentInstance.source.set(
      '<script>window.__md = 1</script>\n\n<img src=x onerror="window.__md = 2">\n\n[open](javascript:window.__md=3)',
    );
    await settle(fixture);
    expect(markdown().querySelector('script, img')).toBeNull();
    expect(markdown().querySelector('a')).toBeNull();
    expect(markdown().textContent).toContain('<script>window.__md = 1</script>');
    expect(markdown().textContent).toContain('onerror="window.__md = 2"');
    expect((window as { __md?: number }).__md).toBeUndefined();
  });

  it('gives links rel="noopener noreferrer"', async () => {
    fixture.componentInstance.source.set('[Refund policy](https://example.com/refunds)');
    await settle(fixture);
    const link = markdown().querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://example.com/refunds');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('keeps heading levels and never adds an h1 of its own', async () => {
    fixture.componentInstance.source.set('### Refund\n\nText\n\n## Shipping');
    await settle(fixture);
    expect(markdown().querySelector('h1')).toBeNull();
    expect(
      Array.from(markdown().querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
        (h) => h.tagName,
      ),
    ).toEqual(['H3', 'H2']);
  });

  it('keeps earlier blocks while 2,000 characters stream in 5-character chunks', async () => {
    const text = reply();
    fixture.componentInstance.streaming.set(true);
    // A block is finished once another block follows it. From then on it must stay the
    // same DOM node until the stream ends.
    const finished = new Map<number, Element>();
    for (let end = 5; end < text.length + 5; end += 5) {
      fixture.componentInstance.source.set(text.slice(0, end));
      await settle(fixture);
      const current = blocks();
      for (const [index, node] of finished) {
        expect(current[index]).toBe(node);
      }
      for (let i = 0; i < current.length - 1; i++) {
        if (!finished.has(i)) {
          finished.set(i, current[i]);
        }
      }
      expect(markdown().textContent).not.toContain('**');
    }
    expect(finished.size).toBeGreaterThan(20);
    fixture.componentInstance.streaming.set(false);
    await settle(fixture);
    expect(blocks().length).toBeGreaterThan(20);
    expect(markdown().querySelectorAll('el-code-block').length).toBeGreaterThan(3);
    expect(markdown().querySelectorAll('table').length).toBeGreaterThan(3);
  });

  it('marks itself busy while streaming', async () => {
    fixture.componentInstance.streaming.set(true);
    await settle(fixture);
    expect(markdown().getAttribute('aria-busy')).toBe('true');
    fixture.componentInstance.streaming.set(false);
    await settle(fixture);
    expect(markdown().hasAttribute('aria-busy')).toBe(false);
  });
});
