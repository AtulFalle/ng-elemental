import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import {
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAlert,
  ElAutocomplete,
  ElAutocompleteItem,
  ElAvatar,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCheckbox,
  ElChip,
  ElCommand,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
  ElCountUp,
  ElDatePicker,
  ElDecryptText,
  ElDialog,
  ElDrawer,
  ElEmptyState,
  ElField,
  ElFormError,
  ElInput,
  ElKanban,
  ElKanbanCard,
  ElKeyValue,
  ElKeyValueItem,
  ElLabel,
  ElList,
  ElListItem,
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
  ElMenubar,
  ElNav,
  ElNavHeading,
  ElNavItem,
  ElPagination,
  ElPopover,
  ElPopoverPanel,
  ElPopoverTrigger,
  ElProgress,
  ElRadio,
  ElRadioGroup,
  ElSegmentedButton,
  ElSegmentedButtonItem,
  ElSelect,
  ElSelectItem,
  ElSheet,
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarSection,
  ElSlideToggle,
  ElSlider,
  ElSnackbar,
  ElStat,
  ElTab,
  ElTabContent,
  ElTable,
  ElTableColumn,
  ElTabs,
  ElTextarea,
  ElTimeline,
  ElTimelineItem,
  ElToast,
  ElTooltip,
  ElTree,
  ElTreeItem,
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
const appFont =
  "'Inter', 'Inter Fallback', ui-sans-serif, system-ui, sans-serif";

const imports = [
  ElAccordion,
  ElAccordionContent,
  ElAccordionItem,
  ElAlert,
  ElAutocomplete,
  ElAutocompleteItem,
  ElAvatar,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCheckbox,
  ElChip,
  ElCountUp,
  ElDatePicker,
  ElDecryptText,
  ElEmptyState,
  ElField,
  ElFormError,
  ElInput,
  ElKanban,
  ElKanbanCard,
  ElKeyValue,
  ElKeyValueItem,
  ElLabel,
  ElList,
  ElListItem,
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
  ElNav,
  ElNavHeading,
  ElNavItem,
  ElPagination,
  ElPopover,
  ElPopoverPanel,
  ElPopoverTrigger,
  ElProgress,
  ElRadio,
  ElRadioGroup,
  ElSegmentedButton,
  ElSegmentedButtonItem,
  ElSelect,
  ElSelectItem,
  ElSlideToggle,
  ElSlider,
  ElStat,
  ElTab,
  ElTabContent,
  ElTable,
  ElTableColumn,
  ElTabs,
  ElTextarea,
  ElTimeline,
  ElTimelineItem,
  ElTooltip,
  ElTree,
  ElTreeItem,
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

/** Forms, navigation, data and motion components that the first gallery does not hold. */
const moreGallery = (id: string) => `
  <div style="display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))">
    <el-field label="Customer" description="Search by name or VAT ID.">
      <el-autocomplete value="northwind" ariaLabel="Customer ${id}">
        <el-autocomplete-item value="northwind" label="Northwind Traders">Northwind Traders</el-autocomplete-item>
        <el-autocomplete-item value="fabrikam" label="Fabrikam Ltd">Fabrikam Ltd</el-autocomplete-item>
      </el-autocomplete>
    </el-field>
    <el-field label="Due date">
      <el-date-picker [value]="dueDate" ariaLabel="Due date ${id}" />
    </el-field>
    <el-field label="PO number" error="Ask the customer for their PO number.">
      <el-input value="" />
    </el-field>
    <div style="display:grid;gap:0.375rem">
      <el-label>Late fee</el-label>
      <el-slider [value]="4" [max]="10" showValue />
      <el-form-error>Late fees above 8% need approval.</el-form-error>
    </div>
  </div>

  <div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))">
    <el-nav value="invoices" ariaLabel="Billing ${id}">
      <el-nav-heading>Billing</el-nav-heading>
      <el-nav-item value="invoices" icon="file-text" label="Invoices" />
      <el-nav-item value="credit-notes" icon="receipt" label="Credit notes" />
    </el-nav>
    <el-tree ariaLabel="Exports ${id}">
      <el-tree-item value="2026" label="2026">
        <el-tree-item value="march" label="March-invoices.csv" />
      </el-tree-item>
    </el-tree>
  </div>

  <el-timeline ariaLabel="INV-0318 history ${id}">
    <el-timeline-item title="Invoice sent" time="3 Mar, 09:12">To accounts@northwind.io</el-timeline-item>
    <el-timeline-item title="Reminder sent" time="17 Mar, 09:00">First reminder, 14 days after the due date.</el-timeline-item>
  </el-timeline>

  <el-kanban [columns]="columns" ariaLabel="Collections ${id}">
    <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
  </el-kanban>

  <!-- Inline text components take the font of the text around them, here the section's. -->
  <p style="margin:0;font:500 1.125rem/1.5 var(--el-font-sans)">
    Collected this month: <el-count-up [to]="18240" trigger="mount" />
    · <el-decrypt-text text="Payment received" trigger="mount" [monospace]="false" />
  </p>
`;

const rows = [
  { number: 'INV-0318', customer: 'Northwind Traders', amount: '€4,120.00' },
  { number: 'INV-0319', customer: 'Fabrikam Ltd', amount: '€860.50' },
];

const columns = [
  {
    id: 'due',
    title: 'Due this week',
    cards: [{ id: 'INV-0321', title: 'INV-0321 · Contoso' }],
  },
  {
    id: 'late',
    title: 'Overdue',
    cards: [{ id: 'INV-0297', title: 'INV-0297 · Fabrikam' }],
  },
];

/** Story props: data for the galleries. */
const props = { rows, columns, dueDate: new Date(2026, 2, 31) };

const section = (key: FontKey) => `
  <section
    data-testid="fonts-${key}"
    aria-label="${key} font"
    style="--el-font-sans: ${fonts[key]}; display:grid; gap:1rem; max-width:48rem; padding:1rem; border:1px solid var(--el-color-outline-variant); border-radius:var(--el-radius-sm)"
  >
    ${gallery(key)}
    ${moreGallery(key)}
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
  '.el-autocomplete__field',
  '.el-date-picker__trigger',
  '.el-field__label',
  '.el-field__error',
  '.el-form-error',
  '.el-slider__value',
  '.el-nav-item__label',
  '.el-tree-item__label',
  '.el-timeline-item__title',
  '.el-kanban__title',
  '.el-count-up',
  '.el-decrypt-text',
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
    '.el-button, .el-chip, .el-tabs__tab, .el-segmented-button-item, .el-input__field, .el-select__trigger, .el-date-picker__trigger, .el-autocomplete__field',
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
    props,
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

/**
 * Menus, popovers, tooltips and the select and date picker panels, open. Some
 * of them render at the end of `body`, so they read the font from `:root`, as
 * an app sets it. The story sets the serif there while it runs.
 */
export const Overlays: Story = {
  render: () => ({
    props,
    moduleMetadata: { imports },
    template: `
      <div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-start;min-height:26rem">
        <el-menu ariaLabel="Invoice actions">
          <el-button elMenuTrigger variant="secondary">Invoice actions</el-button>
          <el-menu-panel>
            <el-menu-item icon="download" shortcut="Ctrl+D">Download PDF</el-menu-item>
            <el-menu-item icon="send">Send reminder</el-menu-item>
          </el-menu-panel>
        </el-menu>
        <el-popover>
          <el-button elPopoverTrigger variant="secondary">Payment terms</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Net 14</span>
            <p style="margin:0">Due 14 days after the invoice date.</p>
          </el-popover-panel>
        </el-popover>
        <el-button variant="outline" elTooltip="Exports the 184 invoices of March" elTooltipDelay="0">Export</el-button>
        <div style="width:14rem"><el-select value="eur" ariaLabel="Currency">
          <el-select-item value="eur" label="Euro (EUR)">Euro (EUR)</el-select-item>
          <el-select-item value="gbp" label="Pound (GBP)">Pound (GBP)</el-select-item>
        </el-select></div>
        <div style="width:16rem"><el-date-picker [value]="dueDate" ariaLabel="Due date" /></div>
      </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const root = document.documentElement;
    const before = root.style.getPropertyValue('--el-font-sans');
    root.style.setProperty('--el-font-sans', fonts.serif);
    const expected = firstFamily(fonts.serif);
    const family = (el: Element | null) =>
      firstFamily(getComputedStyle(el!).fontFamily);
    const open = async (selector: string) => {
      await waitFor(() =>
        expect(document.querySelector(selector)).not.toBeNull(),
      );
      return document.querySelector<HTMLElement>(selector)!;
    };
    try {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Invoice actions' }),
      );
      await expect(family(await open('[role="menuitem"]'))).toBe(expected);
      await userEvent.keyboard('{Escape}');

      await userEvent.click(
        canvas.getByRole('button', { name: 'Payment terms' }),
      );
      await expect(family(await open('.el-popover-panel'))).toBe(expected);
      await userEvent.keyboard('{Escape}');

      await userEvent.hover(canvas.getByRole('button', { name: 'Export' }));
      await expect(family(await open('.el-tooltip-bubble'))).toBe(expected);
      await userEvent.unhover(canvas.getByRole('button', { name: 'Export' }));

      await userEvent.click(
        canvasElement.querySelector<HTMLElement>('.el-select__trigger')!,
      );
      await expect(family(await open('[role="option"]'))).toBe(expected);
      await userEvent.keyboard('{Escape}');

      await userEvent.click(
        canvasElement.querySelector<HTMLElement>('.el-date-picker__trigger')!,
      );
      const panel = await open('.el-date-picker__panel');
      await waitFor(() => expect(panel.querySelector('button')).not.toBeNull());
      await expect(family(panel.querySelector('button'))).toBe(expected);
    } finally {
      if (before) {
        root.style.setProperty('--el-font-sans', before);
      } else {
        root.style.removeProperty('--el-font-sans');
      }
    }
  },
};

const panelImports = [
  ElButton,
  ElCommand,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
  ElDialog,
  ElDrawer,
  ElSheet,
  ElSnackbar,
  ElToast,
];

/**
 * Dialog, sheet, drawer, snackbar, toast and command palette. Dialog, sheet,
 * drawer and snackbar open on top of the page, so the play test opens them one
 * at a time. They render where they are placed, so the section's token reaches
 * them. The command shortcut reads `--el-font-mono`, set here too.
 */
const panels = (key: FontKey) => `
  <section
    data-testid="panels-${key}"
    aria-label="${key} font, panels"
    style="--el-font-sans: ${fonts[key]}; --el-font-mono: ${fonts.mono}; display:grid; gap:1rem; align-content:start; max-width:40rem; min-height:30rem"
  >
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
      <el-button variant="secondary" (click)="panel = 'dialog'">Dialog</el-button>
      <el-button variant="secondary" (click)="panel = 'sheet'">Sheet</el-button>
      <el-button variant="secondary" (click)="panel = 'drawer'">Drawer</el-button>
      <el-button variant="secondary" (click)="panel = 'snackbar'">Snackbar</el-button>
    </div>
    <el-command ariaLabel="Invoice commands">
      <el-command-group heading="Invoices">
        <el-command-item value="new">New invoice <span elCommandShortcut>Ctrl+N</span></el-command-item>
        <el-command-item value="remind">Send payment reminder</el-command-item>
      </el-command-group>
    </el-command>
    <el-toast color="success" title="Invoice sent">INV-2041 went to accounts&#64;northwind.io.</el-toast>

    <el-dialog title="Void invoice INV-2041?" size="sm" [animated]="false" [open]="panel === 'dialog'" (openChange)="$event || (panel = '')">
      <div elDialogContent>The customer keeps the PDF, but the amount no longer counts as owed.</div>
      <div elDialogFooter><el-button variant="secondary">Keep invoice</el-button><el-button>Void invoice</el-button></div>
    </el-dialog>
    <el-sheet title="Filter invoices" [animated]="false" [open]="panel === 'sheet'" (openChange)="$event || (panel = '')">
      <div elSheetContent>Status, customer and due date.</div>
      <div elSheetFooter><el-button>Show 38 invoices</el-button></div>
    </el-sheet>
    <el-drawer title="Customer: Northwind Traders" [animated]="false" [open]="panel === 'drawer'" (openChange)="$event || (panel = '')">
      <div elDrawerContent>12 invoices, 2 overdue. Pays by bank transfer.</div>
      <div elDrawerFooter><el-button>Open customer</el-button></div>
    </el-drawer>
    <el-snackbar message="3 invoices archived" action="Undo" [duration]="0" [animated]="false" [open]="panel === 'snackbar'" (openChange)="$event || (panel = '')" />
  </section>`;

const panelText = [
  '.el-command__input',
  '.el-command-group__heading',
  '.el-command-item',
  '.el-toast__title',
  '.el-toast__message',
];

/** Each panel's own text, read once it is open. */
const openPanels = [
  {
    button: 'Dialog',
    shown: 'dialog[open]',
    close: '.el-dialog__close',
    text: [
      '.el-dialog__title',
      '.el-dialog__content',
      '.el-dialog__footer .el-button',
    ],
  },
  {
    button: 'Sheet',
    shown: '.el-sheet',
    close: '.el-sheet__close',
    text: [
      '.el-sheet__title',
      '.el-sheet__content',
      '.el-sheet__footer .el-button',
    ],
  },
  {
    button: 'Drawer',
    shown: '.el-drawer',
    close: '.el-drawer__close',
    text: [
      '.el-drawer__title',
      '.el-drawer__content',
      '.el-drawer__footer .el-button',
    ],
  },
  {
    button: 'Snackbar',
    shown: '.el-snackbar__message',
    close: '.el-snackbar__close',
    text: ['.el-snackbar__message', '.el-snackbar__action'],
  },
];

async function expectSelectorsFollow(
  root: HTMLElement,
  selectors: string[],
  expected: string,
) {
  for (const selector of selectors) {
    const elements = Array.from(root.querySelectorAll<HTMLElement>(selector));
    await expect(elements.length, `${selector} rendered`).toBeGreaterThan(0);
    for (const el of elements) {
      await expect(
        firstFamily(getComputedStyle(el).fontFamily),
        `${selector} font`,
      ).toBe(expected);
      await expect(
        el.scrollHeight,
        `${selector} text fits`,
      ).toBeLessThanOrEqual(el.clientHeight + 1);
    }
  }
}

const panelsStory = (key: FontKey): Story => ({
  render: () => ({
    props: { panel: '' },
    moduleMetadata: { imports: panelImports },
    template: panels(key),
  }),
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const root = canvas.getByTestId(`panels-${key}`);
    const expected = firstFamily(fonts[key]);
    await document.fonts.ready;
    await expectSelectorsFollow(root, panelText, expected);
    // The shortcut hint is set in the code font, and follows that token.
    await expectSelectorsFollow(
      root,
      ['.el-command-item__shortcut'],
      firstFamily(fonts.mono),
    );

    for (const { button, shown, close, text } of openPanels) {
      await userEvent.click(canvas.getByRole('button', { name: button }));
      await waitFor(() => expect(root.querySelector(shown)).not.toBeNull());
      await expectSelectorsFollow(root, text, expected);
      await userEvent.click(
        root.querySelector<HTMLElement>(`${close} button`)!,
      );
      await waitFor(() => expect(root.querySelector(shown)).toBeNull());
    }
  },
});

export const PanelsSerif: Story = panelsStory('serif');
export const PanelsWide: Story = panelsStory('wide');
export const PanelsMonospace: Story = panelsStory('mono');

const layoutImports = [
  ElButton,
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
  ElMenubar,
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarSection,
];

/** Sidebar and menubar take the whole layout, so each font gets its own story. */
const layout = (key: FontKey) => `
  <div
    data-testid="layout-${key}"
    aria-label="${key} font, layout"
    style="--el-font-sans: ${fonts[key]}"
  >
    <el-sidebar-layout [breakpoint]="0" style="--el-sidebar-height: 24rem">
      <el-sidebar ariaLabel="Billing menu">
        <button elSidebarHeader elSidebarItem sublabel="Team plan">Northwind Traders</button>
        <el-sidebar-group label="Billing">
          <a elSidebarItem href="#invoices" icon="receipt" active>Outstanding invoices</a>
          <a elSidebarItem href="#customers" icon="users">Customers</a>
          <el-sidebar-section label="Reports" icon="chart-line">
            <a elSidebarItem href="#tax">Tax by country</a>
          </el-sidebar-section>
        </el-sidebar-group>
      </el-sidebar>
      <main style="padding:1rem">
        <el-menubar ariaLabel="Invoice editor">
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
            <el-menu-panel><el-menu-item>Download PDF</el-menu-item></el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">Payments</el-button>
            <el-menu-panel><el-menu-item>Record payment</el-menu-item></el-menu-panel>
          </el-menu>
        </el-menubar>
      </main>
    </el-sidebar-layout>
  </div>`;

const layoutText = [
  '.el-sidebar-item__label',
  '.el-sidebar-item__sublabel',
  '.el-sidebar-group__label',
  '.el-menubar .el-button',
];

const layoutStory = (key: FontKey): Story => ({
  parameters: { layout: 'fullscreen' },
  render: () => ({
    moduleMetadata: { imports: layoutImports },
    template: layout(key),
  }),
  play: async ({ canvasElement }) => {
    const root = within(canvasElement).getByTestId(`layout-${key}`);
    await document.fonts.ready;
    await expectSelectorsFollow(root, layoutText, firstFamily(fonts[key]));
  },
});

export const LayoutSerif: Story = layoutStory('serif');
export const LayoutWide: Story = layoutStory('wide');
export const LayoutMonospace: Story = layoutStory('mono');
