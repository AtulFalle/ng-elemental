export { run } from './lib/cli';
export {
  addCommand,
  copyRegistryComponent,
  toAppImportPath,
  type AddResult,
} from './lib/add';
export { initCommand, type InitResult } from './lib/init';
export {
  addIcons,
  findIcon,
  listIcons,
  searchIcons,
  type AddIconsOptions,
  type AddIconsResult,
  type IconInfo,
} from './lib/icons';
export {
  COMPONENT_CATALOG,
  formatCatalogList,
  getCatalogEntry,
  listCatalog,
  searchCatalog,
  suggestCatalogNames,
  type CatalogEntry,
  type CatalogQuery,
  type ComponentCategory,
  type ComponentKind,
} from './lib/catalog';
export {
  AVAILABLE_COMPONENTS,
  type AvailableComponent,
} from './lib/component-registry';
export {
  CONFIG_FILENAME,
  DEFAULT_COMPONENTS_DIR,
  readConfig,
  type ElementalConfig,
} from './lib/config';
export {
  checkUpdates,
  updateComponents,
  type UpdateOptions,
  type UpdateResult,
  type UpdateStatus,
} from './lib/update';
export { LOCK_FILENAME, readLock, type ElementalLock } from './lib/lock';
