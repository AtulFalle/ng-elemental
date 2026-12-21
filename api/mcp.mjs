// packages/mcp/src/vercel-handler.ts
import { createMcpHandler } from "@modelcontextprotocol/server";

// packages/mcp/src/lib/server.ts
import { McpServer } from "@modelcontextprotocol/server";

// packages/cli/src/lib/add.ts
import { copyFileSync, existsSync as existsSync3, mkdirSync as mkdirSync2, readdirSync } from "node:fs";
import { join as join3 } from "node:path";

// packages/cli/src/lib/component-registry.ts
var REGISTRY_FORBIDDEN_FILENAME_PARTS = [
  ".stories.",
  ".story-host."
];
var COMPONENT_REGISTRY = [
  {
    name: "icon",
    assetGlobs: [
      "icon.{ts,html,scss}",
      "icon-data.ts",
      "icon-from-svg.ts",
      "icons.ts",
      "font-awesome.ts",
      "fontawesome.scss"
    ],
    requiredBasenames: ["icon", "icon-data", "icon-from-svg", "icons", "font-awesome"],
    requiredFiles: ["fontawesome.scss"]
  },
  {
    name: "button",
    assetGlobs: ["button.{ts,html,scss}"],
    requiredBasenames: ["button"]
  },
  {
    name: "label",
    assetGlobs: ["label.{ts,html,scss}"],
    requiredBasenames: ["label"]
  },
  {
    name: "form-error",
    assetGlobs: ["form-error.{ts,html,scss}"],
    requiredBasenames: ["form-error"]
  },
  {
    name: "input",
    assetGlobs: ["input.{ts,html,scss}"],
    requiredBasenames: ["input"]
  },
  {
    name: "textarea",
    assetGlobs: ["textarea.{ts,html,scss}"],
    requiredBasenames: ["textarea"]
  },
  {
    name: "checkbox",
    assetGlobs: ["checkbox.{ts,html,scss}"],
    requiredBasenames: ["checkbox"]
  },
  {
    name: "slide-toggle",
    assetGlobs: ["slide-toggle.{ts,html,scss}"],
    requiredBasenames: ["slide-toggle"]
  },
  {
    name: "radio",
    assetGlobs: [
      "radio.{ts,html,scss}",
      "radio-group.{ts,html,scss}",
      "radio.token.ts"
    ],
    requiredBasenames: ["radio", "radio-group", "radio.token"]
  },
  {
    name: "select",
    assetGlobs: [
      "select.{ts,html,scss}",
      "select-item.{ts,html,scss}",
      "select-group.{ts,html,scss}",
      "select-value.ts",
      "select.token.ts"
    ],
    requiredBasenames: [
      "select",
      "select-item",
      "select-group",
      "select-value",
      "select.token"
    ]
  },
  {
    name: "autocomplete",
    assetGlobs: [
      "autocomplete.{ts,html,scss}",
      "autocomplete-item.{ts,html,scss}",
      "autocomplete-empty.ts",
      "autocomplete-loading.ts",
      "autocomplete.token.ts"
    ],
    requiredBasenames: [
      "autocomplete",
      "autocomplete-item",
      "autocomplete-empty",
      "autocomplete-loading",
      "autocomplete.token"
    ]
  },
  {
    name: "chip",
    assetGlobs: ["chip.{ts,html,scss}"],
    requiredBasenames: ["chip"]
  },
  {
    name: "filter-bar",
    assetGlobs: ["filter-bar.{ts,html,scss}"],
    requiredBasenames: ["filter-bar"]
  },
  {
    name: "badge",
    assetGlobs: ["badge.{ts,html,scss}"],
    requiredBasenames: ["badge"]
  },
  {
    name: "progress",
    assetGlobs: [
      "progress.{ts,html,scss}",
      "progress-circle.{ts,html,scss}",
      "progress-utils.ts"
    ],
    requiredBasenames: ["progress", "progress-circle", "progress-utils"]
  },
  {
    name: "slider",
    assetGlobs: ["slider.{ts,html,scss}", "slider-utils.ts"],
    requiredBasenames: ["slider", "slider-utils"]
  },
  {
    name: "carousel",
    assetGlobs: [
      "carousel.{ts,html,scss}",
      "carousel-slide.{ts,html,scss}",
      "carousel.token.ts",
      "carousel-utils.ts"
    ],
    requiredBasenames: [
      "carousel",
      "carousel-slide",
      "carousel.token",
      "carousel-utils"
    ]
  },
  {
    name: "avatar",
    assetGlobs: ["avatar.{ts,html,scss}"],
    requiredBasenames: ["avatar"]
  },
  {
    name: "initials",
    assetGlobs: ["initials.ts"],
    requiredBasenames: ["initials"]
  },
  {
    name: "user-profile",
    assetGlobs: ["user-profile.{ts,html,scss}"],
    requiredBasenames: ["user-profile"]
  },
  {
    name: "key-value",
    assetGlobs: ["key-value.{ts,scss}", "key-value-item.{ts,html,scss}"],
    requiredBasenames: ["key-value", "key-value-item"]
  },
  {
    name: "card",
    assetGlobs: ["card.{ts,html,scss}"],
    requiredBasenames: ["card"]
  },
  {
    name: "stat",
    assetGlobs: ["stat.{ts,html,scss}"],
    requiredBasenames: ["stat"]
  },
  {
    name: "container",
    assetGlobs: ["container.{ts,html,scss}"],
    requiredBasenames: ["container"]
  },
  {
    name: "stack",
    assetGlobs: ["stack.{ts,html,scss}"],
    requiredBasenames: ["stack"]
  },
  {
    name: "grid",
    assetGlobs: ["grid.{ts,html,scss}"],
    requiredBasenames: ["grid"]
  },
  {
    name: "masonry",
    assetGlobs: ["masonry.{ts,html,scss}"],
    requiredBasenames: ["masonry"]
  },
  {
    name: "aspect-ratio",
    assetGlobs: ["aspect-ratio.{ts,html,scss}"],
    requiredBasenames: ["aspect-ratio"]
  },
  {
    name: "image",
    assetGlobs: ["image.{ts,html,scss}"],
    requiredBasenames: ["image"]
  },
  {
    name: "scroll-area",
    assetGlobs: ["scroll-area.{ts,html,scss}"],
    requiredBasenames: ["scroll-area"]
  },
  {
    name: "separator",
    assetGlobs: ["separator.{ts,scss}"],
    requiredBasenames: ["separator"]
  },
  {
    name: "resizable",
    assetGlobs: [
      "resizable.{ts,html,scss}",
      "resizable-panel.{ts,html,scss}",
      "resizable-handle.{ts,html,scss}",
      "resizable.token.ts",
      "resizable-utils.ts"
    ],
    requiredBasenames: [
      "resizable",
      "resizable-panel",
      "resizable-handle",
      "resizable.token",
      "resizable-utils"
    ]
  },
  {
    name: "list",
    assetGlobs: [
      "list.{ts,html,scss}",
      "list-item.{ts,html,scss}",
      "list-item-def.ts",
      "list-virtual.ts"
    ],
    requiredBasenames: ["list", "list-item", "list-item-def", "list-virtual"]
  },
  {
    name: "tree",
    assetGlobs: [
      "tree.{ts,html,scss}",
      "tree-item.{ts,html,scss}",
      "tree-node-def.ts",
      "tree.token.ts",
      "tree-utils.ts",
      "tree-virtual.ts"
    ],
    requiredBasenames: [
      "tree",
      "tree-item",
      "tree-node-def",
      "tree.token",
      "tree-utils",
      "tree-virtual"
    ]
  },
  {
    name: "sortable-list",
    assetGlobs: [
      "sortable-list.{ts,html,scss}",
      "sortable-item-def.ts",
      "sortable-list-utils.ts",
      "sortable-group.ts"
    ],
    requiredBasenames: [
      "sortable-list",
      "sortable-item-def",
      "sortable-list-utils",
      "sortable-group"
    ]
  },
  {
    name: "kanban",
    assetGlobs: ["kanban.{ts,html,scss}", "kanban-card-def.ts"],
    requiredBasenames: ["kanban", "kanban-card-def"]
  },
  {
    name: "timeline",
    assetGlobs: ["timeline.{ts,scss}", "timeline-item.{ts,html,scss}"],
    requiredBasenames: ["timeline", "timeline-item"]
  },
  {
    name: "infinite-scroll",
    assetGlobs: ["infinite-scroll.ts"],
    requiredBasenames: ["infinite-scroll"]
  },
  {
    name: "attachment",
    assetGlobs: [
      "attachment.{ts,html,scss}",
      "attachment-media.{ts,html,scss}",
      "attachment-content.{ts,html,scss}",
      "attachment-title.{ts,html,scss}",
      "attachment-description.{ts,html,scss}",
      "attachment-actions.{ts,html,scss}",
      "attachment-action.{ts,html,scss}",
      "attachment-group.{ts,html,scss}",
      "attachment.token.ts"
    ],
    requiredBasenames: [
      "attachment",
      "attachment-media",
      "attachment-content",
      "attachment-title",
      "attachment-description",
      "attachment-actions",
      "attachment-action",
      "attachment-group",
      "attachment.token"
    ]
  },
  {
    name: "file-upload",
    assetGlobs: [
      "file-upload.{ts,html,scss}",
      "file-upload-utils.ts"
    ],
    requiredBasenames: ["file-upload", "file-upload-utils"]
  },
  {
    name: "table",
    assetGlobs: [
      "table.{ts,html,scss}",
      "table-column.ts",
      "table-header.ts",
      "table-cell-def.ts",
      "table-expand.ts",
      "table-virtual.ts",
      "table.token.ts"
    ],
    requiredBasenames: [
      "table",
      "table-column",
      "table-header",
      "table-cell-def",
      "table-expand",
      "table-virtual",
      "table.token"
    ]
  },
  {
    name: "column-selector",
    assetGlobs: ["column-selector.{ts,html,scss}"],
    requiredBasenames: ["column-selector"]
  },
  {
    name: "pagination",
    assetGlobs: ["pagination.{ts,html,scss}", "pagination-utils.ts"],
    requiredBasenames: ["pagination", "pagination-utils"]
  },
  {
    name: "skeleton",
    assetGlobs: [
      "skeleton.{ts,html,scss}",
      "skeleton-cover.{ts,scss}",
      "skeleton-target.ts"
    ],
    requiredBasenames: ["skeleton", "skeleton-cover", "skeleton-target"]
  },
  {
    name: "breadcrumb",
    assetGlobs: [
      "breadcrumb.{ts,html,scss}",
      "breadcrumb-item.{ts,html,scss}"
    ],
    requiredBasenames: ["breadcrumb", "breadcrumb-item"]
  },
  {
    name: "tooltip",
    assetGlobs: ["tooltip.ts", "tooltip-bubble.{ts,html,scss}"],
    requiredBasenames: ["tooltip", "tooltip-bubble"]
  },
  {
    name: "menu",
    assetGlobs: [
      "menu.{ts,html,scss}",
      "menu-trigger.ts",
      "menu-panel.{ts,html,scss}",
      "menu-item.{ts,html,scss}",
      "menu-separator.ts",
      "menu-label.ts",
      "menu-position.ts",
      "menu.token.ts"
    ],
    requiredBasenames: [
      "menu",
      "menu-trigger",
      "menu-panel",
      "menu-item",
      "menu-separator",
      "menu-label",
      "menu-position",
      "menu.token"
    ]
  },
  {
    name: "menubar",
    sourceDir: "packages/ui/src/lib/menubar",
    assetGlobs: ["menubar.{ts,html,scss}"],
    requiredBasenames: ["menubar"]
  },
  {
    name: "command",
    assetGlobs: [
      "command.{ts,html,scss}",
      "command-item.{ts,html,scss}",
      "command-group.{ts,html,scss}",
      "command-empty.ts",
      "command-shortcut.ts",
      "command.token.ts"
    ],
    requiredBasenames: [
      "command",
      "command-item",
      "command-group",
      "command-empty",
      "command-shortcut",
      "command.token"
    ]
  },
  {
    name: "popover",
    assetGlobs: [
      "popover.{ts,html,scss}",
      "popover-trigger.ts",
      "popover-panel.{ts,html,scss}",
      "popover-close.ts",
      "popover-position.ts",
      "popover.token.ts"
    ],
    requiredBasenames: [
      "popover",
      "popover-trigger",
      "popover-panel",
      "popover-close",
      "popover-position",
      "popover.token"
    ]
  },
  {
    name: "hover-card",
    assetGlobs: ["hover-card.ts", "hover-card-panel.{ts,scss}"],
    requiredBasenames: ["hover-card", "hover-card-panel"]
  },
  {
    name: "dialog",
    assetGlobs: [
      "dialog.{ts,html,scss}",
      "dialog-close.ts",
      "dialog.token.ts",
      "dialog-ref.ts",
      "dialog.service.ts",
      "dialog-outlet.ts"
    ],
    requiredBasenames: [
      "dialog",
      "dialog-close",
      "dialog.token",
      "dialog-ref",
      "dialog.service",
      "dialog-outlet"
    ]
  },
  {
    name: "alert",
    assetGlobs: ["alert.{ts,html,scss}"],
    requiredBasenames: ["alert"]
  },
  {
    name: "toast",
    assetGlobs: [
      "toast.{ts,html,scss}",
      "toaster.{ts,html,scss}",
      "toast.service.ts"
    ],
    requiredBasenames: ["toast", "toaster", "toast.service"]
  },
  {
    name: "empty-state",
    assetGlobs: ["empty-state.{ts,html,scss}"],
    requiredBasenames: ["empty-state"]
  },
  {
    name: "snackbar",
    assetGlobs: [
      "snackbar.{ts,html,scss}",
      "snackbar.service.ts",
      "snackbar-ref.ts"
    ],
    requiredBasenames: ["snackbar", "snackbar.service", "snackbar-ref"]
  },
  {
    name: "sheet",
    assetGlobs: [
      "sheet.{ts,html,scss}",
      "sheet-close.ts",
      "sheet.token.ts",
      "sheet-ref.ts",
      "sheet.service.ts",
      "sheet-outlet.ts"
    ],
    requiredBasenames: [
      "sheet",
      "sheet-close",
      "sheet.token",
      "sheet-ref",
      "sheet.service",
      "sheet-outlet"
    ]
  },
  {
    name: "drawer",
    assetGlobs: [
      "drawer.{ts,html,scss}",
      "drawer-close.ts",
      "drawer.token.ts",
      "drawer-ref.ts",
      "drawer.service.ts",
      "drawer-outlet.ts"
    ],
    requiredBasenames: [
      "drawer",
      "drawer-close",
      "drawer.token",
      "drawer-ref",
      "drawer.service",
      "drawer-outlet"
    ]
  },
  {
    name: "tabs",
    assetGlobs: [
      "tabs.{ts,html,scss}",
      "tab.{ts,html,scss}",
      "tab-content.ts",
      "tab-label.ts"
    ],
    requiredBasenames: ["tabs", "tab", "tab-content", "tab-label"]
  },
  {
    name: "stepper",
    assetGlobs: [
      "stepper.{ts,html,scss}",
      "step.{ts,html,scss}",
      "step-content.ts",
      "step-label.ts"
    ],
    requiredBasenames: ["stepper", "step", "step-content", "step-label"]
  },
  {
    name: "accordion",
    assetGlobs: [
      "accordion.{ts,html,scss}",
      "accordion-item.{ts,html,scss}",
      "accordion-title.ts",
      "accordion-subtitle.ts",
      "accordion-content.ts",
      "accordion.token.ts"
    ],
    requiredBasenames: [
      "accordion",
      "accordion-item",
      "accordion-title",
      "accordion-subtitle",
      "accordion-content",
      "accordion.token"
    ]
  },
  {
    name: "navigation",
    assetGlobs: [
      "navigation.{ts,html,scss}",
      "navigation-item.{ts,html,scss}",
      "navigation-heading.{ts,html,scss}",
      "navigation.token.ts"
    ],
    requiredBasenames: [
      "navigation",
      "navigation-item",
      "navigation-heading",
      "navigation.token"
    ]
  },
  {
    name: "sidebar",
    assetGlobs: [
      "sidebar.{ts,html,scss}",
      "sidebar-layout.{ts,html,scss}",
      "sidebar-group.{ts,html,scss}",
      "sidebar-section.{ts,html,scss}",
      "sidebar-item.{ts,html,scss}",
      "sidebar-trigger.{ts,html,scss}",
      "sidebar.token.ts"
    ],
    requiredBasenames: [
      "sidebar",
      "sidebar-layout",
      "sidebar-group",
      "sidebar-section",
      "sidebar-item",
      "sidebar-trigger",
      "sidebar.token"
    ]
  },
  {
    name: "segmented-button",
    assetGlobs: [
      "segmented-button.{ts,html,scss}",
      "segmented-button-item.{ts,html,scss}",
      "segmented-button.token.ts"
    ],
    requiredBasenames: [
      "segmented-button",
      "segmented-button-item",
      "segmented-button.token"
    ]
  },
  {
    name: "datepicker",
    assetGlobs: [
      "date.ts",
      "calendar.{ts,html,scss}",
      "clock.{ts,html,scss}",
      "date-fields.{ts,html,scss}",
      "date-picker.{ts,html,scss}",
      "date-range-picker.{ts,html,scss}"
    ],
    requiredBasenames: [
      "date",
      "calendar",
      "clock",
      "date-fields",
      "date-picker",
      "date-range-picker"
    ]
  },
  {
    name: "spotlight",
    assetGlobs: ["spotlight.ts", "spotlight-layer.{ts,scss}"],
    requiredBasenames: ["spotlight", "spotlight-layer"]
  },
  {
    name: "tilt",
    assetGlobs: ["tilt.ts", "tilt-glare.{ts,scss}"],
    requiredBasenames: ["tilt", "tilt-glare"]
  },
  {
    name: "motion",
    assetGlobs: [
      "motion.ts",
      "reduced-motion.ts",
      "in-viewport.ts",
      "raf-loop.ts",
      "leave.ts",
      "split-text.ts",
      "selection-indicator.ts"
    ],
    requiredBasenames: [
      "motion",
      "reduced-motion",
      "in-viewport",
      "raf-loop",
      "leave",
      "split-text",
      "selection-indicator"
    ]
  },
  {
    name: "split-text",
    assetGlobs: ["split-text.{ts,html,scss}"],
    requiredBasenames: ["split-text"]
  },
  {
    name: "marquee",
    assetGlobs: ["marquee.{ts,html,scss}"],
    requiredBasenames: ["marquee"]
  },
  {
    name: "decrypt-text",
    assetGlobs: ["decrypt-text.{ts,html,scss}"],
    requiredBasenames: ["decrypt-text"]
  },
  {
    name: "background",
    assetGlobs: ["background.{ts,html,scss}", "background-particles.ts"],
    requiredBasenames: ["background", "background-particles"]
  },
  {
    name: "shiny-text",
    assetGlobs: ["shiny-text.{ts,scss}"],
    requiredBasenames: ["shiny-text"]
  },
  {
    name: "reveal",
    assetGlobs: ["reveal.ts"],
    requiredBasenames: ["reveal"]
  },
  {
    name: "magnet",
    assetGlobs: ["magnet.ts"],
    requiredBasenames: ["magnet"]
  },
  {
    name: "click-spark",
    assetGlobs: ["click-spark.ts"],
    requiredBasenames: ["click-spark"]
  },
  {
    name: "count-up",
    assetGlobs: ["count-up.{ts,html,scss}"],
    requiredBasenames: ["count-up"]
  },
  {
    name: "animated-list",
    assetGlobs: ["animated-list.{ts,html,scss}"],
    requiredBasenames: ["animated-list"]
  },
  {
    name: "rotating-text",
    assetGlobs: ["rotating-text.{ts,html,scss}"],
    requiredBasenames: ["rotating-text"]
  },
  {
    name: "dock",
    assetGlobs: ["dock.{ts,html,scss}", "dock-item.{ts,html,scss}"],
    requiredBasenames: ["dock", "dock-item"]
  },
  {
    name: "text-type",
    assetGlobs: ["text-type.{ts,html,scss}"],
    requiredBasenames: ["text-type"]
  },
  {
    name: "card-stack",
    assetGlobs: ["card-stack.{ts,html,scss}"],
    requiredBasenames: ["card-stack"]
  },
  {
    name: "border-beam",
    assetGlobs: ["border-beam.{ts,scss}"],
    requiredBasenames: ["border-beam"]
  },
  {
    name: "theme",
    sourceDir: "packages/ui/src/lib/theme",
    assetGlobs: ["theme.ts", "theme.token.ts", "tokens.scss", "typography.scss"],
    requiredBasenames: ["theme", "theme.token"],
    requiredFiles: ["tokens.scss", "typography.scss"]
  }
];
var AVAILABLE_COMPONENTS = COMPONENT_REGISTRY.map(
  (entry) => entry.name
);
function isRegistryFilenameAllowed(filename) {
  return !REGISTRY_FORBIDDEN_FILENAME_PARTS.some((part) => filename.includes(part));
}

// packages/cli/src/lib/catalog.ts
var FONT_AWESOME = "@fortawesome/fontawesome-free";
var COMPONENT_CATALOG = [
  {
    name: "icon",
    kind: "component",
    title: "Icon",
    description: "Draws an icon as inline SVG in the text colour, from an icon object or by registered name. Font Awesome 6 names work with provideElFontAwesome().",
    keywords: ["icon", "svg", "font awesome", "glyph", "chevron", "check", "close"],
    selectors: ["el-icon"],
    classNames: ["ElIcon"],
    usage: '<el-icon name="check" />',
    registryDependencies: [],
    npmDependencies: [FONT_AWESOME],
    docsPath: "/components/icon",
    category: "components"
  },
  {
    name: "button",
    kind: "component",
    title: "Button",
    description: "Action button with primary, secondary, outline, ghost, destructive, and icon variants plus optional icons.",
    keywords: [
      "button",
      "action",
      "cta",
      "submit",
      "outline",
      "destructive"
    ],
    selectors: ["el-button"],
    classNames: ["ElButton"],
    usage: '<el-button variant="primary" iconStart="plus">Add item</el-button>',
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/button",
    category: "components"
  },
  {
    name: "label",
    kind: "component",
    title: "Label",
    description: "Accessible form label. Pair with a control via htmlFor / inputId.",
    keywords: ["label", "form", "htmlFor"],
    selectors: ["el-label"],
    classNames: ["ElLabel"],
    usage: '<el-label htmlFor="email" variant="default">Email</el-label>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/label",
    category: "components"
  },
  {
    name: "form-error",
    kind: "component",
    title: "Form Error",
    description: "Presentational validation message for form fields.",
    keywords: ["error", "validation", "invalid", "form"],
    selectors: ["el-form-error"],
    classNames: ["ElFormError"],
    usage: `<el-label htmlFor="email" required>Email</el-label>
<el-input inputId="email" [(value)]="email" [error]="invalid" />
@if (invalid) {
  <el-form-error id="email-err">Email is required</el-form-error>
}`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/form-error",
    category: "components"
  },
  {
    name: "input",
    kind: "component",
    title: "Input",
    description: "Text field with types, prefix/suffix slots, error state, and optional mask.",
    keywords: ["input", "text field", "textbox", "email", "password"],
    selectors: ["el-input"],
    classNames: ["ElInput"],
    usage: '<el-input [(value)]="email" type="email" placeholder="you@example.com" inputId="email" />',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/input",
    category: "components"
  },
  {
    name: "textarea",
    kind: "component",
    title: "Textarea",
    description: "Multi-line text field with autosize between min/max rows, character counter, and error state.",
    keywords: ["textarea", "multiline", "text area", "comment", "message", "notes", "autosize"],
    selectors: ["el-textarea"],
    classNames: ["ElTextarea"],
    usage: '<el-textarea [(value)]="notes" inputId="notes" autosize rows="3" maxRows="8" maxLength="500" showCount />',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/textarea",
    category: "components"
  },
  {
    name: "checkbox",
    kind: "component",
    title: "Checkbox",
    description: "Labeled checkbox with checked, indeterminate, and required states.",
    keywords: ["checkbox", "tick", "boolean", "agree"],
    selectors: ["el-checkbox"],
    classNames: ["ElCheckbox"],
    usage: `<el-checkbox [(checked)]="accepted" inputId="terms">
  Accept terms and conditions
</el-checkbox>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/checkbox",
    category: "components"
  },
  {
    name: "slide-toggle",
    kind: "component",
    title: "Slide Toggle",
    description: "On/off switch with size, label position, and optional track/thumb icons.",
    keywords: ["switch", "toggle", "on off", "settings"],
    selectors: ["el-slide-toggle"],
    classNames: ["ElSlideToggle"],
    usage: `<el-slide-toggle [(checked)]="enabled" inputId="notifications">
  Notifications
</el-slide-toggle>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/slide-toggle",
    category: "components"
  },
  {
    name: "radio",
    kind: "component",
    title: "Radio",
    description: "Single-choice radio group with labeled options.",
    keywords: ["radio", "choice", "option group"],
    selectors: ["el-radio", "el-radio-group"],
    classNames: ["ElRadio", "ElRadioGroup"],
    usage: `<el-radio-group [(value)]="contact" ariaLabel="Contact method">
  <el-radio value="email" inputId="contact-email">Email</el-radio>
  <el-radio value="phone" inputId="contact-phone">Phone</el-radio>
</el-radio-group>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/radio",
    category: "components"
  },
  {
    name: "select",
    kind: "component",
    title: "Select",
    description: "Combobox with custom items, groups, and optional multi-select.",
    keywords: ["select", "dropdown", "combobox", "picker", "listbox"],
    selectors: ["el-select", "el-select-item", "el-select-group"],
    classNames: ["ElSelect", "ElSelectItem", "ElSelectGroup"],
    usage: `<el-select [(value)]="city" placeholder="Choose a city" ariaLabel="City">
  <el-select-item value="pune" label="Pune">Pune</el-select-item>
  <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
</el-select>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/select",
    category: "components"
  },
  {
    name: "autocomplete",
    kind: "component",
    title: "Autocomplete",
    description: "Editable combobox with filtered suggestions, keyboard navigation, and separate query vs value.",
    keywords: [
      "autocomplete",
      "combobox",
      "typeahead",
      "search",
      "filter",
      "suggest"
    ],
    selectors: ["el-autocomplete", "el-autocomplete-item"],
    classNames: ["ElAutocomplete", "ElAutocompleteItem"],
    usage: `<el-autocomplete [(value)]="country" placeholder="Search\u2026" ariaLabel="Country">
  <el-autocomplete-item value="in" label="India">India</el-autocomplete-item>
  <el-autocomplete-item value="jp" label="Japan">Japan</el-autocomplete-item>
</el-autocomplete>`,
    registryDependencies: ["input", "icon"],
    npmDependencies: [],
    docsPath: "/components/autocomplete",
    category: "components"
  },
  {
    name: "chip",
    kind: "component",
    title: "Chip",
    description: "Assist, filter, and suggestion chips with optional color and icons.",
    keywords: ["chip", "tag", "filter"],
    selectors: ["el-chip"],
    classNames: ["ElChip"],
    usage: '<el-chip type="filter" [(selected)]="active">Filter</el-chip>',
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/chip",
    category: "components"
  },
  {
    name: "filter-bar",
    kind: "component",
    title: "Filter Bar",
    description: "Row of filter controls (select, autocomplete, input) with removable chips for applied filters, Clear all, and an announced result summary.",
    keywords: ["filter", "filter bar", "facets", "refine", "active filters", "chips", "toolbar", "search filters"],
    selectors: ["el-filter-bar"],
    classNames: ["ElFilterBar"],
    usage: `<el-filter-bar ariaLabel="Order filters" [(filters)]="filters" summary="24 of 312 orders" (filterRemoved)="onRemoved($event)">
  <el-select [(value)]="status" ariaLabel="Status">\u2026</el-select>
</el-filter-bar>`,
    registryDependencies: ["icon", "button"],
    npmDependencies: [],
    docsPath: "/components/filter-bar",
    category: "components"
  },
  {
    name: "badge",
    kind: "component",
    title: "Badge",
    description: "Notification overlay or inline count pill for unread marks, NEW labels, and filter counts. Not a chip.",
    keywords: [
      "badge",
      "count",
      "notification",
      "dot",
      "unread",
      "pill",
      "indicator"
    ],
    selectors: ["el-badge"],
    classNames: ["ElBadge"],
    usage: `<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-button variant="outline">
  More filters
  <el-badge [count]="3" />
</el-button>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/badge",
    category: "components"
  },
  {
    name: "progress",
    kind: "component",
    title: "Progress",
    description: "Line and circle progress indicators with determinate and indeterminate modes.",
    keywords: ["progress", "spinner", "loading", "percent", "circle"],
    selectors: ["el-progress", "el-progress-circle"],
    classNames: ["ElProgress", "ElProgressCircle"],
    usage: `<el-progress [value]="42" showValue />
<el-progress-circle [value]="72" showValue />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/progress",
    category: "components"
  },
  {
    name: "slider",
    kind: "component",
    title: "Slider",
    description: "Horizontal single or range value picker with step, ticks, and labels.",
    keywords: ["slider", "range", "volume", "input range"],
    selectors: ["el-slider"],
    classNames: ["ElSlider"],
    usage: `<el-slider [(value)]="volume" [min]="0" [max]="100" showValue />
<el-slider range [(start)]="minPrice" [(end)]="maxPrice" [step]="5" showTicks showValue />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/slider",
    category: "components"
  },
  {
    name: "carousel",
    kind: "component",
    title: "Carousel",
    description: "Slide carousel with prev/next, dots, loop, autoplay, peek, and drag.",
    keywords: ["carousel", "slideshow", "gallery", "swiper"],
    selectors: ["el-carousel", "el-carousel-slide"],
    classNames: ["ElCarousel", "ElCarouselSlide"],
    usage: `<el-carousel [(index)]="i" loop ariaLabel="Screenshots">
  <el-carousel-slide>One</el-carousel-slide>
  <el-carousel-slide>Two</el-carousel-slide>
</el-carousel>`,
    registryDependencies: ["icon", "button"],
    npmDependencies: [],
    docsPath: "/components/carousel",
    category: "components"
  },
  {
    name: "avatar",
    kind: "component",
    title: "Avatar",
    description: "Circular image, initials, or icon mark for people and accounts.",
    keywords: ["avatar", "profile", "user", "initials", "photo"],
    selectors: ["el-avatar"],
    classNames: ["ElAvatar"],
    usage: `<el-avatar src="/avatar.jpg" alt="Jane Doe" />
<el-avatar initials="JD" alt="Jane Doe" />
<el-avatar icon="user" alt="Account" />`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/avatar",
    category: "components"
  },
  {
    name: "initials",
    kind: "pipe",
    title: "Initials",
    description: "Uppercase initials from the first and last words of a name.",
    keywords: ["initials", "name", "avatar"],
    selectors: ["elInitials"],
    classNames: ["ElInitialsPipe"],
    usage: `{{ name | elInitials }}`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/user-profile",
    category: "components"
  },
  {
    name: "user-profile",
    kind: "component",
    title: "User Profile",
    description: "User identity with an avatar, name, optional details and projected actions.",
    keywords: ["user", "profile", "avatar", "identity", "contact"],
    selectors: ["el-user-profile"],
    classNames: ["ElUserProfile"],
    usage: `<el-user-profile name="Mara Okafor" subtitle="Engineering manager" email="mara@example.com" />`,
    registryDependencies: ["avatar", "initials"],
    npmDependencies: [],
    docsPath: "/components/user-profile",
    category: "components"
  },
  {
    name: "key-value",
    kind: "component",
    title: "Key-Value",
    description: "Read-only list of labelled values (order details, settings, resource metadata) with horizontal or stacked layout and an optional copy button per value.",
    keywords: ["key value", "description list", "details", "metadata", "properties", "dl", "copy"],
    selectors: ["el-key-value", "el-key-value-item"],
    classNames: ["ElKeyValue", "ElKeyValueItem"],
    usage: `<el-key-value ariaLabel="Order details" divided>
  <el-key-value-item label="Order">#10482</el-key-value-item>
  <el-key-value-item label="Placed">12 Dec 2026, 14:05</el-key-value-item>
  <el-key-value-item label="Tracking number" copyable mono>1Z999AA10123456784</el-key-value-item>
</el-key-value>`,
    registryDependencies: ["button", "icon"],
    npmDependencies: [],
    docsPath: "/components/key-value",
    category: "components"
  },
  {
    name: "card",
    kind: "component",
    title: "Card",
    description: "Presentational card with media, header, content, and footer slots.",
    keywords: ["card", "panel", "tile", "surface"],
    selectors: ["el-card"],
    classNames: ["ElCard"],
    usage: `<el-card appearance="outlined">
  <div elCardHeader>
    <div elCardTitle>Title</div>
    <div elCardDescription>Optional description</div>
  </div>
  <div elCardContent>Body</div>
  <div elCardFooter>Actions</div>
</el-card>
<el-card size="compact">
  <el-icon elCardMedia name="file-lines" />
  <div elCardHeader>report.pdf</div>
  <div elCardContent>2.4 MB</div>
  <div elCardFooter>\u2026</div>
</el-card>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/card",
    category: "components"
  },
  {
    name: "stat",
    kind: "component",
    title: "Stat",
    description: "Single metric with label, value, signed delta coloured by whether the change is good, and slots for a sparkline and an action.",
    keywords: ["stat", "stats", "metric", "kpi", "dashboard", "delta", "trend", "sparkline"],
    selectors: ["el-stat"],
    classNames: ["ElStat"],
    usage: `<el-stat label="Monthly revenue" value="$48,210" delta="+12.4%" deltaLabel="vs November" />
<el-stat label="p95 latency" value="182 ms" delta="-38 ms" invertTrend appearance="outlined" />`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/stat",
    category: "components"
  },
  {
    name: "container",
    kind: "component",
    title: "Container",
    description: "Centered layout container with a max width.",
    keywords: ["container", "layout", "page width", "wrapper"],
    selectors: ["el-container"],
    classNames: ["ElContainer"],
    usage: '<el-container size="lg">Page content</el-container>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/container",
    category: "layout"
  },
  {
    name: "stack",
    kind: "component",
    title: "Stack",
    description: "Vertical or horizontal stack with gap tokens.",
    keywords: ["stack", "flex", "layout", "column", "row", "gap"],
    selectors: ["el-stack"],
    classNames: ["ElStack"],
    usage: `<el-stack gap="4">
  <div>One</div>
  <div>Two</div>
</el-stack>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/stack",
    category: "layout"
  },
  {
    name: "grid",
    kind: "component",
    title: "Grid",
    description: "Responsive CSS grid with column and gap controls.",
    keywords: ["grid", "layout", "columns", "tiles"],
    selectors: ["el-grid"],
    classNames: ["ElGrid"],
    usage: `<el-grid [columns]="3" gap="4">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</el-grid>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/grid",
    category: "layout"
  },
  {
    name: "masonry",
    kind: "component",
    title: "Masonry",
    description: "Columns of uneven-height items packed without gaps (cards, notes, image tiles). Keeps DOM order, re-packs when items resize, fixed columns or minColumnWidth.",
    keywords: ["masonry", "pinterest", "waterfall", "layout", "columns", "cards", "tiles", "gallery"],
    selectors: ["el-masonry"],
    classNames: ["ElMasonry"],
    usage: `<el-masonry minColumnWidth="16rem" gap="4">
  @for (note of notes; track note.id) {
    <el-card>{{ note.text }}</el-card>
  }
</el-masonry>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/masonry",
    category: "layout"
  },
  {
    name: "aspect-ratio",
    kind: "component",
    title: "Aspect Ratio",
    description: "Locks child content to a width/height ratio.",
    keywords: ["aspect ratio", "16/9", "media", "layout"],
    selectors: ["el-aspect-ratio"],
    classNames: ["ElAspectRatio"],
    usage: `<el-aspect-ratio ratio="16/9">
  <img src="/cover.jpg" alt="" style="width: 100%; height: 100%; object-fit: cover" />
</el-aspect-ratio>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/aspect-ratio",
    category: "layout"
  },
  {
    name: "image",
    kind: "component",
    title: "Image",
    description: "Image with lazy loading, fixed aspect ratio, a loading placeholder, and a fallback source or icon when loading fails.",
    keywords: ["image", "img", "picture", "photo", "lazy", "fallback", "thumbnail"],
    selectors: ["el-image"],
    classNames: ["ElImage"],
    usage: `<el-image src="/photos/lake.jpg" alt="Lake with hills at sunrise" ratio="16/9" />
<el-image [src]="product.photo" fallbackSrc="/img/no-photo.svg" alt="Product photo" ratio="1" fit="contain" />`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/image",
    category: "components"
  },
  {
    name: "scroll-area",
    kind: "component",
    title: "Scroll Area",
    description: "Accessible scrollable region for overflow content.",
    keywords: ["scroll", "overflow", "panel"],
    selectors: ["el-scroll-area"],
    classNames: ["ElScrollArea"],
    usage: `<el-scroll-area ariaLabel="Notes" style="height: 12rem">
  Long content\u2026
</el-scroll-area>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/scroll-area",
    category: "layout"
  },
  {
    name: "separator",
    kind: "component",
    title: "Separator",
    description: "Horizontal or vertical rule for grouping content.",
    keywords: ["separator", "divider", "hr", "rule"],
    selectors: ["el-separator"],
    classNames: ["ElSeparator"],
    usage: `<el-separator />
<el-separator orientation="vertical" />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/separator",
    category: "layout"
  },
  {
    name: "resizable",
    kind: "component",
    title: "Resizable",
    description: "Draggable accessible split panels. Nest groups for split-pane layouts (sidebar | editor / terminal).",
    keywords: ["resizable", "split", "pane", "split pane", "splitter", "split view", "layout", "handle"],
    selectors: ["el-resizable", "el-resizable-panel", "el-resizable-handle"],
    classNames: ["ElResizable", "ElResizablePanel", "ElResizableHandle"],
    usage: `<el-resizable>
  <el-resizable-panel [defaultSize]="30" [min]="15">A</el-resizable-panel>
  <el-resizable-handle />
  <el-resizable-panel [min]="20">B</el-resizable-panel>
</el-resizable>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/resizable",
    category: "layout"
  },
  {
    name: "list",
    kind: "component",
    title: "List",
    description: "Stacked rows with leading, title, description, and trailing slots. Optional virtual window.",
    keywords: ["list", "rows", "inbox", "virtual"],
    selectors: ["el-list", "el-list-item"],
    classNames: ["ElList", "ElListItem", "ElListItemDef"],
    usage: `<el-list ariaLabel="Inbox">
  <el-list-item>
    <el-avatar elListLeading initials="AL" alt="Ada Lovelace" />
    <span elListTitle>Ada Lovelace</span>
    <span elListDescription>Analytical Engine notes</span>
    <span elListTrailing>09:12</span>
  </el-list-item>
</el-list>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/list",
    category: "components"
  },
  {
    name: "tree",
    kind: "component",
    title: "Tree",
    description: "File-manager tree with expand, cascade checkboxes, row actions, and optional virtual rows.",
    keywords: ["tree", "hierarchy", "files", "nested", "folder", "file manager"],
    selectors: ["el-tree", "el-tree-item"],
    classNames: ["ElTree", "ElTreeItem", "ElTreeNodeDef"],
    usage: `<el-tree [(expanded)]="open" ariaLabel="Project files">
  <el-tree-item value="src" label="src">
    <el-icon elTreeLeading name="folder" />
    <el-tree-item value="app-ts" label="app.ts">
      <el-icon elTreeLeading name="file-code" />
    </el-tree-item>
  </el-tree-item>
</el-tree>`,
    registryDependencies: ["icon", "checkbox", "button"],
    npmDependencies: [],
    docsPath: "/components/tree",
    category: "components"
  },
  {
    name: "sortable-list",
    kind: "component",
    title: "Sortable List",
    description: "Reorderable list with a drag handle per row: pointer drag, keyboard pick-up/move/drop, and screen reader announcements. Wrap lists in [elSortableGroup] to move rows between them.",
    keywords: ["sortable", "drag and drop", "drag", "drop", "reorder", "dnd", "priority", "order", "connected lists", "transfer"],
    selectors: ["el-sortable-list", "[elSortableGroup]"],
    classNames: ["ElSortableList", "ElSortableItem", "ElSortableGroup"],
    usage: `<el-sortable-list [(items)]="steps" ariaLabel="Release checklist" (reorder)="save($event)">
  <ng-template elSortableItem let-step>{{ step.label }}</ng-template>
</el-sortable-list>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/sortable-list",
    category: "components"
  },
  {
    name: "kanban",
    kind: "component",
    title: "Kanban",
    description: "Board of columns whose cards move within and between columns by pointer drag or keyboard (Space, arrows, Left/Right), with WIP limits (optionally enforced), locked and collapsible columns, columns you can reorder (buttons or drag), rename and remove, swimlanes (rows across the columns, cards change lane by drag or keyboard), and an empty state. Built on sortable-list.",
    keywords: ["kanban", "board", "columns", "cards", "drag and drop", "task board", "workflow", "wip limit", "collapse column", "reorder columns", "remove column", "swimlanes", "lanes", "rows"],
    selectors: ["el-kanban"],
    classNames: ["ElKanban", "ElKanbanCard"],
    usage: `<el-kanban [(columns)]="columns" ariaLabel="Payments sprint" (cardMove)="save($event)">
  <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
</el-kanban>`,
    registryDependencies: ["sortable-list"],
    npmDependencies: [],
    docsPath: "/components/kanban",
    category: "components"
  },
  {
    name: "timeline",
    kind: "component",
    title: "Timeline",
    description: "Vertical list of dated events (order history, audit log, releases) with dot, icon, or custom markers and a connecting line.",
    keywords: ["timeline", "history", "activity", "audit log", "events", "feed", "changelog"],
    selectors: ["el-timeline", "el-timeline-item"],
    classNames: ["ElTimeline", "ElTimelineItem", "ElTimelineMarker"],
    usage: `<el-timeline ariaLabel="Order history">
  <el-timeline-item title="Order placed" time="12 Dec, 14:05" datetime="2026-12-12T14:05">
    Paid with Visa ending 4242.
  </el-timeline-item>
  <el-timeline-item title="Shipped" time="13 Dec, 16:22" icon="truck" tone="success" />
</el-timeline>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/timeline",
    category: "components"
  },
  {
    name: "infinite-scroll",
    kind: "directive",
    title: "Infinite Scroll",
    description: "Attribute directive that emits loadMore when the user scrolls near the end.",
    keywords: ["infinite", "scroll", "pagination", "load more", "lazy"],
    selectors: ["[elInfiniteScroll]"],
    classNames: ["ElInfiniteScroll"],
    usage: `<div
  elInfiniteScroll
  [disabled]="loading()"
  [complete]="done()"
  (loadMore)="loadPage()"
>
  <el-list>
    @for (item of items(); track item.id) {
      <el-list-item>{{ item.title }}</el-list-item>
    }
  </el-list>
</div>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/infinite-scroll",
    category: "components"
  },
  {
    name: "attachment",
    kind: "component",
    title: "Attachment",
    description: "File or image attachment card with upload states and actions.",
    keywords: ["attachment", "file card", "upload preview"],
    selectors: [
      "el-attachment",
      "el-attachment-media",
      "el-attachment-content",
      "el-attachment-title",
      "el-attachment-description",
      "el-attachment-actions",
      "el-attachment-action",
      "el-attachment-group"
    ],
    classNames: [
      "ElAttachment",
      "ElAttachmentMedia",
      "ElAttachmentContent",
      "ElAttachmentTitle",
      "ElAttachmentDescription",
      "ElAttachmentActions",
      "ElAttachmentAction",
      "ElAttachmentGroup"
    ],
    usage: `<el-attachment state="done">
  <el-attachment-media>
    <el-icon name="file-lines" />
  </el-attachment-media>
  <el-attachment-content>
    <el-attachment-title>sales-dashboard.pdf</el-attachment-title>
    <el-attachment-description>PDF \xB7 2.4 MB</el-attachment-description>
  </el-attachment-content>
  <el-attachment-actions>
    <el-attachment-action ariaLabel="Remove sales-dashboard.pdf" />
  </el-attachment-actions>
</el-attachment>`,
    registryDependencies: ["icon", "button"],
    npmDependencies: [],
    docsPath: "/components/attachment",
    category: "components"
  },
  {
    name: "file-upload",
    kind: "component",
    title: "File Upload",
    description: "Dropzone that accepts files and renders attachments automatically.",
    keywords: ["upload", "dropzone", "files", "drag drop"],
    selectors: ["el-file-upload"],
    classNames: ["ElFileUpload"],
    usage: `<el-file-upload [(files)]="files" multiple accept="image/*,.pdf">
  PNG, JPG, or PDF up to 5 MB
</el-file-upload>`,
    registryDependencies: ["attachment", "button", "icon", "form-error"],
    npmDependencies: [],
    docsPath: "/components/file-upload",
    category: "components"
  },
  {
    name: "table",
    kind: "component",
    title: "Table",
    description: "Data table with columns, sort, sticky header, expand rows, and optional virtualization.",
    keywords: ["table", "datagrid", "rows", "columns", "sort"],
    selectors: ["el-table", "el-table-column"],
    classNames: ["ElTable", "ElTableColumn", "ElTableHeader", "ElTableCell", "ElTableExpand"],
    usage: `<el-table [data]="users">
  <el-table-column name="name" label="Name" sortable />
  <el-table-column name="status" label="Status">
    <ng-template elTableCell let-user>
      <el-chip>{{ user.status }}</el-chip>
    </ng-template>
  </el-table-column>
</el-table>`,
    registryDependencies: ["icon", "empty-state", "progress"],
    npmDependencies: [],
    docsPath: "/components/table",
    category: "components"
  },
  {
    name: "column-selector",
    kind: "component",
    title: "Column Selector",
    description: "Popover checklist that shows or hides el-table columns; locked columns stay visible.",
    keywords: ["column selector", "columns", "column picker", "show hide columns", "table settings", "visibility"],
    selectors: ["el-column-selector"],
    classNames: ["ElColumnSelector"],
    usage: `<el-column-selector [columns]="columns" [(hidden)]="hidden" />
<el-table [data]="orders" [hiddenColumns]="hidden()">
  <el-table-column name="id" label="Order" />
  <el-table-column name="customer" label="Customer" />
</el-table>`,
    registryDependencies: ["popover", "checkbox", "icon"],
    npmDependencies: [],
    docsPath: "/components/column-selector",
    category: "components"
  },
  {
    name: "pagination",
    kind: "component",
    title: "Pagination",
    description: "Page window with ellipsis and optional page-size select.",
    keywords: ["pagination", "pager", "pages"],
    selectors: ["el-pagination"],
    classNames: ["ElPagination"],
    usage: '<el-pagination [(page)]="page" [total]="100" [pageSize]="10" />',
    registryDependencies: ["icon", "button", "select"],
    npmDependencies: [],
    docsPath: "/components/pagination",
    category: "components"
  },
  {
    name: "skeleton",
    kind: "component",
    title: "Skeleton",
    description: "Text, circular, and rectangular placeholders, plus [elSkeleton] to cover a host.",
    keywords: ["skeleton", "placeholder", "loading", "shimmer"],
    selectors: ["el-skeleton", "[elSkeleton]"],
    classNames: ["ElSkeleton", "ElSkeletonDirective"],
    usage: `<el-skeleton [lines]="3" />
<button [elSkeleton]="loading">Save</button>
<input [elSkeleton]="loading" />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/components/skeleton",
    category: "components"
  },
  {
    name: "breadcrumb",
    kind: "component",
    title: "Breadcrumb",
    description: "Navigation trail for the current page location.",
    keywords: ["breadcrumb", "navigation", "path", "crumbs"],
    selectors: ["el-breadcrumb", "el-breadcrumb-item"],
    classNames: ["ElBreadcrumb", "ElBreadcrumbItem"],
    usage: `<el-breadcrumb ariaLabel="Breadcrumb">
  <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
  <el-breadcrumb-item href="/docs">Components</el-breadcrumb-item>
  <el-breadcrumb-item current>Chip</el-breadcrumb-item>
</el-breadcrumb>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/breadcrumb",
    category: "components"
  },
  {
    name: "navigation",
    kind: "component",
    title: "Navigation",
    description: "Sidebar navigation with rail or soft appearance, expandable parents, and rich item slots.",
    keywords: [
      "navigation",
      "nav",
      "sidebar",
      "sidenav",
      "toc",
      "menu",
      "disclosure"
    ],
    selectors: ["el-nav", "el-nav-item", "el-nav-heading"],
    classNames: ["ElNav", "ElNavItem", "ElNavHeading"],
    usage: `<el-nav appearance="rail" [(value)]="active" [(expanded)]="open" ariaLabel="Docs">
  <el-nav-heading>Getting started</el-nav-heading>
  <el-nav-item value="intro" href="/docs" label="Introduction" />
  <el-nav-item value="components">
    <el-icon elNavLeading name="cubes" />
    <span elNavLabel>Components</span>
    <el-nav-item value="button" href="/docs/components/button" label="Button" />
  </el-nav-item>
</el-nav>`,
    registryDependencies: ["icon", "motion"],
    npmDependencies: [],
    docsPath: "/components/navigation",
    category: "components"
  },
  {
    name: "sidebar",
    kind: "component",
    title: "Sidebar",
    description: "App shell with a sidebar next to the content: header, footer, groups, nested sections and items on your own links or buttons. Closes to a strip of icons with tooltips or goes off-screen, and is a modal sheet on phones. Trigger button and Ctrl/Cmd+B. Start or end side, docked or floating.",
    keywords: [
      "sidebar",
      "app shell",
      "sidenav",
      "side navigation",
      "collapsible sidebar",
      "icon rail",
      "offcanvas",
      "layout",
      "dashboard",
      "main menu"
    ],
    selectors: [
      "el-sidebar-layout",
      "el-sidebar",
      "el-sidebar-group",
      "el-sidebar-section",
      "[elSidebarItem]",
      "el-sidebar-trigger"
    ],
    classNames: [
      "ElSidebarLayout",
      "ElSidebar",
      "ElSidebarGroup",
      "ElSidebarSection",
      "ElSidebarItem",
      "ElSidebarLeading",
      "ElSidebarTrigger"
    ],
    usage: `<el-sidebar-layout>
  <el-sidebar ariaLabel="Main menu">
    <el-sidebar-group label="Billing">
      <a elSidebarItem icon="file-invoice" routerLink="/invoices" routerLinkActive ariaCurrentWhenActive="page">
        Invoices <span elSidebarBadge>12</span>
      </a>
      <el-sidebar-section label="Reports" icon="chart-line">
        <a elSidebarItem routerLink="/reports/revenue">Revenue</a>
      </el-sidebar-section>
    </el-sidebar-group>
  </el-sidebar>

  <el-sidebar-trigger />
  <router-outlet />
</el-sidebar-layout>`,
    registryDependencies: ["icon", "button", "motion", "sheet", "tooltip"],
    npmDependencies: [],
    docsPath: "/components/sidebar",
    category: "components"
  },
  {
    name: "tooltip",
    kind: "directive",
    title: "Tooltip",
    description: "Hover and focus tooltip with an arrow toward the trigger.",
    keywords: ["tooltip", "hint", "hover", "title"],
    selectors: ["[elTooltip]"],
    classNames: ["ElTooltip"],
    usage: '<el-button elTooltip="Save file">Save</el-button>',
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/tooltip",
    category: "components"
  },
  {
    name: "menu",
    kind: "component",
    title: "Menu",
    description: "Dropdown menu with nested submenus and a click or context-menu trigger.",
    keywords: ["menu", "dropdown menu", "context menu", "actions"],
    selectors: ["el-menu", "el-menu-panel", "el-menu-item"],
    classNames: ["ElMenu", "ElMenuPanel", "ElMenuItem", "ElMenuTrigger"],
    usage: `<el-menu>
  <el-button elMenuTrigger>Actions</el-button>
  <el-menu-panel>
    <el-menu-item>Cut</el-menu-item>
    <el-menu-item>Copy</el-menu-item>
  </el-menu-panel>
</el-menu>`,
    registryDependencies: ["icon", "motion"],
    npmDependencies: [],
    docsPath: "/components/menu",
    category: "components"
  },
  {
    name: "menubar",
    kind: "component",
    title: "Menubar",
    description: "Application menu bar that hosts ElMenu children.",
    keywords: ["menubar", "application menu", "toolbar menu"],
    selectors: ["el-menubar"],
    classNames: ["ElMenubar"],
    usage: `<el-menubar ariaLabel="Application">
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
    <el-menu-panel>
      <el-menu-item>New</el-menu-item>
    </el-menu-panel>
  </el-menu>
</el-menubar>`,
    registryDependencies: ["menu", "icon", "button"],
    npmDependencies: [],
    docsPath: "/components/menubar",
    category: "components"
  },
  {
    name: "command",
    kind: "component",
    title: "Command",
    description: "Searchable command list (Ctrl/Cmd+K palette) with groups, shortcuts, and keyboard navigation. Place it inside ElDialog for a modal palette.",
    keywords: [
      "command",
      "command menu",
      "command palette",
      "cmdk",
      "ctrl k",
      "quick open",
      "spotlight",
      "launcher"
    ],
    selectors: ["el-command", "el-command-group", "el-command-item"],
    classNames: ["ElCommand", "ElCommandGroup", "ElCommandItem", "ElCommandEmpty", "ElCommandShortcut"],
    usage: `<el-command ariaLabel="Commands" (selected)="run($event)">
  <el-command-group heading="Project">
    <el-command-item value="new-issue">New issue <span elCommandShortcut>C</span></el-command-item>
    <el-command-item value="settings">Settings</el-command-item>
  </el-command-group>
  <p elCommandEmpty>No matching commands</p>
</el-command>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/command",
    category: "components"
  },
  {
    name: "popover",
    kind: "component",
    title: "Popover",
    description: "Positioned overlay for arbitrary content.",
    keywords: ["popover", "overlay", "flyout", "panel"],
    selectors: ["el-popover", "el-popover-panel"],
    classNames: ["ElPopover", "ElPopoverPanel", "ElPopoverTrigger"],
    usage: `<el-popover>
  <el-button elPopoverTrigger>Details</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Assignee</span>
    Ada Lovelace
  </el-popover-panel>
</el-popover>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/popover",
    category: "components"
  },
  {
    name: "hover-card",
    kind: "directive",
    title: "Hover Card",
    description: "Preview card that opens after the pointer rests on a link or keyboard focus reaches it, and stays open while the pointer is over the card.",
    keywords: ["hover card", "hovercard", "preview", "profile card", "link preview", "peek"],
    selectors: ["[elHoverCard]"],
    classNames: ["ElHoverCard", "ElHoverCardPanel"],
    usage: `<a href="/u/priya" [elHoverCard]="profile">@priya</a>
<ng-template #profile>
  <strong>Priya Shah</strong>
  <p>Platform team \xB7 Leeds</p>
</ng-template>`,
    registryDependencies: ["popover", "motion"],
    npmDependencies: [],
    docsPath: "/components/hover-card",
    category: "components"
  },
  {
    name: "dialog",
    kind: "component",
    title: "Dialog",
    description: "Native modal dialog with slots, or ElDialogService.open() for a custom component.",
    keywords: ["dialog", "modal", "overlay", "popup", "confirm", "service"],
    selectors: ["el-dialog"],
    classNames: ["ElDialog", "ElDialogClose", "ElDialogService"],
    usage: `<el-dialog [(open)]="open" title="Edit profile">
  <div elDialogContent>\u2026</div>
  <div elDialogFooter>
    <el-button elDialogClose variant="ghost">Cancel</el-button>
  </div>
</el-dialog>
this.dialog.open(EditUserDialog, { data: { userId: 1 }, title: 'Edit user' });`,
    registryDependencies: ["icon", "button", "motion"],
    npmDependencies: [],
    docsPath: "/components/dialog",
    category: "components"
  },
  {
    name: "alert",
    kind: "component",
    title: "Alert",
    description: "Inline status banner with optional dismiss.",
    keywords: ["alert", "banner", "status", "inline message"],
    selectors: ["el-alert"],
    classNames: ["ElAlert"],
    usage: `<el-alert color="success" title="Saved" dismissible (dismissed)="show.set(false)">
  Your changes were written.
</el-alert>`,
    registryDependencies: ["icon", "button"],
    npmDependencies: [],
    docsPath: "/components/alert",
    category: "components"
  },
  {
    name: "toast",
    kind: "component",
    title: "Toast",
    description: "Overlay notifications. Place el-toaster once in the shell and call ElToastService.show().",
    keywords: ["toast", "snackbar", "notification", "toaster", "service"],
    selectors: ["el-toast", "el-toaster"],
    classNames: ["ElToast", "ElToaster", "ElToastService"],
    usage: `import { ElToaster } from './ui/toast/toaster';
<el-toaster />
this.toast.show('Saved', { color: 'success' });`,
    registryDependencies: ["icon", "button", "motion"],
    npmDependencies: [],
    docsPath: "/components/toast",
    category: "components"
  },
  {
    name: "empty-state",
    kind: "component",
    title: "Empty State",
    description: "Placeholder with icon, copy, and action slots when a view has no data.",
    keywords: ["empty", "blank", "placeholder", "no results", "zero state"],
    selectors: ["el-empty-state"],
    classNames: ["ElEmptyState"],
    usage: `<el-empty-state icon="folder-open" title="No projects" description="Create a project to get started.">
  <div elEmptyStateActions>
    <el-button>Create project</el-button>
  </div>
</el-empty-state>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/empty-state",
    category: "components"
  },
  {
    name: "snackbar",
    kind: "component",
    title: "Snackbar",
    description: "Single action bar with optional projected bulk controls, or ElSnackbarService.open().",
    keywords: ["snackbar", "action bar", "undo", "bulk", "service"],
    selectors: ["el-snackbar"],
    classNames: ["ElSnackbar", "ElSnackbarService"],
    usage: `<el-snackbar [(open)]="open" message="File deleted" action="Undo" (actionClick)="undo()" />
this.snackbar.open('File deleted', { action: 'Undo', duration: 4000 });`,
    registryDependencies: ["icon", "button", "motion"],
    npmDependencies: [],
    docsPath: "/components/snackbar",
    category: "components"
  },
  {
    name: "sheet",
    kind: "component",
    title: "Sheet",
    description: "Edge panel with slots, or ElSheetService.open() for a custom component.",
    keywords: ["sheet", "bottom sheet", "panel", "overlay", "service"],
    selectors: ["el-sheet"],
    classNames: ["ElSheet", "ElSheetClose", "ElSheetService"],
    usage: `<el-sheet [(open)]="open" title="Filters" side="bottom" size="md">
  <div elSheetContent>\u2026</div>
  <div elSheetFooter>
    <el-button elSheetClose variant="ghost">Cancel</el-button>
  </div>
</el-sheet>
this.sheet.open(EditFilters, { data: { userId: 1 }, title: 'Filters', side: 'bottom' });`,
    registryDependencies: ["icon", "button", "motion"],
    npmDependencies: [],
    docsPath: "/components/sheet",
    category: "components"
  },
  {
    name: "drawer",
    kind: "component",
    title: "Drawer",
    description: "Side panel with slots, focus trap, and ElDrawerService.open() for a custom component.",
    keywords: ["drawer", "sidebar", "navigation", "panel", "overlay", "service"],
    selectors: ["el-drawer"],
    classNames: ["ElDrawer", "ElDrawerClose", "ElDrawerService"],
    usage: `<el-drawer [(open)]="open" title="Navigation" side="left" size="md">
  <div elDrawerContent>\u2026</div>
</el-drawer>
this.drawer.open(WorkspaceDrawer, { title: 'Navigation', side: 'left' });`,
    registryDependencies: ["icon", "button", "motion"],
    npmDependencies: [],
    docsPath: "/components/drawer",
    category: "components"
  },
  {
    name: "tabs",
    kind: "component",
    title: "Tabs",
    description: "Tabbed panels with ng-template content and overflow chevrons.",
    keywords: ["tabs", "tabset", "panels"],
    selectors: ["el-tabs", "el-tab"],
    classNames: ["ElTabs", "ElTab", "ElTabContent", "ElTabLabel"],
    usage: `<el-tabs [(value)]="selected" ariaLabel="Account">
      <el-tab value="overview" label="Overview">
        <ng-template elTabContent>
          <p>Any HTML goes here.</p>
        </ng-template>
      </el-tab>
      <el-tab value="billing" label="Billing">
        <ng-template elTabContent>
          <p>Billing details.</p>
        </ng-template>
      </el-tab>
    </el-tabs>`,
    registryDependencies: ["icon", "motion"],
    npmDependencies: [],
    docsPath: "/components/tabs",
    category: "components"
  },
  {
    name: "stepper",
    kind: "component",
    title: "Stepper",
    description: "Multi-step flow with linear mode and next() / previous().",
    keywords: ["stepper", "wizard", "steps", "onboarding"],
    selectors: ["el-stepper", "el-step"],
    classNames: ["ElStepper", "ElStep", "ElStepContent", "ElStepLabel"],
    usage: `<el-stepper [(value)]="step" ariaLabel="Onboarding">
  <el-step value="account" label="Account">
    <ng-template elStepContent>
      <p>Account fields.</p>
    </ng-template>
  </el-step>
  <el-step value="plan" label="Plan">
    <ng-template elStepContent>
      <p>Plan fields.</p>
    </ng-template>
  </el-step>
</el-stepper>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/stepper",
    category: "components"
  },
  {
    name: "accordion",
    kind: "component",
    title: "Accordion",
    description: "Expandable panels with single or multiple open items.",
    keywords: ["accordion", "collapse", "expand", "disclosure"],
    selectors: ["el-accordion", "el-accordion-item"],
    classNames: ["ElAccordion", "ElAccordionItem", "ElAccordionTitle", "ElAccordionSubtitle", "ElAccordionContent"],
    usage: `<el-accordion variant="single" [(value)]="open" ariaLabel="Order details">
  <el-accordion-item value="shipping" title="Shipping" subtitle="2\u20135 business days">
    <ng-template elAccordionContent>
      <p>Any HTML or components.</p>
    </ng-template>
  </el-accordion-item>
  <el-accordion-item value="billing" title="Billing">
    <ng-template elAccordionContent>
      <p>Billing details.</p>
    </ng-template>
  </el-accordion-item>
</el-accordion>`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/accordion",
    category: "components"
  },
  {
    name: "segmented-button",
    kind: "component",
    title: "Segmented Button",
    description: "Single-choice segmented control.",
    keywords: ["segmented", "toggle group", "segmented control", "view mode"],
    selectors: ["el-segmented-button", "el-segmented-button-item"],
    classNames: ["ElSegmentedButton", "ElSegmentedButtonItem"],
    usage: `<el-segmented-button [(value)]="view" ariaLabel="View mode">
  <el-segmented-button-item value="list">List</el-segmented-button-item>
  <el-segmented-button-item value="grid">Grid</el-segmented-button-item>
</el-segmented-button>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/segmented-button",
    category: "components"
  },
  {
    name: "datepicker",
    kind: "component",
    title: "Date Picker",
    description: "Date and date-range pickers with calendar, clock, and DD-MM-YYYY fields.",
    keywords: ["date", "datepicker", "calendar", "time", "range", "daterange"],
    selectors: ["el-date-picker", "el-date-range-picker"],
    classNames: ["ElDatePicker", "ElDateRangePicker"],
    usage: `<el-date-picker [(value)]="when" mode="date" />
<el-date-range-picker [(value)]="range" />`,
    registryDependencies: ["icon"],
    npmDependencies: [],
    docsPath: "/components/datepicker",
    category: "components"
  },
  {
    name: "spotlight",
    kind: "component",
    title: "Spotlight",
    description: "Attribute directive for cards and other surfaces: a soft light follows the pointer and lights up the nearby border. Put elSpotlightGroup on the grid or masonry so neighbouring cards glow too. Keyboard focus centres the light on the card. Colour from a --el-color-* role, so it works in dark mode. Under reduced motion hover and focus show an even border ring instead; nothing renders on the server.",
    keywords: [
      "spotlight",
      "glow",
      "glowing border",
      "card hover",
      "cursor follow",
      "pointer follow",
      "radial gradient",
      "highlight",
      "hover effect",
      "feature grid",
      "motion"
    ],
    selectors: ["[elSpotlight]", "[elSpotlightGroup]"],
    classNames: ["ElSpotlight", "ElSpotlightGroup"],
    usage: `<el-grid elSpotlightGroup [columns]="3">
  <el-card elSpotlight>\u2026</el-card>
  <el-card elSpotlight>\u2026</el-card>
  <el-card elSpotlight>\u2026</el-card>
</el-grid>

<el-card elSpotlight spotlightColor="info" [spotlightSize]="240">\u2026</el-card>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/spotlight",
    category: "motion"
  },
  {
    name: "tilt",
    kind: "component",
    title: "Tilt",
    description: "Attribute directive that rotates a card or product image in 3D toward the mouse (tiltMax degrees, capped at 20), with optional scale while hovered and a glare sheen whose bright side faces the pointer. Springs back on leave unless tiltReset is false. Writes an inline transform from --el-tilt-x / --el-tilt-y. Mouse and trackpad only; no tilt or glare on touch, under reduced motion or on the server.",
    keywords: [
      "tilt",
      "3d tilt",
      "parallax card",
      "perspective",
      "rotate",
      "glare",
      "hover effect",
      "product card",
      "pointer follow",
      "motion"
    ],
    selectors: ["[elTilt]"],
    classNames: ["ElTilt"],
    usage: `<el-card elTilt>\u2026</el-card>

<el-image elTilt [tiltMax]="12" [tiltScale]="1.04" tiltGlare src="/shoe.jpg" alt="Trail running shoe" ratio="4/3" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/tilt",
    category: "motion"
  },
  {
    name: "motion",
    kind: "service",
    title: "Motion",
    description: "Shared base for animated components: ElMotion reduced-motion signal (system setting or provideElMotion override, true on the server), elInViewport, a pausing elRafLoop, splitText for grapheme-safe per-letter and per-word animation, and elSelectionIndicator for a marker that slides between selected items. Duration and easing tokens live in theme tokens.scss.",
    keywords: [
      "motion",
      "animation",
      "reduced motion",
      "prefers-reduced-motion",
      "requestAnimationFrame",
      "raf",
      "intersection observer",
      "in viewport",
      "split text",
      "easing",
      "duration"
    ],
    selectors: [],
    classNames: ["ElMotion", "provideElMotion", "elInViewport", "elRafLoop", "splitText", "elSelectionIndicator"],
    usage: `// app.config.ts (optional; the default follows the system setting)
provideElMotion({ reducedMotion: 'system' })

// in a component
private readonly motion = inject(ElMotion);
private readonly host = inject(ElementRef);
protected readonly seen = elInViewport(this.host, { once: true });
protected readonly play = computed(() => this.seen() && !this.motion.reduced());
private readonly loop = elRafLoop((dt) => this.step(dt), { host: this.host });`,
    registryDependencies: ["theme"],
    npmDependencies: [],
    docsPath: "/motion",
    category: "motion"
  },
  {
    name: "split-text",
    kind: "component",
    title: "Split Text",
    description: "Heading entrance that splits text into letters, words or wrapped lines and staggers each piece in with CSS keyframes (fade-up, blur-up, slide-left, scale). Plays on mount, when scrolled into view, or from play(); screen readers read the sentence once, and reduced motion shows the final text.",
    keywords: [
      "split text",
      "text animation",
      "letter animation",
      "word animation",
      "staggered text",
      "blur text",
      "heading entrance",
      "text reveal",
      "motion"
    ],
    selectors: ["el-split-text"],
    classNames: ["ElSplitText"],
    usage: `<h1>
  <el-split-text text="Ship forms faster" by="words" preset="blur-up" [stagger]="40" trigger="in-view" />
</h1>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/split-text",
    category: "motion"
  },
  {
    name: "marquee",
    kind: "component",
    title: "Marquee",
    description: "Row or column of items that scrolls in an endless loop: customer logos, testimonials, a notice strip. Repeats its items until they fill the box, keeps the same speed in px per second whatever the number of items, and can move left, right, up or down. Pauses on hover, on focus inside, off-screen and with a built-in pause button; copies are inert and aria-hidden; a wrapped static row under reduced motion.",
    keywords: [
      "marquee",
      "ticker",
      "logo wall",
      "logo strip",
      "infinite scroll row",
      "testimonials",
      "auto scroll",
      "loop",
      "motion"
    ],
    selectors: ["el-marquee", "ng-template[elMarqueeItem]"],
    classNames: ["ElMarquee", "ElMarqueeItem"],
    usage: `<el-marquee ariaLabel="Customers" [speed]="40" [gap]="40">
  @for (logo of logos; track logo.name) {
    <img *elMarqueeItem [src]="logo.src" [alt]="logo.name" />
  }
</el-marquee>`,
    registryDependencies: ["motion", "icon"],
    npmDependencies: [],
    docsPath: "/components/marquee",
    category: "motion"
  },
  {
    name: "count-up",
    kind: "component",
    title: "Count Up",
    description: "Number that counts from a start value to its target when it scrolls into view, formatted with Intl.NumberFormat (locale, currency, percent, compact). Width is reserved so the layout does not shift; a new target counts on from the number on screen. Screen readers read the final value once, and reduced motion shows it immediately.",
    keywords: [
      "count up",
      "counter",
      "animated number",
      "number animation",
      "odometer",
      "ticker",
      "kpi",
      "metric",
      "stat",
      "currency",
      "motion"
    ],
    selectors: ["el-count-up"],
    classNames: ["ElCountUp"],
    usage: `<el-count-up [to]="12400" format="compact" trigger="in-view" />
<el-count-up [to]="0.274" format="percent" [formatOptions]="{ maximumFractionDigits: 1 }" />

<el-stat label="Monthly revenue" delta="+12.4%">
  <el-count-up elStatValue [to]="48210" format="currency" [formatOptions]="{ maximumFractionDigits: 0 }" />
</el-stat>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/count-up",
    category: "motion"
  },
  {
    name: "animated-list",
    kind: "component",
    title: "Animated List",
    description: "List whose items animate in and out: a notification feed, an activity stream, a queue. The first items enter one after another, new ones grow into place, and a removed item fades while its height collapses before it leaves the DOM. Caps the number shown, moves focus when the focused item is removed, can announce new items, and switches to instant changes under reduced motion.",
    keywords: [
      "animated list",
      "notification feed",
      "activity stream",
      "enter animation",
      "leave animation",
      "stagger",
      "list transition",
      "insert remove",
      "motion"
    ],
    selectors: ["el-animated-list", "ng-template[elAnimatedListItem]"],
    classNames: ["ElAnimatedList", "ElAnimatedListItem"],
    usage: `<el-animated-list ariaLabel="Notifications" [items]="notices()" [trackBy]="byId" [maxVisible]="5">
  <ng-template elAnimatedListItem let-notice>
    <el-card><p elCardContent>{{ notice.title }}</p></el-card>
  </ng-template>
</el-animated-list>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/animated-list",
    category: "motion"
  },
  {
    name: "rotating-text",
    kind: "component",
    title: "Rotating Text",
    description: "Shows one word from a list at a time and swaps to the next on an interval with a slide-up, blur or flip, letter by letter if wanted; the width eases between words. Pauses on hover, on focus, off-screen and in hidden tabs; screen readers read the whole list once, and reduced motion shows the first word or all of them.",
    keywords: [
      "rotating text",
      "word rotator",
      "text rotate",
      "cycling words",
      "changing word",
      "hero headline",
      "text animation",
      "flip words",
      "motion"
    ],
    selectors: ["el-rotating-text"],
    classNames: ["ElRotatingText"],
    usage: `<h1>
  Build <el-rotating-text [words]="['forms', 'tables', 'dashboards']" [interval]="2200" preset="slide-up" />
</h1>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/rotating-text",
    category: "motion"
  },
  {
    name: "dock",
    kind: "component",
    title: "Dock",
    description: "Bar of icon buttons that grow as the pointer comes near, with a label on hover and focus: an app launcher or a floating editor toolbar. A toolbar for assistive tech: one Tab stop, arrow keys, Home and End, and the focused item is the large one. Horizontal or vertical, active dot, badge slot, disabled items. No magnification for touch or under reduced motion.",
    keywords: [
      "dock",
      "macos dock",
      "app launcher",
      "magnify",
      "icon bar",
      "toolbar",
      "floating toolbar",
      "hover scale",
      "motion"
    ],
    selectors: ["el-dock", "el-dock-item"],
    classNames: ["ElDock", "ElDockItem"],
    usage: `<el-dock ariaLabel="Apps" [magnification]="1.5" [distance]="120">
  <el-dock-item label="Inbox" icon="inbox" [active]="app() === 'inbox'" (activated)="app.set('inbox')" />
  <el-dock-item label="Calendar" icon="calendar" (activated)="app.set('calendar')" />
</el-dock>`,
    registryDependencies: ["motion", "icon", "tooltip"],
    npmDependencies: [],
    docsPath: "/components/dock",
    category: "motion"
  },
  {
    name: "text-type",
    kind: "component",
    title: "Text Type",
    description: "Typewriter that types one or more strings character by character with a bar, block or underscore cursor, then can delete each and type the next, with speed jitter and an optional loop. Grapheme-safe; pauses off-screen. Screen readers read the text once, and reduced motion shows the last string with a still cursor.",
    keywords: [
      "typewriter",
      "typing animation",
      "text type",
      "typed text",
      "cursor",
      "caret",
      "terminal",
      "cli demo",
      "chat",
      "motion"
    ],
    selectors: ["el-text-type"],
    classNames: ["ElTextType"],
    usage: `<el-text-type [strings]="['npx @ng-elemental/cli add button']" [speed]="45" cursor="block" />

<el-text-type [strings]="['Summarise this ticket', 'Draft a reply']" loop cursor="bar" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/text-type",
    category: "motion"
  },
  {
    name: "card-stack",
    kind: "component",
    title: "Card Stack",
    description: "Pile of cards people swipe through: testimonials, onboarding tips, flash cards, a review queue. Drag the top card sideways, or use the buttons or arrow keys, to put it at the back or take it off the pile. Optional auto-advance with a pause button. Announces the position, keeps focus, hides the cards behind from screen readers and Tab, and cross-fades under reduced motion.",
    keywords: [
      "card stack",
      "swipe",
      "swipeable cards",
      "testimonials",
      "flashcards",
      "onboarding tips",
      "card deck",
      "tinder",
      "drag",
      "motion"
    ],
    selectors: ["el-card-stack", "ng-template[elStackCard]"],
    classNames: ["ElCardStack", "ElStackCard"],
    usage: `<el-card-stack ariaLabel="Customer notes" mode="cycle" [visible]="3" (swiped)="onSwipe($event)">
  @for (note of notes; track note.id) {
    <el-card *elStackCard><p elCardContent>{{ note.text }}</p></el-card>
  }
</el-card-stack>`,
    registryDependencies: ["motion", "icon"],
    npmDependencies: [],
    docsPath: "/components/card-stack",
    category: "motion"
  },
  {
    name: "decrypt-text",
    kind: "component",
    title: "Decrypt Text",
    description: "Text that starts as random glyphs and resolves into the real string one character at a time, from the start, the end, the centre or in random order. Runs on mount, when scrolled into view, or again on hover. The real text keeps the layout, so the width never changes; screen readers and reduced motion get the plain text.",
    keywords: [
      "decrypt",
      "scramble",
      "scrambled text",
      "hacker text",
      "glitch text",
      "text reveal",
      "cipher",
      "api key reveal",
      "terminal",
      "motion"
    ],
    selectors: ["el-decrypt-text"],
    classNames: ["ElDecryptText"],
    usage: `<el-decrypt-text text="ACCESS GRANTED" trigger="hover" />

<el-decrypt-text text="key_7f3a91c4e2b8d05f6a1c" order="random" charset="hex" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/decrypt-text",
    category: "motion"
  },
  {
    name: "background",
    kind: "component",
    title: "Background",
    description: "Decorative backdrop that fills its parent and sits behind the content: a dot pattern, a line grid, an aurora of soft colour bands, or drifting particles joined by lines. For hero sections and empty states. Optional highlight around the pointer, fade toward the edges or the bottom, colour role, density and speed. aria-hidden, pauses off-screen, drawn once under reduced motion.",
    keywords: [
      "background",
      "dot pattern",
      "grid pattern",
      "aurora",
      "particles",
      "hero background",
      "backdrop",
      "canvas",
      "gradient",
      "motion"
    ],
    selectors: ["el-background"],
    classNames: ["ElBackground"],
    usage: `<section class="hero">
  <el-background preset="dots" color="info" fade="radial" interactive />
  <h1>Q4 close</h1>
</section>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/background",
    category: "motion"
  },
  {
    name: "shiny-text",
    kind: "component",
    title: "Shiny Text",
    description: "CSS-only text effects: a light band sweeping across muted text (shine) or an animated multi-colour fill from theme colour roles (gradient). Projected content stays real text. Stops off-screen, when disabled, and under reduced motion, where it shows static colours.",
    keywords: [
      "shiny text",
      "shimmer text",
      "shine",
      "gradient text",
      "animated gradient",
      "text sweep",
      "highlight",
      "new badge",
      "motion"
    ],
    selectors: ["el-shiny-text"],
    classNames: ["ElShinyText"],
    usage: `<el-shiny-text>New in 1.3</el-shiny-text>

<el-shiny-text variant="gradient" [colors]="['info', 'success', 'warning']">Theme anything</el-shiny-text>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/shiny-text",
    category: "motion"
  },
  {
    name: "reveal",
    kind: "component",
    title: "Reveal",
    description: "Attribute directives that animate any element in as it scrolls into view: fade, fade-up, fade-down, slide-left, slide-right, scale or blur. elRevealGroup staggers its children from the start, end or centre. Trigger mode transitions once on screen; scrub mode ties progress to the scroll position with a view timeline and falls back to trigger mode. Content stays visible on the server, under reduced motion, and as soon as focus moves into it.",
    keywords: [
      "reveal",
      "scroll reveal",
      "scroll animation",
      "animate on scroll",
      "fade in",
      "slide in",
      "stagger",
      "entrance",
      "view timeline",
      "scroll driven",
      "motion"
    ],
    selectors: ["[elReveal]", "[elRevealGroup]"],
    classNames: ["ElReveal", "ElRevealGroup"],
    usage: `<section elRevealGroup [stagger]="60">
  <el-card elReveal="fade-up">\u2026</el-card>
  <el-card elReveal="fade-up">\u2026</el-card>
</section>

<img elReveal="blur" revealMode="scrub" src="chart.png" alt="Revenue by month" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/reveal",
    category: "motion"
  },
  {
    name: "magnet",
    kind: "component",
    title: "Magnet",
    description: "Attribute directive that pulls a button, link or icon a few pixels toward the mouse when the pointer comes within magnetRadius px, and springs it back when it leaves. Writes the CSS translate property (composes with existing transforms), capped at 12px so clicks still land. Fine pointers only; no effect on touch, under reduced motion or on the server.",
    keywords: [
      "magnet",
      "magnetic button",
      "pointer follow",
      "cursor follow",
      "hover effect",
      "attract",
      "spring",
      "cta",
      "micro interaction",
      "motion"
    ],
    selectors: ["[elMagnet]"],
    classNames: ["ElMagnet"],
    usage: `<el-button elMagnet>Start free trial</el-button>

<el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="bold" ariaLabel="Bold" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/magnet",
    category: "motion"
  },
  {
    name: "click-spark",
    kind: "component",
    title: "Click Spark",
    description: "Attribute directive that draws a short burst of lines where the host is clicked, for copy buttons, favourite toggles and save actions. Keyboard activation bursts from the centre. A Canvas 2D overlay is added on the first click and removed when the burst ends; it is aria-hidden and ignores the pointer. Colour from an --el-color-* role or the text colour. No sparks under reduced motion or on the server.",
    keywords: [
      "click spark",
      "spark",
      "burst",
      "click effect",
      "confetti",
      "copy feedback",
      "like button",
      "favourite",
      "micro interaction",
      "canvas",
      "motion"
    ],
    selectors: ["[elClickSpark]"],
    classNames: ["ElClickSpark"],
    usage: `<el-button elClickSpark>Save draft</el-button>

<el-button elClickSpark sparkColor="error" [sparkCount]="12" [sparkRadius]="24" variant="icon" iconStart="heart" ariaLabel="Add to favourites" />`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/click-spark",
    category: "motion"
  },
  {
    name: "border-beam",
    kind: "directive",
    title: "Border Beam",
    description: "Light that travels around a container's rounded border, for a recommended plan, an upload in progress or a focused prompt box. Variants: a short beam with a tail, a turning conic gradient ring, or a pulsing ring. CSS only (a registered --el-beam-angle turns a conic-gradient masked to the border), pauses off-screen, aria-hidden, and a still gradient border under reduced motion.",
    keywords: [
      "border beam",
      "animated border",
      "glowing border",
      "gradient border",
      "border animation",
      "conic gradient",
      "highlight card",
      "pricing highlight",
      "pulse",
      "motion"
    ],
    selectors: ["[elBorderBeam]"],
    classNames: ["ElBorderBeam", "ElBorderBeamLayer"],
    usage: `<el-card elBorderBeam beamVariant="beam" [beamDuration]="6" [beamColors]="['info']">\u2026</el-card>
<div elBorderBeam beamVariant="conic" [beamColors]="['info', 'success', 'warning']" [beamActive]="uploading()">\u2026</div>`,
    registryDependencies: ["motion"],
    npmDependencies: [],
    docsPath: "/components/border-beam",
    category: "motion"
  },
  {
    name: "theme",
    kind: "theme",
    title: "Theme",
    description: "Design tokens, ElThemeService, and provideElTheme() for light and dark mode.",
    keywords: ["theme", "tokens", "css variables", "dark mode", "brand"],
    selectors: [],
    classNames: ["ElThemeService"],
    usage: `// styles.scss \u2014 load Inter, then:
// @use './theme/tokens';
// @use './theme/typography';
// Edit BRAND in tokens.scss; use .el-text-h1 \u2026 .el-text-muted for prose
// app.config.ts \u2014 provideElTheme({ mode: 'light' })`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: "/theming",
    category: "theming"
  }
];
var CATALOG_BY_NAME = new Map(
  COMPONENT_CATALOG.map((entry) => [entry.name, entry])
);
function getCatalogEntry(name) {
  const entry = CATALOG_BY_NAME.get(name);
  if (!entry) {
    const suggestions = suggestCatalogNames(name);
    const hint = suggestions.length > 0 ? `Did you mean ${suggestions.map((s) => `"${s}"`).join(", ")}?
` : "";
    throw new Error(
      `${hint}Unknown component "${name}". Available: ${AVAILABLE_COMPONENTS.join(", ")}`
    );
  }
  return entry;
}
function suggestCatalogNames(rawQuery, limit = 3, options = {}) {
  const needle = rawQuery.trim().toLowerCase();
  if (!needle) {
    return [];
  }
  const maxDistance = Math.max(2, Math.floor(needle.length / 2));
  const typoMatches = listCatalog(options).map((entry) => ({
    name: entry.name,
    distance: levenshteinDistance(needle, entry.name.toLowerCase())
  })).filter((item) => item.distance <= maxDistance).sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name)).map((item) => item.name);
  const keywordMatches = searchCatalog(needle, options).map((entry) => entry.name);
  const seen = /* @__PURE__ */ new Set();
  const suggestions = [];
  for (const candidate of [...typoMatches, ...keywordMatches]) {
    if (!seen.has(candidate)) {
      seen.add(candidate);
      suggestions.push(candidate);
      if (suggestions.length >= limit) {
        break;
      }
    }
  }
  return suggestions;
}
function levenshteinDistance(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from(
    { length: rows },
    (_, i) => Array.from({ length: cols }, (_2, j) => i === 0 ? j : j === 0 ? i : 0)
  );
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}
function listCatalog(query = {}) {
  return COMPONENT_CATALOG.filter((entry) => !query.kind || entry.kind === query.kind).map(
    (entry) => entry
  );
}
function searchCatalog(query, options = {}) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }
  return listCatalog(options).map((entry) => ({ entry, score: scoreCatalogEntry(entry, needle) })).filter((row) => row.score > 0).sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name)).map((row) => row.entry);
}
function scoreCatalogEntry(entry, query) {
  const name = entry.name.toLowerCase();
  const title = entry.title.toLowerCase();
  const description = entry.description.toLowerCase();
  const keywords = entry.keywords.map((keyword) => keyword.toLowerCase());
  const selectors = entry.selectors.map((selector) => selector.toLowerCase());
  const classNames = entry.classNames.map((className) => className.toLowerCase());
  if (name === query) {
    return 100;
  }
  if (keywords.includes(query)) {
    return 90;
  }
  if (name.startsWith(query) || name.includes(query)) {
    return 80;
  }
  if (title.includes(query)) {
    return 70;
  }
  if (keywords.some((keyword) => keyword.includes(query) || query.includes(keyword))) {
    return 65;
  }
  if (selectors.some((selector) => selector.includes(query))) {
    return 50;
  }
  if (classNames.some((className) => className.includes(query))) {
    return 45;
  }
  if (description.includes(query)) {
    return 30;
  }
  return 0;
}

// packages/cli/src/lib/config.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
var CONFIG_FILENAME = "elemental.json";
var DEFAULT_COMPONENTS_DIR = "src/app/ui";
function isAngularProject(cwd) {
  const packageJsonPath = join(cwd, "package.json");
  if (existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(readFileSync(packageJsonPath, "utf8"));
      if (pkg.dependencies?.["@angular/core"] || pkg.devDependencies?.["@angular/core"]) {
        return true;
      }
    } catch {
    }
  }
  return existsSync(join(cwd, "angular.json")) || existsSync(join(cwd, "project.json"));
}
function readConfig(cwd) {
  const configPath = join(cwd, CONFIG_FILENAME);
  if (!existsSync(configPath)) {
    throw new Error(
      `No ${CONFIG_FILENAME} found. Run \`npx @ng-elemental/cli init\` first.`
    );
  }
  const parsed = JSON.parse(readFileSync(configPath, "utf8"));
  if (!parsed.componentsDir || typeof parsed.componentsDir !== "string") {
    throw new Error(
      `${CONFIG_FILENAME} is invalid. Expected a string "componentsDir" field.`
    );
  }
  return { componentsDir: parsed.componentsDir };
}
function writeConfig(cwd, config) {
  writeFileSync(
    join(cwd, CONFIG_FILENAME),
    `${JSON.stringify(config, null, 2)}
`,
    "utf8"
  );
}
function ensureComponentsDir(cwd, componentsDir) {
  mkdirSync(join(cwd, componentsDir), { recursive: true });
}

// packages/cli/src/lib/registry.ts
import { existsSync as existsSync2 } from "node:fs";
import { dirname, join as join2 } from "node:path";
import { fileURLToPath } from "node:url";
function getRegistryRoot() {
  const here = registryDir();
  const bundled = join2(here, "registry");
  if (existsSync2(bundled)) {
    return bundled;
  }
  const fromBuiltCli = join2(here, "../../../../dist/packages/cli/registry");
  if (existsSync2(fromBuiltCli)) {
    return fromBuiltCli;
  }
  return bundled;
}
function getComponentRegistryDir(name) {
  return join2(getRegistryRoot(), name);
}
function registryDir() {
  if (typeof __dirname === "string" && __dirname.length > 0) {
    return __dirname;
  }
  return dirname(fileURLToPath(import.meta.url));
}

// packages/cli/src/lib/add.ts
function copyRegistryComponent(cwd, name, options = {}) {
  const config = readConfig(cwd);
  const destDir = join3(cwd, config.componentsDir, name);
  if (existsSync3(destDir)) {
    if (options.skipIfExists) {
      return false;
    }
    if (!options.force) {
      throw new Error(
        `${config.componentsDir}/${name} already exists. Use --force to overwrite.`
      );
    }
  }
  const srcDir = getComponentRegistryDir(name);
  if (!existsSync3(srcDir)) {
    throw new Error(
      `Registry is missing component "${name}". Rebuild or reinstall @ng-elemental/cli.`
    );
  }
  copyComponentFiles(srcDir, destDir);
  return true;
}
function copyComponentFiles(srcDir, destDir) {
  mkdirSync2(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile() || !isRegistryFilenameAllowed(entry.name)) {
      continue;
    }
    copyFileSync(join3(srcDir, entry.name), join3(destDir, entry.name));
  }
}
function toAppImportPath(componentsDir, componentName) {
  const normalized = componentsDir.replace(/\\/g, "/").replace(/^src\/app\/?/, "");
  const relative2 = normalized ? `${normalized}/${componentName}/${componentName}` : `${componentName}/${componentName}`;
  return `./${relative2}`;
}

// packages/cli/src/lib/init.ts
import { existsSync as existsSync5 } from "node:fs";
import { join as join5 } from "node:path";

// packages/cli/src/lib/prompt.ts
import { createInterface } from "node:readline/promises";
function isInteractive(yes) {
  return Boolean(process.stdin.isTTY) && !yes;
}
async function promptText(question, defaultValue, interactive) {
  if (!interactive) {
    return defaultValue;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(`${question} (${defaultValue}): `);
    return answer.trim() || defaultValue;
  } finally {
    rl.close();
  }
}
async function promptYesNo(question, defaultYes, interactive) {
  if (!interactive) {
    return defaultYes;
  }
  const hint = defaultYes ? "Y/n" : "y/N";
  const answer = await promptText(`${question} [${hint}]`, defaultYes ? "y" : "n", true);
  const normalized = answer.trim().toLowerCase();
  if (normalized === "y" || normalized === "yes") {
    return true;
  }
  if (normalized === "n" || normalized === "no") {
    return false;
  }
  return defaultYes;
}

// packages/cli/src/lib/styles.ts
import { existsSync as existsSync4, readFileSync as readFileSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { dirname as dirname2, join as join4, relative } from "node:path";
var STYLES_SNIPPET_MARKER = "theme/tokens";
function detectStylesPath(cwd) {
  const candidates = ["src/styles.scss", "src/styles.css"];
  for (const candidate of candidates) {
    if (existsSync4(join4(cwd, candidate))) {
      return candidate;
    }
  }
  return detectStylesFromProjectConfig(cwd);
}
function detectStylesFromProjectConfig(cwd) {
  for (const file of ["angular.json", "project.json"]) {
    const full = join4(cwd, file);
    if (!existsSync4(full)) {
      continue;
    }
    try {
      const parsed = JSON.parse(readFileSync2(full, "utf8"));
      const styles = findStylesArray(parsed);
      const first = styles?.find((entry) => typeof entry === "string");
      if (typeof first === "string" && existsSync4(join4(cwd, first))) {
        return first;
      }
    } catch {
    }
  }
  return void 0;
}
function findStylesArray(value) {
  if (!value || typeof value !== "object") {
    return void 0;
  }
  const record = value;
  if (Array.isArray(record["styles"])) {
    return record["styles"];
  }
  for (const nested of Object.values(record)) {
    const found = findStylesArray(nested);
    if (found) {
      return found;
    }
  }
  return void 0;
}
function toTokensUsePath(stylesFileAbs, componentsDirAbs) {
  const to = join4(componentsDirAbs, "theme", "tokens");
  let rel = relative(dirname2(stylesFileAbs), to).replace(/\\/g, "/");
  if (!rel.startsWith(".")) {
    rel = `./${rel}`;
  }
  return rel;
}
function buildStylesSnippet(usePath) {
  const typographyPath = usePath.replace(/tokens$/, "typography");
  return `
@use '${usePath}';
@use '${typographyPath}';

// Load Inter (link tag, Google Fonts, or @fontsource/inter) so --el-font-sans resolves.
// Text utilities: .el-text-h1 \u2026 .el-text-muted, .el-text-blockquote, .el-text-inline-code
`;
}
function patchStylesFile(cwd, stylesRelativePath, componentsDir) {
  const stylesAbs = join4(cwd, stylesRelativePath);
  if (!existsSync4(stylesAbs)) {
    return false;
  }
  const existing = readFileSync2(stylesAbs, "utf8");
  if (existing.includes(STYLES_SNIPPET_MARKER)) {
    return false;
  }
  const usePath = toTokensUsePath(stylesAbs, join4(cwd, componentsDir));
  writeFileSync2(stylesAbs, `${existing.trimEnd()}
${buildStylesSnippet(usePath)}`, "utf8");
  return true;
}

// packages/cli/src/lib/init.ts
async function initCommand(options) {
  const { cwd, quiet } = options;
  const log = (...args) => {
    if (!quiet) {
      console.log(...args);
    }
  };
  if (!isAngularProject(cwd)) {
    throw new Error(
      "This does not look like an Angular project. Expected @angular/core in package.json, or angular.json / project.json."
    );
  }
  const interactive = isInteractive(options.yes) && !quiet;
  const configPath = join5(cwd, CONFIG_FILENAME);
  const existing = existsSync5(configPath) ? readConfig(cwd) : void 0;
  const componentsDir = existing?.componentsDir ?? options.path ?? await promptText(
    "Components directory (where El* source will be copied)",
    DEFAULT_COMPONENTS_DIR,
    interactive
  );
  const createdConfig = !existing;
  if (!existing) {
    writeConfig(cwd, { componentsDir });
    ensureComponentsDir(cwd, componentsDir);
    log(`Created ${CONFIG_FILENAME}`);
    log(`Components directory: ${componentsDir}`);
  } else {
    ensureComponentsDir(cwd, existing.componentsDir);
    log(`${CONFIG_FILENAME} already exists. Components directory: ${existing.componentsDir}`);
  }
  const installTheme = options.skipTheme ? false : await promptYesNo("Install theme tokens now? (recommended)", true, interactive);
  if (!installTheme) {
    log("Skipped theme. Run `npx @ng-elemental/cli add theme` later to copy tokens.");
    return {
      componentsDir,
      createdConfig,
      themeInstalled: existsSync5(join5(cwd, componentsDir, "theme")),
      stylesPatched: false
    };
  }
  const copied = copyRegistryComponent(cwd, "theme", { skipIfExists: true });
  if (copied) {
    log(`Added theme to ${componentsDir}/theme`);
  } else {
    log(`Theme already installed at ${componentsDir}/theme`);
  }
  const detected = options.styles ?? detectStylesPath(cwd);
  const stylesPath = options.styles ?? (detected ? await promptText("Global stylesheet to import tokens", detected, interactive) : void 0);
  let stylesPatched = false;
  if (stylesPath && existsSync5(join5(cwd, stylesPath))) {
    stylesPatched = patchStylesFile(cwd, stylesPath, componentsDir);
    if (stylesPatched) {
      log(`Updated ${stylesPath} with theme tokens`);
    }
  } else {
    printStylesSnippet(cwd, componentsDir, log);
  }
  printThemeNextSteps(componentsDir, log);
  return {
    componentsDir,
    createdConfig,
    themeInstalled: true,
    stylesPath,
    stylesPatched
  };
}
function printStylesSnippet(cwd, componentsDir, log) {
  const usePath = toTokensUsePath(join5(cwd, "src/styles.scss"), join5(cwd, componentsDir));
  log("No global stylesheet found. Add this to your styles file (for example src/styles.scss):");
  log(buildStylesSnippet(usePath));
}
function printThemeNextSteps(componentsDir, log) {
  log("");
  log("Next steps:");
  log(`  1. Edit the BRAND block in ${componentsDir}/theme/tokens.scss`);
  log("  2. Optional dark mode: provideElTheme({ mode: 'light' }) in app.config.ts");
  log("  3. Add components: npx @ng-elemental/cli add button");
}

// packages/mcp/src/lib/server.ts
import { z } from "zod";

// packages/mcp/src/lib/actions.ts
import { existsSync as existsSync7, readdirSync as readdirSync2, readFileSync as readFileSync4 } from "node:fs";
import { join as join7 } from "node:path";

// packages/mcp/src/lib/guidelines.ts
import { existsSync as existsSync6, readFileSync as readFileSync3 } from "node:fs";
import { join as join6 } from "node:path";

// packages/mcp/src/lib/module-dir.ts
import { dirname as dirname3 } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
function moduleDir(importMetaUrl) {
  const cjsDir = readCjsDirname();
  if (cjsDir) {
    return cjsDir;
  }
  if (typeof importMetaUrl === "string" && importMetaUrl.length > 0) {
    return dirname3(fileURLToPath2(importMetaUrl));
  }
  throw new Error("Cannot resolve module directory");
}
function readCjsDirname() {
  return typeof __dirname === "string" && __dirname.length > 0 ? __dirname : void 0;
}

// packages/mcp/src/lib/guidelines.ts
var SERVER_INSTRUCTIONS = "Use NgElemental MCP for El* widgets. Call get_guidelines first, then search_components or get_component for metadata. Use get_component_source and get_component_examples to understand implementation details. Use install_components to get CLI commands for the user to run \u2014 never copy-paste files manually. Do not invent parallel CSS or SVG widgets. Never import from @ng-elemental/ui in a consumer app.";
var GET_GUIDELINES_DESCRIPTION = "Call this before adding or implementing NgElemental UI. Returns design rules and the page-integration playbook.";
function loadGuidelines() {
  return readFileSync3(guidelinesPath(), "utf8");
}
function guidelinesPath() {
  const here = moduleDir(import.meta.url);
  const candidates = [
    join6(here, "guidelines.md"),
    join6(here, "src/lib/guidelines.md"),
    join6(here, "../src/lib/guidelines.md"),
    join6(here, "../../src/lib/guidelines.md"),
    join6(process.cwd(), "packages/mcp/src/lib/guidelines.md")
  ];
  for (const candidate of candidates) {
    if (existsSync6(candidate)) {
      return candidate;
    }
  }
  throw new Error(`NgElemental guidelines.md not found (looked next to ${here})`);
}

// packages/mcp/src/lib/actions.ts
function resolveCwd(cwd) {
  return cwd ?? process.cwd();
}
function compactCatalog(entry) {
  return {
    name: entry.name,
    title: entry.title,
    kind: entry.kind,
    description: entry.description,
    keywords: [...entry.keywords],
    selectors: [...entry.selectors],
    classNames: [...entry.classNames],
    docsPath: entry.docsPath,
    category: entry.category
  };
}
function searchComponents(query, kind) {
  return searchCatalog(query, { kind });
}
function listComponents(kind) {
  return listCatalog({ kind });
}
function formatWireIn(entry, importPath) {
  const classList = entry.classNames.join(", ");
  const lines = [
    "## Wire it in",
    "",
    `import { ${classList} } from '${importPath}';`,
    "",
    `@Component({`,
    `  imports: [${classList}],`,
    `})`,
    "",
    entry.usage
  ];
  if (entry.registryDependencies.length > 0) {
    lines.push("", `alsoAdd: ${entry.registryDependencies.join(", ")}`);
  }
  if (entry.npmDependencies.length > 0) {
    lines.push(`npmDependencies: ${entry.npmDependencies.join(", ")}`);
  }
  lines.push("", "Follow NgElemental Design Guidelines (call get_guidelines).");
  return lines.join("\n");
}
function describeComponent(name, cwd) {
  const entry = getCatalogEntry(name);
  const config = tryReadConfig(cwd);
  const importPath = toAppImportPath(config?.componentsDir ?? "src/app/ui", entry.name);
  const payload = {
    ...compactCatalog(entry),
    usage: entry.usage,
    registryDependencies: [...entry.registryDependencies],
    npmDependencies: [...entry.npmDependencies],
    importPath,
    componentsDir: config?.componentsDir ?? "src/app/ui"
  };
  return `${JSON.stringify(payload, null, 2)}

${formatWireIn(entry, importPath)}`;
}
function getInstallInstructions(names, cwd) {
  if (names.length === 0) {
    throw new Error("Provide at least one component name.");
  }
  const config = tryReadConfig(cwd);
  const allDeps = collectRegistryDependencies(names);
  const npmDeps = /* @__PURE__ */ new Set();
  for (const name of [...names, ...allDeps]) {
    const entry = getCatalogEntry(name);
    for (const dep of entry.npmDependencies) {
      npmDeps.add(dep);
    }
  }
  const lines = [
    "## Installation Commands",
    "",
    "Ask the user to run the following commands in their terminal:",
    ""
  ];
  if (!config) {
    lines.push("```bash", "# Initialize NgElemental (creates elemental.json)", "npx @ng-elemental/cli init", "```", "");
  }
  lines.push("```bash", `# Add component${names.length > 1 ? "s" : ""}`, `npx @ng-elemental/cli add ${names.join(" ")}`, "```");
  if (npmDeps.size > 0) {
    lines.push("", "```bash", "# Install required npm dependencies", `npm install ${[...npmDeps].join(" ")}`, "```");
  }
  lines.push("", "## After installation", "");
  for (const name of names) {
    const entry = getCatalogEntry(name);
    const importPath = toAppImportPath(config?.componentsDir ?? "src/app/ui", entry.name);
    lines.push(formatWireIn(entry, importPath), "");
  }
  lines.push("> **Important**: Do NOT copy-paste component source files manually. Always use the CLI to ensure dependencies and configuration are handled correctly.");
  return lines.join("\n");
}
function resolveUiSourceDir(name) {
  const here = moduleDir(import.meta.url);
  const candidates = [
    join7(here, "ui-source", name),
    join7(here, "../ui-source", name),
    join7(here, "../../../../packages/ui/src/lib", name),
    join7(process.cwd(), "packages/ui/src/lib", name)
  ];
  for (const dir of candidates) {
    if (existsSync7(dir)) return dir;
  }
  return null;
}
function getComponentSource(name) {
  const entry = getCatalogEntry(name);
  const sourceDir = resolveUiSourceDir(name);
  if (!sourceDir) {
    return `Source files for "${name}" are not available in the MCP server context. Use get_component for metadata and usage instead.`;
  }
  const files = readdirSync2(sourceDir).filter(
    (f) => /\.(ts|html|scss)$/.test(f) && !f.includes(".spec.") && !f.includes(".stories.")
  );
  const sections = [`# ${entry.title} \u2014 Source Code
`];
  for (const file of files.sort()) {
    const content = readFileSync4(join7(sourceDir, file), "utf8");
    const ext = file.split(".").pop() ?? "";
    sections.push(`## ${file}

\`\`\`${ext}
${content}
\`\`\`
`);
  }
  return sections.join("\n");
}
function getComponentExamples(name) {
  const entry = getCatalogEntry(name);
  const sourceDir = resolveUiSourceDir(name);
  if (!sourceDir) {
    return `Examples for "${name}" are not available. Use the usage field from get_component instead.`;
  }
  const storyFiles = readdirSync2(sourceDir).filter((f) => f.includes(".stories."));
  if (storyFiles.length === 0) {
    return `# ${entry.title} \u2014 Examples

No Storybook stories found. Basic usage:

\`\`\`html
${entry.usage}
\`\`\``;
  }
  const sections = [`# ${entry.title} \u2014 Examples (Storybook Stories)
`];
  for (const file of storyFiles) {
    const content = readFileSync4(join7(sourceDir, file), "utf8");
    sections.push(`## ${file}

\`\`\`typescript
${content}
\`\`\`
`);
  }
  return sections.join("\n");
}
function guidelinesText() {
  return loadGuidelines();
}
function tryReadConfig(cwd) {
  try {
    return readConfig(cwd);
  } catch {
    return void 0;
  }
}
function collectRegistryDependencies(names) {
  const extras = /* @__PURE__ */ new Set();
  const visit = (name) => {
    for (const dep of getCatalogEntry(name).registryDependencies) {
      if (!names.includes(dep) && !extras.has(dep)) {
        extras.add(dep);
        visit(dep);
      }
    }
  };
  for (const name of names) {
    visit(name);
  }
  return [...extras];
}

// packages/mcp/src/lib/init-project.ts
async function initProject(options) {
  const result = await initCommand({
    cwd: options.cwd,
    yes: true,
    path: options.path,
    skipTheme: options.skipTheme,
    quiet: true
  });
  return JSON.stringify(result, null, 2);
}

// packages/mcp/src/lib/package-info.ts
import { existsSync as existsSync8, readFileSync as readFileSync5 } from "node:fs";
import { join as join8 } from "node:path";
function mcpPackageVersion() {
  const here = moduleDir(import.meta.url);
  const candidates = [
    join8(here, "package.json"),
    join8(here, "../package.json"),
    join8(here, "../../package.json"),
    join8(process.cwd(), "packages/mcp/package.json")
  ];
  for (const candidate of candidates) {
    if (!existsSync8(candidate)) {
      continue;
    }
    try {
      const pkg = JSON.parse(readFileSync5(candidate, "utf8"));
      if (pkg.name === "@ng-elemental/mcp" && typeof pkg.version === "string" && pkg.version.length > 0) {
        return pkg.version;
      }
    } catch {
    }
  }
  throw new Error(`Could not resolve @ng-elemental/mcp version (looked next to ${here})`);
}

// packages/mcp/src/lib/server.ts
var KIND = z.enum(["component", "directive", "pipe", "service", "theme"]).optional();
function createNgElementalServer() {
  const server = new McpServer(
    { name: "ng-elemental", version: mcpPackageVersion() },
    { instructions: SERVER_INSTRUCTIONS }
  );
  server.registerTool(
    "get_guidelines",
    {
      title: "NgElemental guidelines",
      description: GET_GUIDELINES_DESCRIPTION,
      inputSchema: z.object({})
    },
    () => textResult(guidelinesText())
  );
  server.registerTool(
    "search_components",
    {
      title: "Search components",
      description: "Search NgElemental components by name, keyword, or intent (e.g. dropdown, modal, snackbar). Default entry point.",
      inputSchema: z.object({
        query: z.string().describe("Search query such as dropdown, modal, or button"),
        kind: KIND.describe("Optional kind filter")
      })
    },
    ({ query, kind }) => {
      const matches = searchComponents(query, kind);
      if (matches.length === 0) {
        const suggestions = suggestCatalogNames(query, 3, { kind });
        const hint = suggestions.length > 0 ? ` Did you mean ${suggestions.map((name) => `"${name}"`).join(", ")}?` : "";
        return textResult(`No components match "${query}".${hint} Try a different query or call list_components.`);
      }
      return textResult(JSON.stringify(matches.map(compactCatalog), null, 2));
    }
  );
  server.registerTool(
    "list_components",
    {
      title: "List components",
      description: "List NgElemental copy-paste components. Optionally filter by kind.",
      inputSchema: z.object({
        kind: KIND.describe("Optional kind filter")
      })
    },
    ({ kind }) => textResult(JSON.stringify(listComponents(kind).map(compactCatalog), null, 2))
  );
  server.registerTool(
    "get_component",
    {
      title: "Get component",
      description: "Get metadata, usage, registry/npm dependencies, import path, and a wire-in checklist for one component.",
      inputSchema: z.object({
        name: z.string().describe("Catalog name such as button or dialog"),
        cwd: z.string().optional().describe("Project root. Defaults to process.cwd()")
      })
    },
    ({ name, cwd }) => textResult(describeComponent(name, resolveCwd(cwd)))
  );
  server.registerTool(
    "install_components",
    {
      title: "Install components",
      description: "Get CLI commands the user should run to install one or more NgElemental components. Does NOT run the commands \u2014 present them to the user. Includes registry and npm dependencies.",
      inputSchema: z.object({
        names: z.array(z.string()).min(1).describe("Catalog names to install"),
        cwd: z.string().optional().describe("Project root. Defaults to process.cwd()")
      })
    },
    ({ names, cwd }) => textResult(getInstallInstructions(names, resolveCwd(cwd)))
  );
  server.registerTool(
    "get_component_source",
    {
      title: "Get component source",
      description: "Get the full source code (TypeScript, HTML, SCSS) of a component. Use this to understand the component API, inputs, outputs, and implementation details before using it.",
      inputSchema: z.object({
        name: z.string().describe("Catalog name such as button or dialog")
      })
    },
    ({ name }) => textResult(getComponentSource(name))
  );
  server.registerTool(
    "get_component_examples",
    {
      title: "Get component examples",
      description: "Get Storybook stories for a component showing real usage patterns, variants, and configurations. Helps the agent implement the component correctly.",
      inputSchema: z.object({
        name: z.string().describe("Catalog name such as button or dialog")
      })
    },
    ({ name }) => textResult(getComponentExamples(name))
  );
  server.registerTool(
    "init_project",
    {
      title: "Init project",
      description: "Create elemental.json and optionally install theme tokens. Non-interactive. Call if elemental.json is missing.",
      inputSchema: z.object({
        path: z.string().optional().describe("Components directory, default src/app/ui"),
        skipTheme: z.boolean().optional(),
        cwd: z.string().optional().describe("Project root. Defaults to process.cwd()")
      })
    },
    async ({ path, skipTheme, cwd }) => textResult(await initProject({ cwd: resolveCwd(cwd), path, skipTheme }))
  );
  server.registerResource(
    "guidelines",
    "ng-elemental://guidelines",
    {
      title: "NgElemental Design Guidelines",
      mimeType: "text/markdown"
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/markdown",
          text: guidelinesText()
        }
      ]
    })
  );
  return server;
}
function textResult(text) {
  return { content: [{ type: "text", text }] };
}

// packages/mcp/src/vercel-handler.ts
var mcp = createMcpHandler(
  () => createNgElementalServer(),
  { legacy: "stateless" }
);
var vercel_handler_default = {
  fetch(request) {
    if (request.method === "OPTIONS") {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return mcp.fetch(request);
  }
};
export {
  vercel_handler_default as default
};
