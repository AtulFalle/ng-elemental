import { AVAILABLE_COMPONENTS, COMPONENT_REGISTRY } from './component-registry';
import {
  COMPONENT_CATALOG,
  formatCatalogList,
  getCatalogEntry,
  listCatalog,
  searchCatalog,
} from './catalog';

describe('component catalog', () => {
  it('covers every registry component', () => {
    const names = COMPONENT_CATALOG.map((entry) => entry.name).sort();
    expect(names).toEqual([...AVAILABLE_COMPONENTS].sort());
    expect(new Set(names).size).toBe(names.length);
  });

  it('requires catalog metadata on every entry', () => {
    for (const entry of COMPONENT_CATALOG) {
      expect(entry.title.length, entry.name).toBeGreaterThan(0);
      expect(entry.description.length, entry.name).toBeGreaterThan(0);
      expect(entry.keywords.length, entry.name).toBeGreaterThan(0);
      const shipsCode = COMPONENT_REGISTRY.some(
        (item) => item.name === entry.name && item.requiredBasenames.length > 0,
      );
      // Entries without TypeScript (font-inter) have nothing to import.
      expect(entry.classNames.length > 0, entry.name).toBe(shipsCode);
      expect(entry.usage.length, entry.name).toBeGreaterThan(0);
      expect(entry.docsPath.startsWith('/'), entry.name).toBe(true);
    }
  });

  it('lists empty-state, progress, checkbox, button and menu as registry dependencies of table', () => {
    expect(getCatalogEntry('table').registryDependencies).toEqual([
      'icon',
      'empty-state',
      'progress',
      'checkbox',
      'button',
      'menu',
    ]);
  });

  it('lists button as a registry dependency of overlay dismiss widgets', () => {
    for (const name of ['dialog', 'sheet', 'drawer'] as const) {
      expect(getCatalogEntry(name).registryDependencies).toEqual(['icon', 'button', 'motion', 'overlay']);
    }
    for (const name of ['toast', 'snackbar'] as const) {
      expect(getCatalogEntry(name).registryDependencies).toEqual(['icon', 'button', 'motion']);
    }
    expect(getCatalogEntry('alert').registryDependencies).toEqual(['icon', 'button']);
  });

  it('returns a catalog entry by name', () => {
    const button = getCatalogEntry('button');
    expect(button.title).toBe('Button');
    expect(button.kind).toBe('component');
    expect(button.classNames).toContain('ElButton');
    expect(button.selectors).toContain('el-button');
    expect(button.registryDependencies).toContain('icon');
    expect(button.docsPath).toBe('/components/button');
  });

  it('throws for an unknown catalog name', () => {
    expect(() => getCatalogEntry('not-a-widget')).toThrow(/unknown component/i);
  });

  it('suggests close component names for typos and keyword matches', () => {
    expect(() => getCatalogEntry('kanbn')).toThrow(/^Did you mean "kanban"\?\nUnknown component "kanbn"/);
    expect(() => getCatalogEntry('modal')).toThrow(/Did you mean .*"dialog"/);
    expect(() => getCatalogEntry('split pane')).toThrow(/Did you mean .*"resizable"/);
  });

  it('maps intent keywords to the right components', () => {
    expect(searchCatalog('dropdown').map((entry) => entry.name)).toContain('select');
    expect(searchCatalog('modal').map((entry) => entry.name)).toContain('dialog');
    expect(searchCatalog('snackbar').map((entry) => entry.name)[0]).toBe('snackbar');
    expect(searchCatalog('notification').map((entry) => entry.name)).toContain('toast');
    expect(searchCatalog('switch').map((entry) => entry.name)).toContain('slide-toggle');
  });

  it('filters list and search by kind', () => {
    expect(listCatalog({ kind: 'directive' }).map((entry) => entry.name)).toEqual(
      expect.arrayContaining(['infinite-scroll', 'tooltip']),
    );
    expect(listCatalog({ kind: 'theme' }).map((entry) => entry.name)).toEqual(['theme', 'font-inter']);
    expect(searchCatalog('scroll', { kind: 'directive' }).map((entry) => entry.name)).toContain(
      'infinite-scroll',
    );
    expect(searchCatalog('scroll', { kind: 'directive' }).map((entry) => entry.name)).not.toContain(
      'scroll-area',
    );
  });

  it('files the motion foundation under the motion category and finds it by intent', () => {
    const motion = getCatalogEntry('motion');
    expect(motion.category).toBe('motion');
    expect(motion.kind).toBe('service');
    expect(motion.registryDependencies).toEqual(['theme']);
    expect(listCatalog({ kind: 'service' }).map((entry) => entry.name)).toContain('motion');
    expect(searchCatalog('reduced motion').map((entry) => entry.name)[0]).toBe('motion');
    expect(searchCatalog('requestAnimationFrame').map((entry) => entry.name)).toContain('motion');
  });

  it('formats a catalog list for the CLI', () => {
    const output = formatCatalogList(listCatalog({ kind: 'theme' }));
    expect(output).toContain('theme');
    expect(output).toContain('Theme');
    expect(formatCatalogList([])).toBe('No components found.');
  });
});
