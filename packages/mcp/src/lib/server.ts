import { McpServer } from '@modelcontextprotocol/server';
import { suggestCatalogNames } from '@ng-elemental/cli';
import { z } from 'zod';
import {
  describeComponent,
  getComponentExamples,
  getComponentSource,
  getInstallInstructions,
  guidelinesText,
  listComponents,
  resolveCwd,
  searchComponents,
  compactCatalog,
  findIcons,
} from './actions';
import { GET_GUIDELINES_DESCRIPTION, SERVER_INSTRUCTIONS } from './guidelines';
import { initProject } from './init-project';
import { mcpPackageVersion } from './package-info';
import { catalogStatus, formatCatalogStatus, type CatalogStatus } from './published';

const KIND = z.enum(['component', 'directive', 'pipe', 'service', 'theme', 'block']).optional();
const CATEGORY = z
  .enum(['components', 'layout', 'charts', 'motion', 'theming', 'blocks'])
  .optional();

export function createNgElementalServer(): McpServer {
  const server = new McpServer(
    { name: 'ng-elemental', version: mcpPackageVersion() },
    { instructions: SERVER_INSTRUCTIONS },
  );

  server.registerTool(
    'get_guidelines',
    {
      title: 'NgElemental guidelines',
      description: GET_GUIDELINES_DESCRIPTION,
      inputSchema: z.object({}),
    },
    () => textResult(guidelinesText()),
  );

  server.registerTool(
    'search_components',
    {
      title: 'Search components',
      description:
        'Search NgElemental components by name, keyword, or intent (e.g. dropdown, modal, snackbar). Default entry point.',
      inputSchema: z.object({
        query: z.string().describe('Search query such as dropdown, modal, or button'),
        kind: KIND.describe('Optional kind filter'),
      }),
    },
    async ({ query, kind }) => {
      const matches = searchComponents(query, kind);
      const status = await catalogStatus();
      if (matches.length === 0) {
        const suggestions = suggestCatalogNames(query, 3, { kind });
        const hint =
          suggestions.length > 0
            ? ` Did you mean ${suggestions.map((name) => `"${name}"`).join(', ')}?`
            : '';
        return textResult(
          `No components match "${query}".${hint} Try a different query or call list_components.`,
          formatCatalogStatus(status, []),
        );
      }
      return textResult(
        JSON.stringify(matches.map((entry) => markPublished(compactCatalog(entry), status)), null, 2),
        formatCatalogStatus(status, matches.map((entry) => entry.name)),
      );
    },
  );

  server.registerTool(
    'list_components',
    {
      title: 'List components',
      description:
        'List NgElemental copy-paste components. Optionally filter by kind or by category (charts lists the charts module).',
      inputSchema: z.object({
        kind: KIND.describe('Optional kind filter'),
        category: CATEGORY.describe('Optional category filter, such as charts or blocks'),
      }),
    },
    async ({ kind, category }) => {
      const status = await catalogStatus();
      const entries = listComponents(kind, category);
      return textResult(
        JSON.stringify(entries.map((entry) => markPublished(compactCatalog(entry), status)), null, 2),
        formatCatalogStatus(status, entries.map((entry) => entry.name)),
      );
    },
  );

  server.registerTool(
    'get_component',
    {
      title: 'Get component',
      description:
        'Get metadata, usage, registry/npm dependencies, import path, and a wire-in checklist for one component.',
      inputSchema: z.object({
        name: z.string().describe('Catalog name such as button or dialog'),
        cwd: z.string().optional().describe('Project root. Defaults to process.cwd()'),
      }),
    },
    async ({ name, cwd }) =>
      textResult(describeComponent(name, resolveCwd(cwd)), formatCatalogStatus(await catalogStatus(), [name])),
  );

  server.registerTool(
    'install_components',
    {
      title: 'Install components',
      description:
        'Get CLI commands the user should run to install one or more NgElemental components. Does NOT run the commands — present them to the user. Includes registry and npm dependencies.',
      inputSchema: z.object({
        names: z.array(z.string()).min(1).describe('Catalog names to install'),
        cwd: z.string().optional().describe('Project root. Defaults to process.cwd()'),
      }),
    },
    async ({ names, cwd }) =>
      textResult(getInstallInstructions(names, resolveCwd(cwd)), formatCatalogStatus(await catalogStatus(), names)),
  );

  server.registerTool(
    'get_component_source',
    {
      title: 'Get component source',
      description:
        'Get the full source code (TypeScript, HTML, SCSS) of a component. Use this to understand the component API, inputs, outputs, and implementation details before using it.',
      inputSchema: z.object({
        name: z.string().describe('Catalog name such as button or dialog'),
      }),
    },
    ({ name }) => textResult(getComponentSource(name)),
  );

  server.registerTool(
    'get_component_examples',
    {
      title: 'Get component examples',
      description:
        'Get Storybook stories for a component showing real usage patterns, variants, and configurations. Helps the agent implement the component correctly.',
      inputSchema: z.object({
        name: z.string().describe('Catalog name such as button or dialog'),
      }),
    },
    ({ name }) => textResult(getComponentExamples(name)),
  );

  server.registerTool(
    'search_icons',
    {
      title: 'Search icons',
      description:
        'Find icons of the NgElemental set by name or meaning ("bin" finds trash, "checkout" finds cart). Returns icon names, the const to import from ui/icon/icons, and the CLI command for one icon. Use these instead of drawing SVG.',
      inputSchema: z.object({
        query: z.string().describe('What the icon shows or means, such as invoice, delete or settings'),
      }),
    },
    ({ query }) => textResult(findIcons(query)),
  );

  server.registerTool(
    'init_project',
    {
      title: 'Init project',
      description:
        'Create elemental.json and optionally install theme tokens. Non-interactive. Call if elemental.json is missing.',
      inputSchema: z.object({
        path: z.string().optional().describe('Components directory, default src/app/ui'),
        skipTheme: z.boolean().optional(),
        cwd: z.string().optional().describe('Project root. Defaults to process.cwd()'),
      }),
    },
    async ({ path, skipTheme, cwd }) =>
      textResult(await initProject({ cwd: resolveCwd(cwd), path, skipTheme })),
  );

  server.registerResource(
    'guidelines',
    'ng-elemental://guidelines',
    {
      title: 'NgElemental Design Guidelines',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: guidelinesText(),
        },
      ],
    }),
  );

  return server;
}

/** `published: false` on entries the published CLI cannot install yet. */
function markPublished(entry: Record<string, unknown>, status: CatalogStatus): Record<string, unknown> {
  return status.unpublished.includes(String(entry['name'])) ? { ...entry, published: false } : entry;
}

/** The answer, then a separate block with the catalog version. */
function textResult(...texts: string[]): { content: { type: 'text'; text: string }[] } {
  return { content: texts.map((text) => ({ type: 'text' as const, text })) };
}

