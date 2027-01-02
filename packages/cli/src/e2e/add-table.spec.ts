import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add table e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTable', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'table');

      const tokenTs = await readFile(
        componentUiPath(tmp, 'table', 'table.token.ts'),
        'utf8',
      );
      expect(tokenTs).toContain("ElTableExpandVariant = 'single' | 'multiple'");
      expect(tokenTs).toContain('EL_TABLE');

      const tableTs = await readFile(
        componentUiPath(tmp, 'table', 'table.ts'),
        'utf8',
      );
      expect(tableTs).toContain("selector: 'el-table'");
      expect(tableTs).toContain('export class ElTable');
      expect(tableTs).toContain('export { ElTableColumn }');
      expect(tableTs).toContain('export { ElTableHeader }');
      expect(tableTs).toContain('export { ElTableCell }');
      expect(tableTs).toContain('export { ElTableExpand }');
      expect(tableTs).toContain('readonly data');
      expect(tableTs).toContain('readonly sort');
      expect(tableTs).toContain('readonly expanded');
      expect(tableTs).toContain('virtual');
      expect(tableTs).toContain('ElIcon');
      expect(tableTs).toContain('ElEmptyState');
      expect(tableTs).toContain('ElProgress');
      expect(tableTs).toContain('readonly selectable');
      expect(tableTs).toContain('readonly selection');
      expect(tableTs).toContain('ElCheckbox');
      expect(existsSync(componentUiPath(tmp, 'table', 'table-select.scss'))).toBe(true);
      expect(tableTs).toContain('readonly filters');
      expect(tableTs).toContain('tableApplyQuery');
      const filterTs = await readFile(componentUiPath(tmp, 'table', 'table-filter.ts'), 'utf8');
      expect(filterTs).toContain("selector: 'el-table-filter'");
      const queryTs = await readFile(componentUiPath(tmp, 'table', 'table-query.ts'), 'utf8');
      expect(queryTs).toContain('export function tableApplyQuery');
      const layoutTs = await readFile(componentUiPath(tmp, 'table', 'table-layout.ts'), 'utf8');
      expect(layoutTs).toContain('export interface ElTableLayout');
      expect(existsSync(componentUiPath(tmp, 'table', 'table-layout.scss'))).toBe(true);
      const groupTs = await readFile(componentUiPath(tmp, 'table', 'table-group.ts'), 'utf8');
      expect(groupTs).toContain('export function tableGroupRows');
      expect(groupTs).toContain('export function tableAggregate');
      expect(existsSync(componentUiPath(tmp, 'table', 'table-grouping.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'table', 'table-group.scss'))).toBe(true);
      expect(tableTs).toContain('readonly groupBy');
      expect(tableTs).toContain('readonly collapsedGroups');
      const csvTs = await readFile(componentUiPath(tmp, 'table', 'table-csv.ts'), 'utf8');
      expect(csvTs).toContain('export function tableCsv');
      const csvButtonTs = await readFile(componentUiPath(tmp, 'table', 'table-csv-button.ts'), 'utf8');
      expect(csvButtonTs).toContain("selector: 'el-table-csv-button'");
      expect(tableTs).toContain('exportCsv(');
      const editTs = await readFile(componentUiPath(tmp, 'table', 'table-edit.ts'), 'utf8');
      expect(editTs).toContain('export function tableEditing');
      const editValueTs = await readFile(componentUiPath(tmp, 'table', 'table-edit-value.ts'), 'utf8');
      expect(editValueTs).toContain('export function tableParseEdit');
      const editorTs = await readFile(componentUiPath(tmp, 'table', 'table-cell-editor.ts'), 'utf8');
      expect(editorTs).toContain("selector: 'el-table-cell-editor'");
      expect(existsSync(componentUiPath(tmp, 'table', 'table-edit.scss'))).toBe(true);
      expect(tableTs).toContain('readonly cellEdit');
      expect(tableTs).toContain('export { ElTableEditor }');
      const treeTs = await readFile(componentUiPath(tmp, 'table', 'table-tree.ts'), 'utf8');
      expect(treeTs).toContain('export function tableTree');
      const treeDataTs = await readFile(componentUiPath(tmp, 'table', 'table-tree-data.ts'), 'utf8');
      expect(treeDataTs).toContain('export function tableApplyTreeQuery');
      expect(existsSync(componentUiPath(tmp, 'table', 'table-tree.scss'))).toBe(true);
      expect(tableTs).toContain('readonly childrenKey');
      expect(tableTs).toContain('readonly loadChildren');
      expect(tableTs).toContain('readonly layout');
      expect(tableTs).toContain('readonly resizable');
      expect(tableTs).toContain('readonly reorderable');
      expect(existsSync(componentUiPath(tmp, 'menu', 'menu.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'checkbox', 'checkbox.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(true);

      const columnTs = await readFile(
        componentUiPath(tmp, 'table', 'table-column.ts'),
        'utf8',
      );
      expect(columnTs).toContain("selector: 'el-table-column'");
      expect(columnTs).toContain('sortable');
      expect(columnTs).toContain('ElTableHeader');
      expect(columnTs).toContain('ElTableCell');

      const headerTs = await readFile(
        componentUiPath(tmp, 'table', 'table-header.ts'),
        'utf8',
      );
      expect(headerTs).toContain('ng-template[elTableHeader]');

      const cellTs = await readFile(
        componentUiPath(tmp, 'table', 'table-cell-def.ts'),
        'utf8',
      );
      expect(cellTs).toContain('ng-template[elTableCell]');

      const expandTs = await readFile(
        componentUiPath(tmp, 'table', 'table-expand.ts'),
        'utf8',
      );
      expect(expandTs).toContain('ng-template[elTableExpand]');

      const virtualTs = await readFile(
        componentUiPath(tmp, 'table', 'table-virtual.ts'),
        'utf8',
      );
      expect(virtualTs).toContain('tableVirtualWindow');
      expect(virtualTs).toContain('tableCellText');

      const tableHtml = await readFile(
        componentUiPath(tmp, 'table', 'table.html'),
        'utf8',
      );
      expect(tableHtml).toContain('el-table__table');
      expect(tableHtml).toContain('cellTemplate');
      expect(tableHtml).toContain('elTableEmpty');
      expect(tableHtml).toContain('elTableLoading');
      expect(tableHtml).toContain('el-empty-state');
      expect(tableHtml).toContain('el-progress');
      expect(tableHtml).toContain('el-pagination');
      expect(tableHtml).toContain('aria-sort');
      expect(tableHtml).toContain('ngTemplateOutlet');

      const tableScss = await readFile(
        componentUiPath(tmp, 'table', 'table.scss'),
        'utf8',
      );
      expect(tableScss).toContain('.el-table');
      expect(tableScss).toContain('--el-color-surface');
      expect(tableScss).toContain('&--striped');
      expect(tableScss).toContain('&--sticky');

      expect(existsSync(componentUiPath(tmp, 'table', 'table.stories.ts'))).toBe(
        false,
      );
    });
  });
});
