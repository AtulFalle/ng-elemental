import { createMcpHandler } from '@modelcontextprotocol/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GET_GUIDELINES_DESCRIPTION, SERVER_INSTRUCTIONS } from './guidelines';
import { mcpPackageVersion } from './package-info';
import { setPublishedCliLookup } from './published';
import { createNgElementalServer } from './server';
import { AVAILABLE_COMPONENTS } from '@ng-elemental/cli';

const pkg = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8')) as {
  version: string;
};

async function callTool(name: string, args: Record<string, unknown>): Promise<string[]> {
  const handler = createMcpHandler(createNgElementalServer, { legacy: 'stateless' });
  const response = await handler.fetch(new Request('http://localhost/mcp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-11-25',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  }));
  const data = (await response.text()).split('\n').find((line) => line.startsWith('data: '));
  const payload = JSON.parse(data?.slice(6) ?? '') as { result: { content: { text: string }[] } };
  return payload.result.content.map((item) => item.text);
}

async function searchTool(query: string, kind?: string): Promise<string> {
  const handler = createMcpHandler(createNgElementalServer, { legacy: 'stateless' });
  const response = await handler.fetch(new Request('http://localhost/mcp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-11-25',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_components', arguments: { query, kind } },
    }),
  }));
  expect(response.status).toBe(200);
  const body = await response.text();
  const data = body.split('\n').find((line) => line.startsWith('data: '));
  expect(data).toBeDefined();
  const payload = JSON.parse(data?.slice(6) ?? '') as {
    result: { content: { type: string; text: string }[]; isError?: boolean };
  };
  expect(payload.result.isError).not.toBe(true);
  return payload.result.content[0].text;
}

describe('MCP server', () => {
  it('suggests existing names for an empty typo search', async () => {
    const text = await searchTool('kanbn');
    expect(text).toContain('No components match "kanbn".');
    expect(text).toContain('Did you mean "kanban"');
    const suggestions = text.match(/Did you mean (.+)\?/)?.[1].split(', ') ?? [];
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.length).toBeLessThanOrEqual(3);
    expect(text).toMatch(/call list_components\.$/);
  });

  it('retains the fallback hint when no suggestion is close', async () => {
    expect(await searchTool('zzzzzzzzzzzzzzzz')).toBe(
      'No components match "zzzzzzzzzzzzzzzz". Try a different query or call list_components.',
    );
  });

  it('respects the kind filter when suggesting names', async () => {
    const text = await searchTool('kanbn', 'directive');
    expect(text).not.toContain('"kanban"');
    expect(text).toMatch(/call list_components\.$/);
  });

  it('keeps successful search results as JSON', async () => {
    const results = JSON.parse(await searchTool('modal')) as { name: string }[];
    expect(results.map((entry) => entry.name)).toContain('dialog');
  });

  it('registers catalog tools, guidelines, and the guidelines resource', () => {
    const server = createNgElementalServer();
    expect(server.isConnected()).toBe(false);
    expect(mcpPackageVersion()).toBe(pkg.version);
    expect(server.toolInputSchemaJson('get_guidelines')).toBeDefined();
    expect(server.toolInputSchemaJson('search_components')).toBeDefined();
    expect(server.toolInputSchemaJson('list_components')).toBeDefined();
    expect(server.toolInputSchemaJson('get_component')).toBeDefined();
    expect(server.toolInputSchemaJson('install_components')).toBeDefined();
    expect(server.toolInputSchemaJson('get_component_source')).toBeDefined();
    expect(server.toolInputSchemaJson('get_component_examples')).toBeDefined();
    expect(server.toolInputSchemaJson('init_project')).toBeDefined();
    expect(server.toolInputSchemaJson('search_icons')).toBeDefined();
  });

  it('ships a Vercel .mjs handler so Node loads the function as ESM', () => {
    const repoRoot = join(__dirname, '../../../..');
    const bundled = readFileSync(join(repoRoot, 'api/mcp.mjs'), 'utf8');
    const vercel = JSON.parse(readFileSync(join(repoRoot, 'vercel.json'), 'utf8')) as {
      functions?: Record<string, unknown>;
    };
    expect(bundled.startsWith('// packages/mcp/src/vercel-handler.ts')).toBe(true);
    expect(bundled).toContain('import { createMcpHandler }');
    expect(vercel.functions).toHaveProperty('api/mcp.mjs');
  });

  describe('catalog version', () => {
    afterEach(() => setPublishedCliLookup(undefined));

    it('ends every catalog answer with the version', async () => {
      for (const [tool, args] of [
        ['search_components', { query: 'modal' }],
        ['list_components', {}],
        ['get_component', { name: 'button' }],
        ['install_components', { names: ['button'] }],
      ] as const) {
        const texts = await callTool(tool, args);
        expect(texts.at(-1)).toBe(`Catalog ${pkg.version}.`);
      }
    });

    it('marks a component the published CLI does not have, and warns before installing it', async () => {
      const newest = 'kanban';
      setPublishedCliLookup(async () => ({
        version: pkg.version,
        components: new Set(AVAILABLE_COMPONENTS.filter((name) => name !== newest)),
      }));

      const [json, status] = await callTool('search_components', { query: 'kanban' });
      const entries = JSON.parse(json) as { name: string; published?: boolean }[];
      expect(entries.find((entry) => entry.name === newest)?.published).toBe(false);
      expect(status).toContain(`Warning: ${newest} is not in the published CLI.`);

      const [, installStatus] = await callTool('install_components', { names: [newest] });
      expect(installStatus).toContain(`npx @ng-elemental/cli add ${newest}\` fails until the next release`);

      const [sliderJson, sliderStatus] = await callTool('search_components', { query: 'slider' });
      const sliders = JSON.parse(sliderJson) as { name: string }[];
      expect(sliders.map((entry) => entry.name)).not.toContain(newest);
      expect(sliders[0]).not.toHaveProperty('published');
      expect(sliderStatus).not.toContain('Warning');
    });
  });

  it('advertises short instructions that point agents at get_guidelines first', () => {
    expect(SERVER_INSTRUCTIONS).toContain('El*');
    expect(SERVER_INSTRUCTIONS).toContain('get_guidelines');
    expect(SERVER_INSTRUCTIONS).toContain('search_components');
    expect(SERVER_INSTRUCTIONS).toContain('install_components');
    expect(SERVER_INSTRUCTIONS).toMatch(/CSS|SVG/);
    expect(GET_GUIDELINES_DESCRIPTION).toBe(
      'Call this before adding or implementing NgElemental UI. Returns design rules and the page-integration playbook.',
    );
  });
});
