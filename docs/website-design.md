# Website design direction

How the docs site at ng-elemental.co.in should look, read, and be built. Every pull request that changes the website
follows this file. If a PR needs to break a rule, change this file in the same PR and say why.

The `ng-elemental-website` skill in `.claude/skills/` turns these rules into a build process and a review checklist
that coding agents load for website work; keep the two in step.

The short version: the site is a reference manual for people who are about to paste our code into their app. It
should feel like a well-kept README with live examples, not a product launch page. Show real code and real
components, say exactly what they do, and remove everything that is only there to look busy.

## 1. Audit (December 2026, master at 404b27b)

Pages captured at 1440 px and 375 px, light and dark: landing (`/`), Introduction (`/docs`), Installation, MCP,
Theming, and two component pages (Button, Table). The screenshots are attached to the W1 pull request.

### Patterns that read as generated, not designed

| #   | Pattern                                                                                                                                                                                                                          | Where                                                      | Why it hurts                                                                                                                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1  | Slogan hero with an em dash: "Angular UI you own — copy-paste source, not a black box"                                                                                                                                           | Landing `h1`                                               | Says the same thing twice; "not a black box" also appears on `/docs`. A first-time visitor still can't see what using it looks like.                                                                                                 |
| P2  | Stacked vague adjectives: "Composable, accessible components with thoughtful defaults"                                                                                                                                           | Landing sub-heading                                        | Every UI library claims these words. None of them is checkable.                                                                                                                                                                      |
| P3  | Showcase collage: 11 mock app cards (Northwind workspace, Sprint 42, Maya Chen chat…) in a 3-column grid with ragged bottoms and empty gaps                                                                                      | Landing, below the hero                                    | Uniform cards, mixed heights and fake product names read as filler. The grid bleeds wider than the hero column (80 rem against 72 rem), so the left edges don't line up. It is most of the page's height and none of it is copyable. |
| P4  | Decorative effects: `backdrop-filter: blur(8px)` on both headers, gradient `mask-image` fades on the showcase                                                                                                                    | `landing.scss`, `doc-layout.scss`, `landing-showcase.scss` | Effects with no job. The fade hides content the reader may want to see.                                                                                                                                                              |
| P5  | Duplicate calls to action: "Get started" appears in the header and in the hero, next to "View components", which links to Button                                                                                                 | Landing                                                    | Two identical buttons in one viewport; "View components" lands on one component, not the catalog.                                                                                                                                    |
| P6  | Section titles that describe nothing: "Install your way", "What makes it different"                                                                                                                                              | Landing, `/docs`                                           | A heading should tell the reader what is underneath it.                                                                                                                                                                              |
| P7  | Hand-maintained catalog list of 50 links with one-line taglines ("Material Design 3 checkbox with label text")                                                                                                                   | `/docs` "Available components"                             | It drifts: 12 pages in the sidebar are missing from it (including radio, textarea, command and timeline), and every link is broken (see B1).                                                                                         |
| P8  | Heavy code-block chrome: grey header bar with the language name ("shell", "scss") above a grey body, on every block                                                                                                              | All docs pages                                             | The label adds nothing (the code shows what it is) and roughly doubles the visual weight of a short snippet.                                                                                                                         |
| P9  | Example frames with nothing in them: a 230 px bordered box around one centred button, repeated for Primary, Secondary, Outline, Ghost and more                                                                                   | Component pages (Button has 14 frames)                     | The reader scrolls through 1 500 px of empty boxes to compare four variants that fit on one row.                                                                                                                                     |
| P10 | Copy that explains the obvious or hedges: "Displays a button or a component that looks like a button."; "Use the CLI yourself, or point Cursor and Claude at the hosted MCP server — both land the same source in your project." | Button lead, landing                                       | Long sentences with dashes and no new information.                                                                                                                                                                                   |
| P11 | Badges as decoration: version pill in brand blue next to the logo, "New" pills inside the showcase                                                                                                                               | Header, showcase                                           | Colour that doesn't carry meaning.                                                                                                                                                                                                   |

### Bugs found while auditing (fix in the W PR that owns the page)

| #   | Bug                                                                                                                                                                                 | Owner                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| B1  | Every link in `/docs` "Available components" points to `/components/<name>`, which hits the `**` route and redirects to the landing page. They should be `/docs/components/<name>`. | W8 (or any earlier W PR touching `home.html`)              |
| B2  | Landing at 375 px scrolls sideways: the header's "Get started" button ends at 424 px (`.landing-nav__actions`).                                                                     | W3                                                         |
| B3  | The sidebar sorts items alphabetically (`sortSections` in `doc-layout.ts`), so "Installation" sits above "Introduction" and guides are not in reading order.                        | W2                                                         |
| B4  | The on-page TOC keeps "Installation" highlighted on component pages after scrolling well past it.                                                                                   | W2                                                         |
| B5  | The header says v1.1.0 (`DOCS_VERSION` in `nav.ts` is hard-coded) while 1.2.0 is in release.                                                                                        | W2: read it from `packages/cli/package.json` at build time |
| B6  | The initial bundle is 857 kB against a 500 kB budget.                                                                                                                               | W10                                                        |

## 2. Principles

1. **Code first.** If a sentence can be replaced by a 3-line snippet, use the snippet. The first screen of the landing
   page shows the `npx` command and the markup it gives you.
2. **Show the real component.** Examples use El* components with realistic data (an invoice list, a release
   checklist), never mock app chrome built for the screenshot.
3. **One accent colour, used for meaning.** It marks links, the current place and focus. Everything else is neutral.
4. **Dense, not cramped.** Related things sit together (all button variants in one example row). Whitespace
   separates sections, not individual widgets.
5. **Motion comes from our own components.** Use reveal, count-up, animated-list and the others where they explain a
   change or show the library. No other animation code, and nothing that keeps moving next to text people read. No
   gradients behind text, blurs, emoji, or stock illustrations.

## 3. Type

One family for text (Inter, already loaded through `--el-font-sans`) and one for code (`--el-font-mono`). No
display face.

| Role                     | Size / line height                            | Weight | Notes                                                                  |
| ------------------------ | --------------------------------------------- | ------ | ---------------------------------------------------------------------- |
| Page title (`h1`)        | 2rem / 2.5rem (1.75rem / 2.25rem under 40rem) | 650    | `letter-spacing: -0.02em`. One per page.                               |
| Section (`h2`)           | 1.25rem / 1.75rem                             | 600    | 3rem above, 0.75rem below. Has an anchor link on hover.                |
| Sub-section (`h3`)       | 1rem / 1.5rem                                 | 600    | API table titles, recipe parts.                                        |
| Lead paragraph           | 1.0625rem / 1.75rem                           | 400    | Only under `h1`, at most 2 sentences, `--el-color-on-surface-variant`. |
| Body                     | 0.9375rem / 1.625rem                          | 400    | Docs prose. The landing page uses the same size.                       |
| Small / meta             | 0.8125rem / 1.25rem                           | 400    | Table cells, captions, TOC, sidebar items.                             |
| Code (inline and block)  | 0.8125rem / 1.375rem                          | 400    | Inline code: `surface-container` background, no border.                |
| Overline (sidebar group) | 0.75rem / 1rem                                | 600    | Sentence case, not uppercase, `on-surface-variant`.                    |

- Measure: prose blocks max 42rem (about 75 characters). Example frames and tables may use the full content column.
- No bold for emphasis inside sentences. Use `code` for names, and a link if the thing has a page.
- Numbers in tables and counts use `font-variant-numeric: tabular-nums`.

## 4. Spacing

A 0.25rem base, using the library's `--el-space-*` tokens only:

- Inside a component (padding, icon gaps): `--el-space-1` to `--el-space-3`.
- Between a heading and its content: `--el-space-3`.
- Between paragraphs, or between a paragraph and an example: `--el-space-4`.
- Between sections: `--el-space-12` (3rem). Never more; a bigger gap reads as the end of the page.
- Page gutters: 1rem below 48rem, 2rem above. The content column is 46rem, centred in the space
  it has. A page whose component needs the room (Table) uses `docs-page--wide`, 64rem, where text stays at 46rem.
  The sidebar is 15rem from 48rem and there is a
  13rem TOC from 68.75rem. Below 68.75rem the TOC is hidden for now; folding it into an "On this page" disclosure under
  the title belongs to the W4 page template, which owns what sits under the title.

### Units and building blocks

- No `px` anywhere in styles, templates or inline styles. Sizes are `rem` (or `em` for type-relative values), spacing
  is `--el-space-*`, borders are `--el-border-width` / `--el-border-width-thick`, radii are `--el-radius-*`. Media
  queries use `rem` too, and so do `matchMedia` queries in TypeScript. Measurements read at runtime
  (`getBoundingClientRect`, `innerHeight`) are the only pixel numbers, and any offset added to them is derived from rem.
- Build the site from ng-elemental components (`el-button`, `el-nav`, `el-drawer`, `el-tabs`, `el-card` and the rest)
  and the library's tokens and BEM conventions. Hand-rolled markup and one-off styles are allowed only where no
  component fits, and the PR says why.
- Import each component from its own file (`@ng-elemental/ui/button/button`), never from `@ng-elemental/ui`. The
  barrel put the whole library in the first chunk (857 kB). ESLint rejects barrel imports under `src/`, and the
  production build fails above 500 kB initial.

## 5. Colour

- Surfaces: `--el-color-surface` for the page and example frames, `surface-container-low` for the sidebar
  and code. Three steps at most on any screen.
- Lines: `--el-color-outline-variant` at `--el-border-width`. A section never gets both a border and a background change.
- Text: `on-surface` for body, `on-surface-variant` for leads, meta and captions.
- Accent: `--docs-accent`, an indigo mixed from theme tokens in `src/styles.scss`, only for links, the current entry of
  "On this page" and focus rings on the site's own elements. Links in text are also underlined, so colour is not the only
  sign. The one main button per view is `--el-color-primary`, the text colour of the neutral theme.
- Mark: `src/app/ui/site-mark.ts`, one colour, next to the name in headers and in the footer. `public/favicon.svg` has the
  same shapes and `public/favicon.ico` is made from it.
- Status colours (`success`, `warning`, `error`) only for status: changelog tags, the "Not included" callouts,
  diff lines.
- Dark mode is a token swap. A page must not need dark-only overrides. If it does, the page is using a raw colour.
- No hex values in site SCSS, same rule as the library.

## 6. Page templates

### 6.1 Shell (W2)

- Header, 3.5rem, solid `surface`, `--el-border-width` bottom line, no blur. Left: `app-site-brand`, the mark, the name and a plain version number in
  `on-surface-variant` (no pill). Centre-left: Docs, Components, GitHub. Right: search (`el-command`, Ctrl/Cmd+K),
  theme toggle. There is no "Get started" button in the header.
- Sidebar follows issue #150: Getting started, Tooling (CLI, MCP), Foundations (theming, tokens, dark mode,
  typography, theme generator), Components grouped by kind (Layout, Forms, Data display, Navigation, Overlays,
  Feedback, Utility), Reference (changelog, roadmap, contributing). Items keep authored order; only the component
  groups are alphabetical. Each component page is one row in `COMPONENT_PAGES` (`src/app/docs/nav.ts`) with its
  group; the sidebar, search and pager are built from that list. (`catalog.ts` categories are only `layout`,
  `components` and `theming`, and importing the CLI catalog would put every usage string in the site bundle.)
- Until the CLI, tokens, dark mode, typography and theme generator pages exist, the sidebar lists only pages that
  do, and Reference links to the files on GitHub. The header keeps the theme generator button until W9 gives it a
  route.
- The sidebar is `el-sidebar`. On phones it opens as a sheet from a "Menu" button. It closes on navigation and returns focus to
  the button.
- Sidebar rows are links (`href`), so they open in a new tab; a plain click navigates in the app.
- The TOC lists `h2` only. The active item is the last `h2` whose top has passed the line under the header; at the
  bottom of the page it is the last one.

### 6.2 Landing page

The home page shows the whole design system. No part takes more than one section, and nothing on it is a
screenshot: every preview is the real El* component, so it follows the theme playground, the colour, radius,
density, font and dark mode live.

1. Hero: the `h1`, one paragraph that names the parts with counts from `nav.ts`, two links and the `add` command.
   Beside it a mosaic of live screens: an invoice form, a stat with a sparkline, a command menu, a team list and a
   deploy status with a border beam, a loader and shiny text. The `h1` is plain text, never animated in.
2. One system, six parts: a tile each for Components, Motion, Charts, Blocks, Theming and Tooling, with a small
   live demo, one fact whose number comes from the code, and a link to its docs.
3. Try the components: `el-tabs` with Forms (the default), Data, Overlays, Charts, Agent UI and Planning. Each tab
   is a working screen that names its components as links and loads with `@defer (on viewport)`.
4. Make it look like your product: the theme playground (colour, radius, density, font, light and dark). It sets
   `--el-*` variables on the root element, so the whole page and its overlays follow, and it shows them as CSS.
   The variables are removed when the visitor leaves the page.
5. Motion: six tiles. Loops pause off screen and stop under reduced motion.
6. Blocks: four blocks rendered live inside a fixed-size frame and scaled down (`app-landing-scaled`), inert,
   with Copy block and a link to each block page.
7. Install with the CLI or your coding agent: init, add, update and verify with output pasted from a real run
   of the built CLI, next to the MCP config.
8. What you get (facts with a name or a number), Browse everything (one card per sidebar group with its page
   count, generated from `DOC_NAV`), the end call to action, and the footer (`app-site-footer`): licence, GitHub,
   npm, Docs, Contact, Privacy. One line. `/contact` and `/privacy` use it too.

Sections below the hero load with `@defer (on viewport)` behind placeholders that reserve their height. Sample
data reads as sample data.

### 6.3 Component page (W4, applied in W5–W7)

Fixed order. Leave a section out when it doesn't apply, but never reorder:

1. Title, then a lead of 1–2 sentences: what it is and when to reach for it instead of the nearest alternative
   ("Use Select when the options are known; use Autocomplete when users type to search").
2. Preview: one example frame showing the common case, 18rem high or more, so the component is the first thing seen.
3. Installation: the `npx … add <name>` command, plus the dependencies it needs ("needs `icon`").
4. Usage: the import line and the smallest working markup.
5. Examples: one `h2` each, named by the task ("Saving the order", "Disabled while saving"), not by the prop.
   Variants of one prop go in one frame, in one row. Four to six examples are enough. Leave out what the API table
   already says.
6. API: inputs, outputs, slots/templates and methods as separate tables with Name, Type, Default and Description.
   Generated from the component source where possible.
7. Accessibility: roles, keyboard table, what is announced. Written as facts, not promises.
8. Tokens: which `--el-*` tokens the component reads, plus one scoped-override snippet.

Example frames (`app-docs-example`): `surface` background, `--el-border-width` `outline-variant` border,
`--el-radius-md`. Preview and Code are labelled `el-tabs` on top; the content is centred, at least 8rem high. The only
movement is the sliding tab indicator.

### 6.4 Guide pages (W8)

Installation, Theming, Typography, CLI, MCP. Each one is task-first: the `h2`s are things to do ("Add the theme",
"Switch to dark mode"), each followed by the exact command or snippet and the expected result. Requirements go at the
top in a 2-column table (Angular 22+, Node 24+). No "Overview" section that restates the lead.

### 6.5 Code blocks

- No header bar or language label. A copy button, icon only (`ariaLabel="Copy code"`), sits top-right and is always
  visible.
- Code is coloured by `src/app/docs/ui/highlight.ts`, our own small tokenizer for templates, TypeScript, SCSS and shell
  commands. The colours are the `--docs-code-*` roles in `src/styles.scss`, mixed from theme tokens. Each keeps 4.5:1 on
  `surface-container-low` in both modes.
- Blocks taller than 28rem scroll.
- Shell commands are one block per task, without `$` prompts, so copy gives a runnable command.
- Long lines scroll horizontally inside the block; the page itself never scrolls sideways.

### 6.6 Motion pages (X2)

- Effects appear only inside an `app-docs-motion-preview` frame. Outside it, pages come in
  with one short rise and the marker of the sidebar and page contents slides. The landing page uses more, see 6.2.
- Text on the first screen is never faded in from transparent: a fade holds back Largest Contentful Paint by the length
  of the animation. The docs page rise moves blocks 0.5rem without a fade, and leaves the header and the block under it
  still. On the landing page the paragraph under the `h1` and its two links are there from the start.
- Nothing auto-plays above the fold except the preview being documented, and loops in previews pause off-screen.
- Every preview has Replay and a Reduced motion switch scoped to the preview, so a reader can check that the
  effect honours it. The switch must visibly change the preview.
- Prop panels use El* controls (slider, segmented button, select, slide toggle, input), and the code under the
  preview reflects the current values, so it can be copied as is.
- Motion components live in the **Motion** sidebar group, after the `/docs/motion` overview, at
  `/docs/components/<name>`.

## 7. Voice and copy

Write like the maintainer answering a colleague's question in a PR review: short, specific, and willing to say what
something does not do.

Rules:

- Lead with the fact. "Sizes reset on reload; the group does not persist them." Not "Note that, currently…".
- Name the thing. Say `minColumnWidth` and "a 20rem-wide screen", not "flexible configuration" or "small devices".
- One idea per sentence. If a sentence has an em dash, split it into two sentences.
- Use examples from real apps (invoices, release checklists, support tickets), not "Item 1", "Lorem" or invented
  SaaS brands.
- Say what is missing. Each component page ends its examples with a "Not supported yet" line when something
  obvious is missing (for example, horizontal orientation).
- Banned: seamless, powerful, robust, effortless, beautiful, modern, blazing, supercharge, elevate, unlock, delightful,
  thoughtful defaults, best-in-class, "out of the box", "and much more", exclamation marks, emoji.
- Headings are sentence case and describe the content: "Install with the CLI", not "Install your way".
- Every claim is true of the code on master: counts, sizes, timings, keys, roles, defaults, commands, flags and command output. Check each against the source or produce it from the code (`COMPONENT_PAGES.length`, a real CLI run). A PR that changes behaviour updates every page that describes it. Planned features are never described as available.

Before and after, from the current site:

| Now                                                         | Instead                                                                                              |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Angular UI you own — copy-paste source, not a black box     | Angular components you copy into your project.                                                       |
| Composable, accessible components with thoughtful defaults. | Each component is a TypeScript, HTML and SCSS file in `src/app/ui`. Change anything.                 |
| Displays a button or a component that looks like a button.  | Triggers an action. Use `variant` for emphasis and `href` to render a link that looks like a button. |
| What makes it different                                     | How it differs from an npm UI package                                                                |

## 8. Building pages

- Use the library's own El* components for site UI wherever one exists: `el-tabs` for install methods,
  `el-command` for search, `el-drawer` for the mobile nav, `el-button` for copy, and `el-separator`. Build a one-off
  only when no component fits, and note it in the PR.
- No new global CSS for one page. Page styles live in that page's component.
- Every page works at 20rem (a 320-pixel viewport) with no sideways scroll, and in both themes with no extra overrides.
- Keyboard: every interactive element is reachable and has a visible `:focus-visible` ring using
  `--el-color-primary`.

## 9. What every W pull request shows

- Before (master) and after (branch) screenshots of every page it touches: 1440 × 900 and 375 × 812 viewports, light and dark, side
  by side.
- A line per rule above that the PR applies, and any rule it breaks, with the reason.
- `nx run-many -t lint stylelint build` passes, and the initial bundle does not grow (W10 shrinks it).

## 10. Mapping to the backlog

| Item                                                         | Sections              |
| ------------------------------------------------------------ | --------------------- |
| W2 Docs shell                                                | 6.1, B3, B4, B5       |
| W3 Landing                                                   | 6.2, P1–P6, P11, B2   |
| W4 Component template (button, input, select, dialog, table) | 6.3, 6.5, P8, P9, P10 |
| W5–W7 Apply the template                                     | 6.3, 7                |
| W8 Guide pages                                               | 6.4, 7, P7, B1        |
| W9 Theme generator                                           | 5, 8                  |
| W10 Quality pass                                             | 4, 8, B6              |
