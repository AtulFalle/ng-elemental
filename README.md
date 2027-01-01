# NgElemental

Angular components you copy into your app: plain Angular + SCSS, no Tailwind, no CDK, no runtime package.
Comes with an MCP server so your coding agent installs real components instead of writing its own.

```sh
npx @ng-elemental/cli init
npx @ng-elemental/cli add dialog
```

<img src="docs/assets/demo-cli.gif" alt="Terminal: init and add dialog copy the files into src/app/ui; then the dialog opens in the app, in light and dark mode" width="800">

**New in 2.0:** every form control works with signal, reactive and template-driven forms · 151 icons of its own, so Font Awesome is no longer needed · `update` and `verify` for components you already copied · bar and line charts, chat messages, an input group, a sidebar app shell and 17 animated components. Coming from 1.x? Read [Upgrading from 1.x](CHANGELOG.md).

[Docs and live examples](https://ng-elemental.co.in/) · [Component catalog](https://ng-elemental.co.in/docs) · [Agent setup](#mcp--ai-agent-integration) · [npm (CLI)](https://www.npmjs.com/package/@ng-elemental/cli) · [npm (MCP)](https://www.npmjs.com/package/@ng-elemental/mcp)

[![npm version](https://img.shields.io/npm/v/@ng-elemental/cli.svg)](https://www.npmjs.com/package/@ng-elemental/cli)
[![MCP](https://img.shields.io/npm/v/@ng-elemental/mcp.svg?label=%40ng-elemental%2Fmcp)](https://www.npmjs.com/package/@ng-elemental/mcp)
[![Glama](https://img.shields.io/badge/Glama-MCP%20server-0F766E)](https://glama.ai/mcp/servers/AtulFalle/ng-elemental)
[![CLI monthly downloads](https://img.shields.io/npm/dm/@ng-elemental/cli.svg?label=CLI%20downloads%2Fmo)](https://www.npmjs.com/package/@ng-elemental/cli)
[![MCP monthly downloads](https://img.shields.io/npm/dm/@ng-elemental/mcp.svg?label=MCP%20downloads%2Fmo)](https://www.npmjs.com/package/@ng-elemental/mcp)
[![CI](https://github.com/AtulFalle/ng-elemental/actions/workflows/ci.yml/badge.svg)](https://github.com/AtulFalle/ng-elemental/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Website](https://img.shields.io/badge/website-ng--elemental.co.in-blue)](https://ng-elemental.co.in/)

The CLI writes each component's TypeScript, HTML and SCSS into your project. There is no runtime library to import and no version to pin: change styling, behaviour and structure as you would any first-party code.

---

## Contents

- [Why NgElemental](#why-ngelemental)
- [How it works](#how-it-works)
- [Five-minute quick start](#five-minute-quick-start)
- [Theming](#theming)
- [Typography](#typography)
- [Configuration](#configuration)
- [CLI reference](#cli-reference)
- [MCP / AI agent integration](#mcp--ai-agent-integration)
- [Component catalog](#component-catalog)
- [Component reference](#components)
- [Packages](#packages)
- [Contributing](#contributing)
- [Releasing (maintainers)](#releasing-maintainers)

---

## Why NgElemental

Most Angular UI libraries ship compiled packages. You get styled components, but you cannot touch the internals without forking the library. When the design system wants pixel-perfect control, accessibility requirements are strict, or the widget simply does not fit the use case — you are out of options.

NgElemental takes a different path: **components are source files, not a runtime dependency**. The CLI copies TypeScript, HTML, and SCSS into your project. From that point the code is yours. You modify it like any other first-party component, run your own lint and tests against it, and ship it without any NgElemental package in `node_modules`.

## How it works

```
Developer machine
│
├── npx @ng-elemental/cli init       # writes elemental.json + tokens.scss
└── npx @ng-elemental/cli add button # copies button.ts / button.html / button.scss
                                     # into src/app/ui/button/
```

After `add`, import the component the same way you import any Angular component in your own code:

```ts
import { ElButton } from './ui/button/button';
```

The NgElemental CLI and MCP packages are dev-time tools. The copied source has no runtime coupling to them.

**Compared to a traditional Angular component library:**

| | Traditional library | NgElemental |
| --- | --- | --- |
| Runtime dependency | Yes — `node_modules` | No — source only |
| Customization | Theme/API surface only | Full source access |
| Breaking changes | Every major version | You control your copy |
| Accessibility | Varies | WCAG 2.1 AA target, ARIA APG patterns |
| Tailwind required | Sometimes | No — encapsulated SCSS |

## Five-minute quick start

**Prerequisites:** Angular 22+, Node.js 24+.

```sh
# 1. Create a new Angular project (skip if you already have one)
npx @angular/cli@latest new my-app --routing --style=scss
cd my-app

# 2. Initialise NgElemental — writes elemental.json and installs theme tokens
npx @ng-elemental/cli init

# 3. Add a component
npx @ng-elemental/cli add button

# 4. Import and use it
```

Open `src/app/app.component.ts` and add `ElButton`:

```ts
import { Component } from '@angular/core';
import { ElButton } from './ui/button/button';

@Component({
  selector: 'app-root',
  imports: [ElButton],
  template: `<el-button variant="primary">Save</el-button>`,
})
export class AppComponent {}
```

```sh
# 5. Run the app
ng serve
```

That is the full loop. Add more components with `npx @ng-elemental/cli add <name> [more names…]`, for example `add input select checkbox`.

`init` flags:
- `--yes` — skip prompts (default path `src/app/ui`, installs theme)
- `--path <dir>` — custom path, useful for Nx monorepos (e.g. `libs/ui`)
- `--skip-theme` — install theme tokens separately later with `add theme`
- `--font inter|system|custom` and `--font-family "<name>"` — the font question: self-hosted Inter (default), the system font, or your own

## Requirements

- **Angular** 21 or later
- **Node.js** 24 or later (for the CLI)

Components use encapsulated SCSS with BEM-style class names and CSS design tokens. Tailwind is not required.

## Quick start

From any Angular 22+ project:

```sh
npx @ng-elemental/cli init
npx @ng-elemental/cli add button
```

`init` asks where to copy components (default: `src/app/ui`) and installs theme tokens. Use `--yes` in CI, `--path <dir>` for Nx or custom layouts, and `--skip-theme` to add theme tokens later.

`add` copies the selected component source into your project:

```
src/app/ui/button/
  button.ts
  button.html
  button.scss
```

Import it like any first-party component:

```ts
import { Component } from '@angular/core';
import { ElButton } from './ui/button/button';

@Component({
  selector: 'app-root',
  imports: [ElButton],
  template: `<el-button variant="primary" size="md">Save</el-button>`,
})
export class App {}
```

See the [five-minute quick start](#five-minute-quick-start) for the full developer journey from a fresh Angular project.

## Theming

Add `theme` (included with `init`, or `npx @ng-elemental/cli add theme`) to copy `tokens.scss` and optional `ElThemeService`. Import tokens once in global styles, then **edit the BRAND section** in `tokens.scss`:

```scss
@use './app/ui/theme/tokens';

:root {
  --el-color-primary: light-dark(#1f1f1f, #f5f5f5);
  --el-color-on-primary: light-dark(#fafafa, #1a1a1a);
  --el-color-surface: light-dark(#ffffff, #000000);
  --el-color-on-surface: light-dark(#000000, #ffffff);
}
```

Changing `--el-color-primary` updates buttons, chips, checkboxes, sliders, and other widgets. Unique sizes stay in each widget’s SCSS. Switch dark mode with `provideElTheme({ mode: 'dark' })` or `setMode('dark')` — TypeScript only toggles `data-el-theme` and `color-scheme` so `light-dark()` flips. `add theme --force` overwrites brand edits.

## Typography

Defaults are **Inter** (sans) plus a monospace stack, with a shadcn type scale in `tokens.scss` and utilities in `typography.scss` (`.el-text-h1` … `.el-text-muted`, blockquote, inline code).

```scss
@use './app/ui/theme/tokens';
@use './app/ui/theme/typography';
@use './app/ui/font-inter/inter'; // self-hosted Inter, from `init` or `add font-inter`
```

Widgets use `var(--el-font-sans)` / `var(--el-font-mono)`. `init` asks for the font: Inter (one self-hosted 48 KB variable file with its licence, nothing loaded from another server), your own font (it sets `--el-font-sans` to the family you name), or the system font. Pass `--font inter|system|custom` and `--font-family "<name>"` to skip the question. While Inter loads, an `Inter Fallback` face with matched metrics keeps text from shifting.

## Configuration

`elemental.json` controls where components are copied:

```json
{
  "componentsDir": "src/app/ui"
}
```

Change `componentsDir` during `init` (`--path` or the interactive prompt) if you prefer a different location.

## CLI reference

| Command | Description |
| --- | --- |
| `npx @ng-elemental/cli init [--yes] [--path <dir>] [--skip-theme]` | Create config, prompt for the components path, and install theme tokens |
| `npx @ng-elemental/cli list [--kind <kind>] [--category <name>] [--installed] [--json]` | Print the copy-paste catalog (name, title, kind), as a table or JSON |
| `npx @ng-elemental/cli add <name> [more names…] [--force] [--dry-run]` | Copy one or more components, plus missing dependencies, into your project |
| `npx @ng-elemental/cli update [name…] [--all] [--force] [--dry-run]` | List copied components with a newer version; with a name, update it and keep files you changed |
| `npx @ng-elemental/cli verify [--json]` | Check copied components for missing files, dependencies, npm packages and theme tokens, with the command that fixes each; exits 1 when something is missing |

Use `--force` with `add` to overwrite an existing component folder, or `--dry-run` to list the files it would write without copying anything.

See [packages/cli/README.md](packages/cli/README.md) for the full CLI reference.

## MCP / AI agent integration

NgElemental ships an [MCP (Model Context Protocol)](https://modelcontextprotocol.io/) server so AI coding agents — Cursor, Claude Code, VS Code Copilot, Codex, and compatible tools — can search, inspect, and install components without guessing CLI flags.

<img src="docs/assets/demo-agent.gif" alt="An agent calls search_components and install_components, runs the returned add command, and the Edit profile dialog works in the app" width="800">

```
Human developer  →  website / docs / CLI
AI coding agent  →  MCP server  →  NgElemental knowledge
```

### Configure locally (npx transport)

```sh
# Let the MCP CLI write the config for you:
npx @ng-elemental/mcp init --client cursor
```

Supported clients: `cursor`, `claude`, `vscode`, `codex`.

Or add manually to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ng-elemental": {
      "command": "npx",
      "args": ["-y", "@ng-elemental/mcp"]
    }
  }
}
```

### Configure with the remote HTTP endpoint

A production MCP server is deployed at `https://ng-elemental.co.in/mcp` with the website on every `master` commit. Pull requests and other branches are not deployed. Use the HTTP URL to avoid local `npx` startup time:

```json
{
  "mcpServers": {
    "ng-elemental": {
      "url": "https://ng-elemental.co.in/mcp"
    }
  }
}
```

### MCP tools

| Tool | What it does |
| --- | --- |
| `get_guidelines` | Design rules and page-integration playbook |
| `search_components` | Find widgets by name or intent |
| `list_components` | Full catalog dump |
| `get_component` | Metadata, usage, and wire-in checklist |
| `install_components` | Returns CLI commands for the agent to suggest to the user |
| `get_component_source` | Full source (TS, HTML, SCSS) to understand the API |
| `get_component_examples` | Storybook stories showing real usage patterns |
| `search_icons` | Find icons by name or meaning, with the const to import |
| `init_project` | Creates `elemental.json` and theme tokens |

The MCP server also exposes a resource `ng-elemental://guidelines`.

NgElemental MCP sits beside Angular CLI MCP (`npx @angular/cli mcp`). Use Angular MCP for workspace and builds; use NgElemental MCP for `El*` widgets.

See [packages/mcp/README.md](packages/mcp/README.md) for full MCP documentation.

## Component catalog

100+ accessible Angular components and 12 page blocks, distributed as source. Full API docs and live examples are on the [documentation website](https://ng-elemental.co.in/docs).

**Form controls**
`icon` · `button` · `label` · `form-error` · `field` · `input` · `input-group` · `number-input` · `otp-input` · `password-input` · `textarea` · `tag-input` · `checkbox` · `slide-toggle` · `rating` · `radio` · `select` · `autocomplete` · `calendar` · `datepicker` · `time-picker` · `color-picker` · `native-select` · `tree-select` · `cascader` · `mentions` · `transfer` · `inline-edit` · `rich-text` · `segmented-button` · `button-group` · `toggle` · `questionnaire` · `filter-bar`

**Data display**
`chip` · `badge` · `kbd` · `avatar` · `initials` (pipe) · `user-profile` · `card` · `key-value` · `code-block` · `diff` · `json-viewer` · `qr-code` · `stat` · `item` · `list` · `tree` · `sortable-list` · `kanban` · `table` · `column-selector` · `timeline` · `image` · `image-compare` · `progress` · `meter-group` · `slider` · `carousel` · `skeleton` · `breadcrumb` · `navigation` · `sidebar` · `attachment` · `chat`

**Charts** (add with `add charts/<name>`; `charts/core` comes with each)
`charts/core` · `charts/chart` · `charts/sparkline` · `charts/donut` · `charts/gauge` · `charts/radial-bar` · `charts/scatter` · `charts/radar` · `charts/heatmap`

**Layout**
`container` · `stack` · `grid` · `masonry` · `aspect-ratio` · `scroll-area` · `separator` · `resizable`

**Navigation & overlays**
`tabs` · `stepper` · `accordion` · `collapsible` · `menu` · `menubar` · `navigation-menu` · `anchor` · `fab` · `command` · `popover` · `hover-card` · `dialog` · `confirm` · `sheet` · `drawer` (all three share `overlay`: one scroll lock and the panel base) · `tooltip` · `tour`

**Feedback**
`alert` · `toast` · `snackbar` · `empty-state` · `watermark`

**AI and agent UI**
`markdown` · `trace` · `reasoning` · `tool-call` · `citation` · `sources` (use them with `chat`)

**Utility**
`theme` · `font-inter` · `infinite-scroll` · `file-upload` · `pagination`

**Motion**
`motion` (shared base: reduced-motion signal, viewport and animation-frame helpers, text splitting; animated components build on it) · `split-text` · `marquee` · `count-up` · `animated-list` · `rotating-text` · `dock` · `text-type` · `card-stack` · `decrypt-text` · `background` · `shiny-text` · `reveal` · `magnet` · `spotlight` · `tilt` · `click-spark` · `border-beam` · `loader`

**Blocks** (add with `add block/<name>`)
`block/not-found` · `block/sign-in` · `block/sign-up` · `block/reset-password` · `block/two-factor` · `block/sidebar-shell` · `block/top-nav-shell` · `block/dashboard` · `block/analytics-overview` · `block/report-chart-card` · `block/settings` · `block/billing` · `block/team-members` · `block/agent-chat`

**Recipes** (docs only, composed from the components above; nothing to install)
[User Profile](https://ng-elemental.co.in/docs/components/user-profile): install with `npx @ng-elemental/cli add user-profile` for a compact identity row, or build a profile card and team list from `card`, `avatar`, and `key-value`

## Components

### Icon (`el-icon`)

Draws an icon as inline SVG in the text colour. 151 icons come with it, as consts in `icon/icons.ts` such as `elIconCheck`. Pass one, or register icons with `provideElIcons(...)` and use their name. `elIconFromSvg(name, svg)` turns an SVG file of any other set into an icon, and `provideElIconOverrides({ check: … })` replaces ours in every component. No icon font or npm package is needed.

```html
<el-icon [icon]="calendar" /> <!-- calendar = elIconCalendar -->
<el-icon name="check" />
<el-icon name="heart-filled" size="lg" />
```

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ElIconData` \| `string` | | The icon as an object, or a name. Goes before `name` |
| `name` | `string` | `''` | Name of a registered icon |
| `strokeWidth` | `number` | `1.75` | Line width on the 24 × 24 grid |
| `size` | `sm` \| `md` \| `lg` | `md` | Icon size |
| `decorative` | `boolean` | `true` | Hide from assistive tech when true |
| `label` | `string` | `''` | Accessible label when not decorative |

### Button (`el-button`)

```html
<el-button variant="primary" iconStart="plus">Save</el-button>
<el-button variant="outline" size="sm">Cancel</el-button>
<el-button variant="destructive">Delete</el-button>
<el-button variant="ghost" iconEnd="arrow-right">Next</el-button>
```

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `primary` \| `secondary` \| `outline` \| `ghost` \| `destructive` \| `icon` | `primary` | Visual style |
| `size` | `sm` \| `md` \| `lg` | `md` | Button size |
| `disabled` | `boolean` | `false` | Disabled state |
| `type` | `button` \| `submit` \| `reset` | `button` | Native button type |
| `iconStart` | `string` \| `ElIconData` | `''` | Icon before label |
| `iconEnd` | `string` \| `ElIconData` | `''` | Icon after label |

### Label (`el-label`)

```html
<el-label htmlFor="email" variant="default">Email</el-label>
<el-label htmlFor="hint" variant="muted">Optional hint</el-label>
<el-label htmlFor="email" variant="error" [required]="true">Email</el-label>
```

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `default` \| `muted` \| `error` | `default` | Visual style |
| `htmlFor` | `string` | `''` | Associated control id |
| `required` | `boolean` | `false` | Shows required indicator |
| `disabled` | `boolean` | `false` | Muted, non-interactive label |

See the [full component docs](https://ng-elemental.co.in/docs) for all 100+ components.

## Packages

| Package | Published | Purpose |
| --- | --- | --- |
| [`@ng-elemental/cli`](https://www.npmjs.com/package/@ng-elemental/cli) | Yes | CLI that copies components into your app |
| [`@ng-elemental/mcp`](https://www.npmjs.com/package/@ng-elemental/mcp) | Yes | MCP server so agents can search and install those components |
| `@ng-elemental/ui` | No | Internal component source in this repository |

Install and use **`@ng-elemental/cli`** in your Angular project. See [packages/cli/README.md](packages/cli/README.md) for npm-focused documentation. Agents should use **`@ng-elemental/mcp`** — see [packages/mcp/README.md](packages/mcp/README.md).

## Contributing

Contributions are welcome — bug reports, documentation improvements, new components, accessibility fixes, and CLI/MCP enhancements all help.

- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup, project layout, adding components, PR guidelines
- [ROADMAP.md](ROADMAP.md) — what the project is working toward
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [GitHub Discussions](https://github.com/AtulFalle/ng-elemental/discussions) — questions, ideas, show & tell

## Releasing (maintainers)

Releases run through GitHub Actions. npm packages are staged by CI and go live only after a maintainer approves them on npmjs.com with two-factor authentication. No npm token is stored in the repository: CI uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers/).

1. **Prepare Release**: run it from the Actions tab with the new version, such as `2.5.0`. It opens a `release/vX.Y.Z` pull request that bumps `@ng-elemental/cli` and `@ng-elemental/mcp` and writes the `## [X.Y.Z]` section of `CHANGELOG.md` from the commit titles since the last release (`feat` under Added, `fix` under Fixed).
2. **Review and merge the release PR.** Merging runs **Publish Release**, which builds and tests both packages, stages them on npm with `npm stage publish`, tags the release commit and creates a draft GitHub Release.
3. **Approve on npmjs.com**: in the **Staged Packages** tab, approve `@ng-elemental/cli` and `@ng-elemental/mcp` at the new version (one 2FA prompt), or run `npm stage list` and `npm stage approve <stage-id>`.
4. **Finish Release**: run it from the Actions tab with the same version. It checks that both versions are live on npm, publishes the GitHub Release and lists the version in the MCP Registry.
5. Check with `npm view @ng-elemental/cli version`.

If a step fails, re-run it: Publish Release skips versions already on npm, and Finish Release can be run again.

**One-time npm setup**, for each of the two packages on npmjs.com, under **Settings → Trusted publisher → GitHub Actions**: repository `AtulFalle/ng-elemental`, workflow file `publish-release.yml`, environment `npm-publish`, with `npm stage publish` allowed and `npm publish` not allowed. Under **Publishing access**, choose "Require two-factor authentication and disallow tokens".

More detail, including how changelog entries are written, is in [CONTRIBUTING.md](CONTRIBUTING.md#releases-maintainers-only).

## Support NgElemental

NgElemental is free and open source. If it saves you time or helps your project,
consider supporting its continued development. ❤️

[**Sponsor NgElemental**](https://github.com/sponsors/AtulFalle)

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © NgElemental contributors
