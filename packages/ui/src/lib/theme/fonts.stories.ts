import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';
import {
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAlert,
  ElAvatar,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCheckbox,
  ElChip,
  ElEmptyState,
  ElInput,
  ElKeyValue,
  ElKeyValueItem,
  ElLabel,
  ElList,
  ElListItem,
  ElPagination,
  ElProgress,
  ElRadio,
  ElRadioGroup,
  ElSegmentedButton,
  ElSegmentedButtonItem,
  ElSelect,
  ElSelectItem,
  ElSlideToggle,
  ElStat,
  ElTab,
  ElTabContent,
  ElTabs,
  ElTable,
  ElTableColumn,
  ElTextarea,
} from '../../index';

/**
 * Every component reads `--el-font-sans` (text), `--el-font-mono` (code and
 * numbers set as code) and `--el-font-heading` (titles, falls back to
 * `--el-font-sans`). These stories set the token on one section only and check
 * that the components inside follow it and that labels are not cut off.
 *
 * The fonts are local fallbacks so the stories work offline: a serif, a wide
 * sans and a monospace font.
 */
const fonts = {
  serif: "Georgia, Gelasio, 'DejaVu Serif', serif",
  wide: "Verdana, 'DejaVu Sans', sans-serif",
  mono: "ui-monospace, 'DejaVu Sans Mono', monospace",
} as const;

type FontKey = keyof typeof fonts;

/** The library default, as in tokens.scss. */
const appFont = "'Inter', 'Inter Fallback', ui-sans-serif, system-ui, sans-serif";

const imports = [
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAlert,
  ElAvatar,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCheckbox,
  ElChip,
  ElEmptyState,
  ElInput,
  ElKeyValue,
  ElKeyValueItem,
  ElLabel,
  ElList,
  ElListItem,
  ElPagination,
  ElProgress,
  ElRadio,
  ElRadioGroup,
  ElSegmentedButton,
  ElSegmentedButtonItem,
  ElSelect,
  ElSelectItem,
  ElSlideToggle,
  ElStat,
  ElTab,
  ElTabContent,
  ElTabs,
  ElTable,
  ElTableColumn,
  ElTextarea,
];

const gallery = (id: string) => `
  <h2 class="el-text-h3" style="margin:0">Invoices</h2>
  <p class="el-text-p" style="margin:0">Paid, unpaid and overdue invoices for March 2026.</p>

  <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center">
    <el-button size="sm">Send reminder</el-button>
    <el-button>Export as CSV</el-button>
    <el-button size="lg" variant="outline">Create invoice</el-button>
    <el-button variant="outline">
      Unpaid <el-badge [count]="12" />
    </el-button>
    <el-chip removable>Overdue by 30 days</el-chip>
    <el-chip color="success" appearance="filled">Paid</el-chip>
    <el-avatar size="sm" initials="MO" alt="Mara Okafor" />
  </div>

  <el-tabs value="all" ariaLabel="Invoice status ${id}">
    <el-tab value="all" label="All invoices"><ng-template elTabContent><p class="el-text-small" style="margin:0">184 invoices, 12 unpaid.</p></ng-template></el-tab>
    <el-tab value="unpaid" label="Unpaid"><ng-template elTabContent></ng-template></el-tab>
    <el-tab value="drafts" label="Drafts"><ng-template elTabContent></ng-template></el-tab>
  </el-tabs>

  <el-segmented-button value="month" ariaLabel="Period ${id}">
    <el-segmented-button-item value="week">Week</el-segmented-button-item>
    <el-segmented-button-item value="month">Month</el-segmented-button-item>
    <el-segmented-button-item value="quarter">Quarter</el-segmented-button-item>
  </el-segmented-button>

  <div style="display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))">
    <div style="display:grid;gap:0.375rem">
      <el-label htmlFor="fonts-${id}-email" required>Billing email</el-label>
      <el-input inputId="fonts-${id}-email" value="accounts@northwind.io" />
    </div>
    <div style="display:grid;gap:0.375rem">
      <el-label htmlFor="fonts-${id}-sm">Reference (small)</el-label>
      <el-input inputId="fonts-${id}-sm" size="sm" value="INV-2026-0318" />
    </div>
    <div style="display:grid;gap:0.375rem">
      <el-label>Currency</el-label>
      <el-select value="eur" ariaLabel="Currency ${id}">
        <el-select-item value="eur" label="Euro (EUR)">Euro (EUR)</el-select-item>
        <el-select-item value="gbp" label="Pound (GBP)">Pound (GBP)</el-select-item>
      </el-select>
    </div>
    <el-textarea rows="3" ariaLabel="Note ${id}" value="Thanks for your order. Payment is due within 14 days." />
  </div>

  <div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center">
    <el-checkbox inputId="fonts-${id}-cb" [checked]="true">Email a copy</el-checkbox>
    <el-slide-toggle [checked]="true">Automatic reminders</el-slide-toggle>
    <el-radio-group value="net14" ariaLabel="Terms ${id}">
      <el-radio value="net14" inputId="fonts-${id}-r1">14 days</el-radio>
      <el-radio value="net30" inputId="fonts-${id}-r2">30 days</el-radio>
    </el-radio-group>
  </div>

  <el-alert color="warning" title="3 invoices are overdue">Reminders go out tomorrow at 09:00.</el-alert>

  <div style="display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))">
    <el-card>
      <div elCardHeader>
        <div elCardTitle>Outstanding</div>
      </div>
      <div elCardContent>
        <el-stat label="Unpaid total" value="€18,240" delta="+4.2%" trend="up" />
      </div>
    </el-card>
    <el-card>
      <div elCardHeader>
        <div elCardTitle>Customer</div>
      </div>
      <div elCardContent>
        <el-key-value size="sm" ariaLabel="Customer ${id}">
          <el-key-value-item label="Name">Northwind Traders</el-key-value-item>
          <el-key-value-item label="VAT ID" mono>DE 811 907 980</el-key-value-item>
        </el-key-value>
      </div>
    </el-card>
  </div>

  <el-progress [value]="64" showValue aria-label="Collected ${id}" />

  <el-table [data]="rows" size="sm" ariaLabel="Invoices ${id}">
    <el-table-column name="number" label="Invoice" />
    <el-table-column name="customer" label="Customer" />
    <el-table-column name="amount" label="Amount" />
  </el-table>

  <el-list size="sm" divided ariaLabel="Activity ${id}">
    <el-list-item>
      <span elListTitle>INV-0318 paid</span>
      <span elListDescription>Bank transfer from Northwind Traders</span>
    </el-list-item>
  </el-list>

  <el-accordion ariaLabel="Questions ${id}">
    <el-accordion-item value="terms" title="Payment terms" subtitle="14 days by default">
      <ng-template elAccordionContent><p>Change the default under Settings.</p></ng-template>
    </el-accordion-item>
  </el-accordion>

  <el-breadcrumb ariaLabel="Breadcrumb ${id}">
    <el-breadcrumb-item href="#">Billing</el-breadcrumb-item>
    <el-breadcrumb-item current>Invoices</el-breadcrumb-item>
  </el-breadcrumb>

  <el-pagination [page]="2" [pageSize]="20" [total]="184" />

  <el-empty-state size="sm" icon="file-text" title="No drafts" description="Invoices you start but do not send show up here." />
`;

const rows = [
  { number: 'INV-0318', customer: 'Northwind Traders', amount: '€4,120.00' },
  { number: 'INV-0319', customer: 'Fabrikam Ltd', amount: '€860.50' },
];

const section = (key: FontKey) => `
  <section
    data-testid="fonts-${key}"
    aria-label="${key} font"
    style="--el-font-sans: ${fonts[key]}; display:grid; gap:1rem; max-width:48rem; padding:1rem; border:1px solid var(--el-color-outline-variant); border-radius:var(--el-radius-sm)"
  >
    ${gallery(key)}
  </section>`;

const meta: Meta = {
  title: 'Foundations/Fonts',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/** Elements that carry text, checked for the section's font and for clipping. */
const textSelectors = [
  '.el-button',
  '.el-chip',
  '.el-tabs__tab',
  '.el-segmented-button-item',
  '.el-input__control',
  '.el-textarea__control',
  '.el-select__trigger',
  '.el-table th',
  '.el-table td',
  '.el-pagination',
  '.el-label',
  '.el-alert',
];

const firstFamily = (stack: string) =>
  stack.split(',')[0].trim().replace(/['"]/g, '').toLowerCase();

async function expectFollowsFont(root: HTMLElement, key: FontKey) {
  const expected = firstFamily(fonts[key]);
  for (const selector of textSelectors) {
    const elements = Array.from(root.querySelectorAll<HTMLElement>(selector));
    await expect(elements.length, `${selector} rendered`).toBeGreaterThan(0);
    for (const el of elements) {
      await expect(
        firstFamily(getComputedStyle(el).fontFamily),
        `${selector} font`,
      ).toBe(expected);
    }
  }
  const title = root.querySelector<HTMLElement>('[elCardTitle]');
  await expect(firstFamily(getComputedStyle(title!).fontFamily)).toBe(expected);
}

/** A control's text must fit its box: no clipped line in fixed-height parts. */
async function expectNoClipping(root: HTMLElement) {
  const boxes = root.querySelectorAll<HTMLElement>(
    '.el-button, .el-chip, .el-tabs__tab, .el-segmented-button-item, .el-input__field, .el-select__trigger',
  );
  for (const box of Array.from(boxes)) {
    await expect(
      box.scrollHeight,
      'text fits the control height',
    ).toBeLessThanOrEqual(box.clientHeight + 1);
  }
}

const fontStory = (key: FontKey): Story => ({
  render: () => ({
    props: { rows },
    moduleMetadata: { imports },
    template: section(key),
  }),
  play: async ({ canvasElement }) => {
    const root = within(canvasElement).getByTestId(`fonts-${key}`);
    await document.fonts.ready;
    await expectFollowsFont(root, key);
    await expectNoClipping(root);
  },
});

export const Serif: Story = fontStory('serif');
export const Wide: Story = fontStory('wide');
export const Monospace: Story = fontStory('mono');

/**
 * The token is set on the right-hand panel only. The left panel keeps the
 * app's font (set on the wrapper here, as an app sets it on `:root`);
 * `--el-font-heading` gives the right panel's titles their own font.
 */
export const OneSectionOnly: Story = {
  render: () => ({
    props: { rows },
    moduleMetadata: { imports },
    template: `
      <div data-testid="fonts-app" style="--el-font-sans: ${appFont}; display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr))">
        <section data-testid="fonts-default" aria-label="App font" style="display:grid;gap:0.75rem;align-content:start">
          <el-card>
            <div elCardHeader><div elCardTitle>App font</div></div>
            <div elCardContent>Heading, button and field below follow this panel's tokens.</div>
          </el-card>
          <el-button>Export as CSV</el-button>
          <el-input value="accounts@northwind.io" ariaLabel="Email, app font" />
        </section>
        <section
          data-testid="fonts-scoped"
          aria-label="Scoped font"
          style="--el-font-sans: ${fonts.wide}; --el-font-heading: ${fonts.serif}; display:grid;gap:0.75rem;align-content:start"
        >
          <el-card>
            <div elCardHeader><div elCardTitle>Scoped font</div></div>
            <div elCardContent>Heading, button and field below follow this panel's tokens.</div>
          </el-card>
          <el-button>Export as CSV</el-button>
          <el-input value="accounts@northwind.io" ariaLabel="Email, scoped font" />
        </section>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const app = canvas.getByTestId('fonts-default');
    const scoped = canvas.getByTestId('fonts-scoped');
    const rootFamily = firstFamily(
      getComputedStyle(canvas.getByTestId('fonts-app')).getPropertyValue(
        '--el-font-sans',
      ),
    );
    await expect(rootFamily).toBe('inter');
    const family = (el: Element | null) =>
      firstFamily(getComputedStyle(el!).fontFamily);

    await expect(family(app.querySelector('.el-button'))).toBe(rootFamily);
    await expect(family(app.querySelector('.el-input__control'))).toBe(
      rootFamily,
    );
    await expect(family(app.querySelector('[elCardTitle]'))).toBe(rootFamily);

    await expect(family(scoped.querySelector('.el-button'))).toBe('verdana');
    await expect(family(scoped.querySelector('.el-input__control'))).toBe(
      'verdana',
    );
    await expect(family(scoped.querySelector('[elCardTitle]'))).toBe('georgia');
  },
};
