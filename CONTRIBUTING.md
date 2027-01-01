# Contributing to NgElemental

Thank you for your interest in contributing. NgElemental is an Angular UI component library distributed as copy-paste source via the `@ng-elemental/cli` package.

## Ways to contribute

- Report bugs and request features via [GitHub Issues](https://github.com/AtulFalle/ng-elemental/issues)
- Improve documentation
- Add or refine components in `packages/ui`
- Extend CLI behavior in `packages/cli`
- Add tests and Storybook stories

## Your first contribution

Issues labelled [`good first issue`](https://github.com/AtulFalle/ng-elemental/labels/good%20first%20issue) are small, self-contained, and say which files to change and what "done" looks like. They have no milestone, so nobody else will pick them up unannounced. Planned work is in the [milestones](https://github.com/AtulFalle/ng-elemental/milestones), in order, and decisions are made in [Discussions](https://github.com/AtulFalle/ng-elemental/discussions). To take a planned issue, comment on it first.

1. Comment on the issue to say you're taking it, so two people don't do the same work.
2. Fork, then branch from `master` (`feat/cli-version-flag`, `docs/edit-links`, …).
3. Run the checks for the package you touched before pushing:
   ```sh
   npx nx test cli    # CLI changes
   npx nx test mcp    # MCP server changes
   npx nx build ng-elemental   # docs site changes
   npx nx run-many -t lint
   ```
4. Title the PR as a [conventional commit](https://www.conventionalcommits.org/) (`feat(button): …`, `fix(table): …`). The squash commit keeps that title, and the changelog is built from it at release time.
5. Open the PR with `Closes #<issue>` in the description. If `master` moves while it's open, rebase rather than merging `master` in.

Questions about an issue are welcome on the issue itself.

## Development setup

### Prerequisites

- Node.js 24+
- npm 11+

### Install and verify

```sh
git clone https://github.com/AtulFalle/ng-elemental.git
cd ng-elemental
npm ci
npx nx run-many -t lint stylelint build test
```

### Project layout

```
packages/
  ui/          Component source (Button, Label, …)
  cli/         CLI that copies components into consumer apps
  mcp/         MCP server that lets coding agents search and install components
src/           Docs site (src/app/docs), landing page and Storybook host
tools/         Local registry helpers for CLI e2e tests
```

Component files under `packages/ui` are bundled into `dist/packages/cli/registry/` when the CLI is built. End users receive those files through `ng-elemental add`.

### Common tasks

```sh
# Storybook component catalog
npx nx storybook ng-elemental

# Build the CLI
npx nx build cli

# Lint
npx nx run-many -t lint

# CLI end-to-end tests (local Verdaccio + temp consumer app)
npx nx test cli

# Library unit tests (Node, plus TestBed in headless Chromium)
npx nx test ui
```

After building the CLI, you can run it locally against an Angular app:

```sh
node dist/packages/cli/index.cjs init --yes
node dist/packages/cli/index.cjs add button
node dist/packages/cli/index.cjs add label
```

## Adding a component

1. Implement the component in `packages/ui/src/lib/<name>/` (`.ts`, `.html`, `.scss`, and a `.stories.ts` file).
2. Export it from `packages/ui/src/index.ts` if needed for the demo app.
3. **Register the component in `packages/cli/src/lib/component-registry.ts`** — add `assetGlobs`, `requiredBasenames`, and usage examples in `add.ts`.
4. Add matching registry asset entries in `packages/cli/project.json` (copy `assetGlobs` exactly; **never use `*` wildcards** in registry globs).
5. Run `npx nx test cli` — registry unit tests verify `project.json` stays in sync and the built registry has no story files.
6. Add an e2e smoke test in `packages/cli/src/e2e/add-<name>.spec.ts` (one file per component; shared setup lives in `helpers.ts`).
7. Document the component in the root `README.md` and `packages/cli/README.md`.

The manifest in `component-registry.ts` is the single source of truth. CI fails if:

- `project.json` registry globs drift from the manifest
- The built registry includes `.stories.` or `.story-host.` files
- Required component source files are missing from `dist/packages/cli/registry/`

Follow existing conventions:

- Encapsulated SCSS with BEM-style class names (`el-block`, `el-block__element`, `el-block--modifier`)
- In new or rewritten SCSS, nest BEM parts with `&` instead of repeating the block name, in the same order as the HTML. Keep states and media queries inside the rule they change. Put every element directly under its block, even when the HTML nests deeper: `&__logo` inside `&__brand` would compile to `el-block__brand__logo`.

  ```scss
  .docs-page-links {
    display: flex;

    &__link {
      color: var(--docs-muted);

      &:hover {
        color: var(--docs-fg);
      }
    }
  }
  ```

- Design tokens via CSS custom properties in `packages/ui/src/lib/theme/tokens.scss` (generic MD3 color roles + density). Do not add `--el-<name>-*` widget aliases; unique sizes stay in that widget’s SCSS. Hex only in the theme file.
- Fonts come only from `var(--el-font-sans)`, `var(--el-font-mono)`, `var(--el-font-heading, var(--el-font-sans))` or `inherit`; stylelint rejects any other `font-family`. Do not size a control so its text only fits Inter: give text room with padding and `line-height`, and check the `Foundations/Fonts` stories.
- Selector prefix `el-`
- Server rendering: the docs site writes every page to HTML at build time and then hydrates it, so components and docs pages run once on the server. Touch `window`, `document` layout APIs (`getComputedStyle`, `getBoundingClientRect`), `localStorage` or observers only inside `afterNextRender` or behind `isPlatformBrowser`. The production build fails on any page that throws there. A component whose first render in the browser differs from the server's (for example, content that depends on options registering) needs a fix, or `ngSkipHydration` on its host in the docs page with a comment.
- Modern Angular patterns enforced by ESLint (`input()`, `inject()`, host metadata, `@if` control flow) and Stylelint (BEM selectors, no hex outside tokens)

### Adding a block

A block is a finished page or page part (a not found page, a sign-in screen) built only from our components and `--el-*` tokens. The steps are the ones above, with these differences:

- Source goes in `packages/ui/src/lib/block/<name>/`, and the registry name is `block/<name>`. The CLI copies it to `<componentsDir>/block/<name>/`, so import components as `../../button/button`.
- The catalog entry has `kind: 'block'` and `category: 'blocks'`, and lists every component it imports in `registryDependencies`.
- Lay it out with container queries on the host (`container-type: inline-size`), not media queries, so it fits beside a sidebar and in the docs preview.
- The docs page goes in `src/app/docs/pages/blocks/`, uses `app-docs-block-preview`, and gets a row in `BLOCK_PAGES` in `src/app/docs/nav.ts`.
- Name the e2e test `packages/cli/src/e2e/add-block-<name>.spec.ts`.

### Adding a chart

Charts are a module of their own, like blocks: one shared core and one registry entry per chart.

- Source goes in `packages/ui/src/lib/charts/<name>/`, and the registry name is `charts/<name>`. The CLI copies it to `<componentsDir>/charts/<name>/`.
- What every chart shares lives in `charts/core`: `scale.ts` (scales, ticks, paths, stacking, time axes, `chartColor`), the legend, the tooltip and the data table. Import it as `../core/scale`, never copy it into the chart's folder. Put helpers that a second chart will need in `charts/core` too.
- The catalog entry has `category: 'charts'` and lists `charts/core` in `registryDependencies` (and `motion` when the chart animates through the motion foundation).
- When the main file is not `<name>.ts` (`donut-chart.ts` for `charts/donut`), set `mainFile` on the registry entry so the printed import is right.
- Every chart writes its data into `el-chart-table` or gives an equivalent text alternative, and takes its colours from `--el-color-chart-1` to `-8` through `chartColor`.
- The docs page goes in `src/app/docs/pages/charts/`, at `/docs/charts/<name>`, and gets a row in `CHART_PAGES` in `src/app/docs/nav.ts`, which adds it to the sidebar, the Charts overview and the home page counts.
- Name the e2e test `packages/cli/src/e2e/add-charts-<name>.spec.ts`.

## Pull requests

Contributors merge work through PRs. CI runs lint, build, and test on every pull request and on every push to `master`. Chromatic visual **review** runs on pull requests only; a merge to `master` only updates the visual baseline. **Merging a PR does not publish anything to npm.**

1. Fork the repository and create a feature branch from `master`.
2. Keep changes focused and include tests when behavior changes.
3. Run `npx nx run-many -t lint stylelint build test` before opening a PR.
4. Don't edit `CHANGELOG.md`: give the PR a conventional commit title that says what users get, and the release builds the changelog from it. Do **not** bump `packages/cli/package.json` version in contributor PRs — the maintainer does that at release time.
5. Describe what changed and how you tested it in the PR description.
6. **Story tests** run every Storybook play test in headless Chromium, split over three runners, when the PR changes `packages/ui`, `.storybook`, the Vitest config or `package-lock.json`. To run them locally: `npx vitest run --project=storybook packages/ui/src/lib/<name>` for one component, or `npx vitest run --project=storybook --shard=1/3` to reproduce one CI runner.
7. Chromatic runs only when the PR changes `packages/ui`, `.storybook`, or `chromatic.config.json` (not docs or the website). If it reports visual diffs, review and accept them in Chromatic before merging. Re-run the **Chromatic** check after you accept so GitHub sees a passing status. PRs with no visual diffs, and docs/site-only PRs, pass automatically. Do not re-review on `master` — merge updates the baseline.

## Releases (maintainers only)

**`@ng-elemental/cli`** and **`@ng-elemental/mcp`** are published to npm, with the same version.

| Event | What runs |
| --- | --- |
| Pull request | CI — lint, build, test; Story tests and Chromatic visual review only if UI/Storybook files changed |
| Push to `master` | CI — lint, build, test; Story tests and Chromatic Baseline only if UI/Storybook files changed |
| Push tag `vX.Y.Z` | Opens a release PR (version bump + changelog) |
| Merge release PR | Stages both packages on npm, pushes the tag, creates a draft GitHub Release |
| You approve the staged versions on npmjs.com | **Finish Release** (every 15 minutes) publishes the GitHub Release and lists the version in the MCP Registry |

Feature PRs do not publish and don't touch `CHANGELOG.md`.

### Changelog

Prepare Release writes the `## [X.Y.Z]` section of `CHANGELOG.md` from the commits on `master` since the previous `v*` tag: `feat` commits under **Added**, `fix` under **Fixed**, `perf` and breaking changes (`feat!:`, `fix!:`) under **Changed**. `docs`, `test`, `ci`, `build`, `chore`, `refactor` and `style` commits are left out. The line is the commit title without its type, such as `charts: labelButtons makes value and point labels buttons (#692)`, so a PR title should read as a changelog line. To write the notes by hand for a release instead, put them under `[Unreleased]` before running Prepare Release; hand-written entries are used as they are. You can also edit the section in the release PR before merging it.

### How to release

1. Run **Prepare Release** from the Actions tab with the version (or push a `vX.Y.Z` tag on `master`, which does the same; the tag is moved to the release commit later).
2. Review the release PR that opens (the changelog section is in it) and merge it.
3. Approve the staged versions on npmjs.com. The rest happens on its own (see below).
4. Confirm:

   ```sh
   npm view @ng-elemental/cli version
   ```

### Publishing to npm: staged, approved with 2FA

npm no longer lets a token publish directly from CI. **Publish Release** uses trusted publishing (GitHub OIDC, no npm token in the repository) and runs `npm stage publish`, so nothing goes live until a maintainer approves it:

1. Merging the release PR runs **Publish Release**. It builds and tests both packages, stages `@ng-elemental/cli` and `@ng-elemental/mcp` on npm, pushes the `vX.Y.Z` tag and creates a **draft** GitHub Release.
2. Approve both staged versions on npmjs.com (**Staged Packages** tab, one 2FA challenge for both), or with `npm stage list` and `npm stage approve <stage-id>`.
3. **Finish Release** runs every 15 minutes. Once both versions are live on npm, it publishes the draft GitHub Release and lists the version in the MCP Registry. You can also run it by hand from the Actions tab.

One-time setup on npmjs.com, for each of the two packages (**Settings → Trusted publisher → GitHub Actions**):

- Organization or user `AtulFalle`, repository `ng-elemental`, workflow filename `publish-release.yml`, environment `npm-publish`.
- Allow `npm stage publish` only, not `npm publish`.
- Under **Publishing access**, choose "Require two-factor authentication and disallow tokens".

The `npm-publish` environment appears in the repository settings after the first run. Add required reviewers there for an approval before anything is staged. The `NPM_ACCESS_TOKEN` secret is no longer used and can be deleted.

### Manual retry

If automation fails after merge, re-run **Publish Release** from the Actions tab with the release version. Versions already on npm are skipped.

If a tag was pushed but no PR opened, re-run **Prepare Release** with the same version.

Set `CHROMATIC_PROJECT_TOKEN` as a repository secret so the Chromatic workflow can publish Storybook. Require the **Chromatic** check (the PR visual review job) on `master` branch protection. Chromatic publishes only when `packages/ui`, `.storybook`, or `chromatic.config.json` change; docs and website PRs get a passing skip. Unapproved UI diffs fail that check until you accept them in Chromatic and re-run the workflow. Merging a UI PR then runs **Chromatic Baseline**, which auto-accepts a full snapshot set so later PRs compare against `master`.

Require the **Story tests** check on `master` branch protection as well. It is the summary job of the Story tests workflow: it passes when no library file changed and fails when any of the three runners failed, so a broken play test blocks the merge. Do not require the three `Story tests (n/3)` jobs themselves, because they are skipped on docs-only PRs.

If Chromatic’s GitHub App also publishes builds, turn those automatic builds off so this workflow is the only publisher. Dual publishers duplicate snapshots and create extra diffs.

## Accessibility expectations

Every NgElemental UI component targets WCAG 2.1 AA compliance and the relevant ARIA APG authoring pattern. Before opening a PR that adds or modifies a component, verify each item below.

### UI component checklist

- [ ] **Semantic HTML** — use the element that carries the right meaning (`<button>`, `<input>`, `<nav>`, etc.) before reaching for a `<div>`.
- [ ] **Keyboard navigation** — all interactive states are reachable and operable using keyboard alone (Tab, Shift+Tab, Enter, Space, arrow keys as appropriate per the ARIA APG pattern).
- [ ] **Focus management** — visible focus indicator on every interactive element; focus is moved programmatically only when required (e.g. dialog open/close).
- [ ] **Accessible names and labels** — every interactive element has a meaningful `aria-label`, associated `<label>`, or visible text content. Icon-only buttons must have `aria-label`.
- [ ] **ARIA** — use ARIA roles and attributes only when native HTML semantics are insufficient. Do not add `role="button"` to a `<button>`.
- [ ] **`aria-describedby` / `aria-errormessage`** — form controls with error states expose the error text to assistive tech.
- [ ] **Disabled and loading states** — `disabled` attribute on native controls, `aria-busy="true"` on loading regions.
- [ ] **Reduced motion** — animated components respect `@media (prefers-reduced-motion: reduce)`.
- [ ] **Color contrast** — text and meaningful icons meet 4.5:1 (normal text) or 3:1 (large text / UI components) against their background.
- [ ] **Responsive behavior** — component remains usable at 320 px viewport width.
- [ ] **Storybook coverage** — at least one story per significant state (default, disabled, error, loading, empty).
- [ ] **No outline: none** — do not suppress focus outlines without providing an equivalent `:focus-visible` style.

### Motion components

Animated components (catalog category `motion`, docs nav group **Motion**) build on the `motion` foundation in `packages/ui/src/lib/motion/`. On top of the checklists above:

- [ ] **Built from scratch, no dependencies.** CSS (keyframes, transitions, `@property`, `@starting-style`, `linear()`, scroll-driven animations), the Web Animations API, `requestAnimationFrame`, Canvas 2D and Angular (`animate.enter` / `animate.leave`, signals). No animation, 3D, physics or utility packages, no code copied from other libraries, and never `@angular/animations`. `package.json` does not change.
- [ ] **Basic first.** The simplest technique that gives the effect, CSS before TypeScript. Large effects ship a simple version and list the rest as follow-ups.
- [ ] **Use the foundation.** `--el-duration-*` / `--el-ease-*` tokens (CSS durations multiplied by `--el-motion-scale`), `inject(ElMotion).reduced()`, `elInViewport`, `elRafLoop`, `splitText`. List `motion` in the catalog entry's `registryDependencies`; do not re-implement these.
- [ ] **Reduced motion.** When `reduced()` is true, render the final state at once or use an opacity-only cross-fade under 150 ms. No loops, parallax or pointer-follow. Add a reduced-motion story (`applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })`) with a `play` test.
- [ ] **SSR and zoneless.** No `window` / `document` outside `afterNextRender` or a browser check. The server renders the final, readable state (`reduced()` is true there).
- [ ] **Performance.** Animate `transform`, `opacity`, `filter` (sparingly) and custom properties only. Loops pause off-screen and in hidden tabs (`elRafLoop` with `host` does both). Tear down observers and frames on destroy.
- [ ] **Accessibility.** Screen readers get the plain content once (no per-letter announcements); decorative layers are `aria-hidden="true"`; interactive parts keep a visible focus ring and a keyboard path.
- [ ] **Theming.** Colours from `--el-*` roles only, so effects work in light and dark mode.
- [ ] **Docs.** Effects appear inside docs previews only, never in the site chrome. PRs include start / mid / end frames, a reduced-motion frame and a short recording.

## Storybook

Stories live next to the component (`*.stories.ts`) and **must not** be registered in the CLI. They are for visual review and Chromatic only.

Run Storybook locally:

```sh
npx nx storybook ng-elemental
```

Chromatic runs automatically on PRs that change `packages/ui`, `.storybook`, or `chromatic.config.json`. Review visual diffs in Chromatic and accept them before merging.

## Unit tests

Story play tests check what a reader sees. Unit tests are for logic and keyboard behaviour that should fail fast, without Storybook. They sit next to the code:

- `*.spec.ts` runs in Node (the `ui` Vitest project). Use it for plain functions such as `calendar/date.ts` or `applyInputMask`.
- `*.dom.spec.ts` runs components in Angular's `TestBed` in headless Chromium (the `ui-dom` project). Press real keys with the helpers in `packages/ui/src/test/keyboard.ts` (`press`, `settle`, `parkPointer`) and check focus, `aria-*` and the model value. `select`, `autocomplete` and `menu` have examples.

```sh
npx nx test ui                                           # both projects
npx vitest run --config packages/ui/vitest.config.mts --project ui   # Node only
```

`nx test ui` installs Playwright's Chromium first when it is missing, so it runs in CI as part of `nx affected -t test`. Spec files are never copied by the CLI.

## Linting and style

```sh
# All linting targets together
npx nx run-many -t lint stylelint

# Single project
npx nx run ui:lint
npx nx run ui:stylelint
```

Key rules enforced by ESLint and Stylelint:
- `input()` / `output()` / `inject()` — no decorator equivalents
- BEM selectors (`el-block`, `el-block__element`, `el-block--modifier`)
- No hex colors outside `packages/ui/src/lib/theme/tokens.scss`
- No `ngClass` / `ngStyle` — use `class` / `style` bindings
- Angular native control flow (`@if`, `@for`, `@switch`) — no `*ngIf` / `*ngFor`

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## Questions

Open a [GitHub Discussion](https://github.com/AtulFalle/ng-elemental/discussions) if you are unsure whether a change fits the project scope, or a [GitHub Issue](https://github.com/AtulFalle/ng-elemental/issues) if you have found a bug.
