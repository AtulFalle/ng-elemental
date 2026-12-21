import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

interface IconData {
  name: string;
  shapes: Record<string, unknown>[];
  viewBox?: number[];
  strokeWidth?: number;
  mirror?: boolean;
}

const file = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../ui/src/lib/icon/icon-from-svg.ts',
);

let fromSvg: (
  name: string,
  svg: string,
  options?: { mirror?: boolean },
) => IconData;
let manyFromSvg: (files: Record<string, string>) => IconData[];

beforeAll(async () => {
  const result = await build({
    entryPoints: [file],
    bundle: true,
    write: false,
    format: 'esm',
  });
  const code = Buffer.from(result.outputFiles[0].contents).toString('base64');
  const module = await import(
    /* @vite-ignore */ `data:text/javascript;base64,${code}`
  );
  fromSvg = module.elIconFromSvg;
  manyFromSvg = module.elIconsFromSvg;
});

describe('elIconFromSvg', () => {
  it('reads line icons as Lucide writes them', () => {
    const icon = fromSvg(
      'note',
      `<!-- @license lucide-static v1 - ISC -->
      <svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="24" height="24"
        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <rect width="18" height="16" x="3" y="4" rx="2" />
        <circle cx="8" cy="9" r=".5" fill="currentColor" />
        <line x1="7" x2="17" y1="14" y2="14" />
        <polyline points="7 17 9 18 11 17" />
        <path d="M3 10h18" />
      </svg>`,
    );
    expect(icon).toEqual({
      name: 'note',
      viewBox: [0, 0, 24, 24],
      strokeWidth: 2,
      shapes: [
        { rect: [3, 4, 18, 16, 2] },
        { circle: [8, 9, 0.5], fill: true },
        { path: 'M7 14 17 14' },
        { path: 'M7 17 9 18 11 17' },
        { path: 'M3 10h18' },
      ],
    });
  });

  it('reads solid icons as Material Symbols and Font Awesome write them', () => {
    const material = fromSvg(
      'bar',
      '<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="M200-440v-80h560v80H200Z"/></svg>',
    );
    expect(material).toEqual({
      name: 'bar',
      viewBox: [0, -960, 960, 960],
      shapes: [{ path: 'M200-440v-80h560v80H200Z', fill: true, stroke: false }],
    });

    const awesome = fromSvg(
      'bar',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! License --><path d="M0 256H448"/></svg>',
    );
    expect(awesome.viewBox).toEqual([0, 0, 448, 512]);
    expect(awesome.shapes).toHaveLength(1);
  });

  it('drops scripts, event handlers and everything else that is not a shape', () => {
    const icon = fromSvg(
      'attack',
      `<svg viewBox="0 0 24 24" onload="alert(1)">
        <script>alert('<path d="M1 1"/>')</script>
        <script><![CDATA[ <path d="M2 2"/> ]]></script>
        <style>path { background: url(https://example.com) }</style>
        <a href="javascript:alert(1)"><path d="M3 3H9" onclick="alert(1)" fill="url(javascript:alert(1))"/></a>
        <foreignObject><iframe src="https://example.com"></iframe><path d="M4 4"/></foreignObject>
        <image href="https://example.com/x.png" onerror="alert(1)"/>
        <path d="M5 5&quot; onload=alert(1)"/>
        <use href="https://example.com/x.svg#a"/>
      </svg>`,
    );
    expect(icon).toEqual({
      name: 'attack',
      viewBox: [0, 0, 24, 24],
      shapes: [{ path: 'M3 3H9', fill: true, stroke: false }],
    });
    expect(JSON.stringify(icon)).not.toMatch(/alert|script|example|onload/);
  });

  it('follows the paint of groups and styles, and leaves out invisible shapes', () => {
    const icon = fromSvg(
      'groups',
      `<svg viewBox="0 0 24 24">
        <path d="M0 0h24v24H0z" fill="none"/>
        <g fill="none" stroke="#123456" stroke-width="1.5">
          <path d="M1 1H2"/>
          <path d="M2 2H3" style="stroke: none; fill: red"/>
        </g>
        <g display="none"><path d="M3 3H4"/></g>
        <clipPath id="a"><path d="M4 4H5"/></clipPath>
        <path d="M5 5H6" fill-rule="evenodd"/>
        <ellipse cx="12" cy="12" rx="4" ry="2"/>
        <polygon points="1,1 2,2 3,1"/>
      </svg>`,
    );
    expect(icon.strokeWidth).toBe(1.5);
    expect(icon.shapes).toEqual([
      { path: 'M1 1H2' },
      { path: 'M2 2H3', fill: true, stroke: false },
      { path: 'M5 5H6', fill: true, stroke: false, evenOdd: true },
      {
        path: 'M8 12A4 2 0 1 0 16 12A4 2 0 1 0 8 12Z',
        fill: true,
        stroke: false,
      },
      { path: 'M1,1 2,2 3,1Z', fill: true, stroke: false },
    ]);
  });

  it('takes the size when there is no viewBox, and keeps mirror', () => {
    const icon = fromSvg(
      'next',
      '<svg width="16" height="16"><path d="M1 1H2"/></svg>',
      {
        mirror: true,
      },
    );
    expect(icon.viewBox).toEqual([0, 0, 16, 16]);
    expect(icon.mirror).toBe(true);
  });

  it('reads several files', () => {
    const icons = manyFromSvg({
      one: '<svg viewBox="0 0 24 24"><path d="M1 1H2"/></svg>',
      two: '<svg viewBox="0 0 24 24"><path d="M2 2H3"/></svg>',
    });
    expect(icons.map((icon) => icon.name)).toEqual(['one', 'two']);
  });
});
