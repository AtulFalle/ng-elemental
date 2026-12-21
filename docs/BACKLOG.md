# NgElemental Backlog

Working backlog for the automated build sessions. They run **every 5 hours** and work in parallel, so each item is sized for **one PR**.
A session works top to bottom and takes every row it can claim, as many as it can finish in one run.

Status values: `todo` · `blocked` (needs maintainer) · `wontfix` · `done` (merged).
In-flight state is **not** written here (that would make every PR conflict). The live state is on GitHub:

- **claimed / in progress**: a remote branch `auto/<ID>-<slug>` exists
- **in review**: an open PR from that branch
- **done**: that PR is merged (a `auto/backlog-sync` PR moves rows to `done`)

Rules for the automated sessions:

- **Claim before working:** pick the first `todo` row with no `auto/<ID>-*` branch, then immediately push an empty commit to `auto/<ID>-<slug>`. If the push is rejected because the branch exists, another session won: move on to the next row. A claim branch with no PR and no commits for 3 hours is stale and can be taken over.
- **Dependencies:** a row whose `Depends` is merged starts from `master`. One whose dependency only has an open PR starts from that PR's branch and opens its PR with that branch as the base (stacked PR). Otherwise skip it.
- Open a **draft** PR against `master` (or the stacked base). Link the issue; `Closes #N` only when the item fully covers it.
- Every run first maintains open `auto/*` PRs: merge `master` in and resolve conflicts (shared files such as `component-registry.ts`, `cli/project.json`, README, CHANGELOG and docs nav conflict often), fix red CI, and address review comments.
- Do not open new PRs while 10 or more `auto/*` PRs are awaiting review: only maintain the existing ones.
- Never merge, release, publish, or edit release workflows/secrets.
- Components follow CONTRIBUTING.md "Adding a component" + the accessibility checklist: source + `.stories.ts` with `play` tests, `component-registry.ts`, `packages/cli/project.json` globs, `add-<name>.spec.ts`, docs page + docs nav, README catalog rows, `CHANGELOG.md` `[Unreleased]`.

## Manual (maintainer)

| ID  | Item                                                                                   | Status  | Notes                                                                             |
| --- | -------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| M1  | Fix npm publishing (token / Trusted Publishing), publish 1.1.0 via `workflow_dispatch` | blocked | `npm publish` returns E404 on PUT since release/v1.0.2; npm latest is still 1.0.1 |
| M2  | Review local stash "implement layout components" before Sidebar (C7)                   | todo    |                                                                                   |

## Phase A — New components

| ID  | Item                                                                                      | Issue    | Depends | Status       | PR  |
| --- | ----------------------------------------------------------------------------------------- | -------- | ------- | ------------ | --- |
| C1  | Textarea (`el-textarea`): autosize, rows, maxlength counter, error state                  | #20      |         | done         | #205 |
| C2  | Key-Value (`el-key-value` / `el-key-value-item`): horizontal/stacked, copyable value slot | #81      |         | done         | #208 |
| C3  | Stats / Metric (`el-stat`): label, value, delta (up/down), sparkline slot                 | #80      |         | done         | #209 |
| C4  | Timeline (`el-timeline` / `el-timeline-item`): vertical, icon/marker slot, time           | #73      |         | done         | #210 |
| C5  | Image (`el-image`): lazy, aspect ratio, fallback, skeleton while loading                  | #78      |         | done         | #211 |
| C6  | Hover Card (`[elHoverCard]`): delayed open, reuse popover positioning                     | #84      |         | done         | #212 |
| C7  | Sidebar app-shell layout (`el-sidebar`): collapsible, works with `el-nav`                 | #52      | M2      | todo         |     |
| C8  | Command Menu (`el-command`): extract docs Ctrl/Cmd+K palette into a component             | #56, #91 |         | done         | #213 |
| C9  | User Profile — card/list recipe built from avatar + key-value                             | #79      | C2      | done         | #214 |
| C10 | Filter Bar (`el-filter-bar`): chips + select/autocomplete filters                         | #92      |         | done         | #215 |
| C11 | Column Selector for `el-table`                                                            | #94      |         | done         | #216 |
| C12 | Drag & Drop List (`el-sortable-list`): keyboard reorder + pointer                         | #96      |         | done | #218, #225 |
| C13 | Kanban (`el-kanban`): columns built on C12                                                | #87      | C12     | done | #227 (part 1), #239 (part 2), #253 (part 3), #267 (part 4), #311 (part 5), #315 (part 6) |
| C14 | Masonry (`el-masonry`)                                                                    | #99      |         | done | #228 |
| C15 | Split Pane — close in favor of `resizable`, add recipe to resizable docs                  | #100     |         | done | #229 |

## Phase X — Motion (priority 2, after Phase A)

Animated components for our own design system, built from scratch with CSS, the Web Animations API, Canvas 2D and Angular only. No third-party libraries; `package.json` must not change. Keep each effect basic; reduced motion by default. Epic and research summary: #286. Every issue lists the API, implementation notes, a11y rules and acceptance criteria; read it before building. Each PR adds a short GIF/WebM of the effect to its Screenshots section.

| ID  | Item | Issue | Depends | Status | PR  |
| --- | ---- | ----- | ------- | ------ | --- |
| X1 | Motion foundation: tokens, reduced-motion service, viewport + rAF helpers | #287 |  | done | #312 |
| X2 | Docs: Motion section, live prop playground and replay control | #288 | X1 | done | #313 |
| X3 | Split Text (`el-split-text`): per-letter / word / line entrance with blur and stagger | #289 | X1 | done | #316 |
| X4 | Count Up (`el-count-up`): animated number that counts to a value when visible | #290 | X1 | done | #317 |
| X5 | Rotating Text (`el-rotating-text`): cycle through words with enter/leave motion | #291 | X1 | done | #318 |
| X6 | Text Type (`el-text-type`): typewriter with cursor, delete and loop | #292 | X1 | done | #319 |
| X7 | Decrypt Text (`el-decrypt-text`): scramble-then-resolve on view or hover | #293 | X1 | done | #320 |
| X8 | Shiny / Gradient Text (`el-shiny-text`): CSS-only light sweep and animated gradient | #294 | X1 | done | #321 |
| X9 | Reveal (`[elReveal]` + `[elRevealGroup]`): fade / slide / blur in on scroll, with stagger | #295 | X1, X2 | done | #322 |
| X10 | Magnet (`[elMagnet]`): element drifts toward the pointer | #296 | X1 | done | #323 |
| X11 | Spotlight (`[elSpotlight]`): cursor-following highlight and glowing border for cards | #297 | X1 | done | #325 |
| X12 | Tilt (`[elTilt]`): 3D tilt toward the pointer with optional glare | #298 | X1 | done | #326 |
| X13 | Click Spark (`[elClickSpark]`): short spark burst where the user clicks | #299 | X1 | done | #327 |
| X14 | Border Beam (`[elBorderBeam]`): light travelling around a container's border | #300 | X1 | done | #328 |
| X15 | Marquee (`el-marquee`): infinite scrolling row of logos or cards | #301 | X1 | done | #337 |
| X16 | Animated List (`el-animated-list`): staggered enter/leave for list items | #302 | X1 | done | #338 |
| X17 | Dock (`el-dock`): icon bar with magnification on hover | #303 | X1 | done | #339 |
| X18 | Card Stack (`el-card-stack`): swipeable stack of cards | #304 | X1 | done | #340 |
| X19 | Backgrounds part 1 (`el-background`): dot grid, grid, aurora, and canvas particles | #305 | X1, X11 | done | #341 |
| X20 | Backgrounds part 2 (spike + first slice): WebGL2 shader backgrounds without dependencies | #306 | X1, X19 | wontfix | |
| X21 | Adopt motion tokens + `animate.enter`/`animate.leave` in existing overlays and disclosures | #307 | X1 | done | #343 (part 1), #344 (part 2) |
| X22 | Animated selection indicators for tabs, segmented button and navigation | #308 | X1 | done | #342 |

## Phase W — Docs website redesign (priority 3, after Phases A and X)

Goal: the site at ng-elemental.vercel.app should read as a hand-crafted, opinionated library site (think Radix, shadcn/ui, Linear docs), not generic AI output. W1 sets the direction; every later W item must follow `docs/website-design.md`. Each PR includes before/after screenshots (desktop 1440px + mobile 375px, light + dark) taken with Playwright from a local build.

| ID  | Item                                                                                                                                                                                                                                                                                                                                                                                                   | Issue | Depends | Status | PR  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ------- | ------ | --- |
| W1  | Audit + design direction: screenshot every page type, list the "AI slop" patterns found (generic hero copy, decorative gradients/glows/blur, uniform card grids, filler badges/emoji, vague marketing sentences, inconsistent spacing/type), and write `docs/website-design.md` with the fixes: type scale, spacing rhythm, colour use, voice and copy rules, page templates. No UI change in this PR. |       |         | done | #230 |
| W2  | Docs shell: header, sidebar information architecture (re-arrange per #150), on-page TOC, search placement, mobile nav                                                                                                                                                                                                                                                                                  | #150  | W1      | done | #233 |
| W3  | Landing page rewrite: precise copy, code-first hero (real `npx` + usage), honest feature list, remove decorative clutter; trim the showcase collage                                                                                                                                                                                                                                                    |       | W1      | done | #231 |
| W4  | Component page template: preview → install command → usage → examples → API table (inputs/outputs/slots) → accessibility notes → tokens; applied to button, input, select, dialog, table                                                                                                                                                                                                               |       | W1      | done | #234 (part 1), #237 (part 2), #252 (part 3) |
| W5  | Apply the W4 template: form components (label, form-error, checkbox, radio, slide-toggle, slider, autocomplete, datepicker, segmented-button, textarea, chip)                                                                                                                                                                                                                                          |       | W4      | todo (slider, autocomplete, datepicker left) | #235 (part 1), #238 (part 2), #254 (part 3), #268 (part 4) |
| W6  | Apply the W4 template: overlays + feedback (menu, menubar, popover, tooltip, sheet, drawer, alert, toast, snackbar, progress, skeleton, empty-state)                                                                                                                                                                                                                                                   |       | W4      | todo (menubar, sheet, drawer left) | #240 (part 1), #255 (part 2), #271 (part 3) |
| W7  | Apply the W4 template: layout + data + navigation (container, stack, grid, aspect-ratio, scroll-area, separator, resizable, list, tree, card, avatar, badge, attachment, file-upload, pagination, breadcrumb, navigation, tabs, stepper, accordion, carousel, infinite-scroll, icon) plus the new Phase A components                                                                                   |       | W4      | todo (card, avatar, badge, breadcrumb, pagination, separator done; the rest left) | #241 (part 1), #256 (part 2) |
| W8  | Guide pages copy rewrite: installation, theming, typography, CLI, MCP — short, task-first, verified commands                                                                                                                                                                                                                                                                                           |       | W1      | done | #257 |
| W9  | Theme generator page polish                                                                                                                                                                                                                                                                                                                                                                            |       | W1      | done | #258 |
| W10 | Site quality pass: dark mode, 320px width, keyboard/focus, contrast, Lighthouse; bring the initial bundle under the 500 kB budget (currently 772 kB)                                                                                                                                                                                                                                                   |       | W2, W3  | todo (dark mode, 320px, keyboard/focus, contrast, Lighthouse left; bundle done) | #259 (part 1) |

## Phase B — CI and dependency health

| ID  | Item                                                                                                                                                                                           | Status | PR  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | --- |
| I1  | `labeler.yml`: stop adding `area:release` for `CHANGELOG.md`; publish job also requires `release/v*` head branch                                                                               | done | #260 |
| I2  | `nx migrate` to Nx 24 + matching Angular; replace deprecated `nxViteTsPaths`/`nxCopyAssetsPlugin`; group Angular+Nx in `dependabot.yml`; close superseded Dependabot PRs (list them in the PR) | todo   |     |
| I3  | Remove `eval('__dirname')` (cli `registry.ts`, mcp `module-dir.ts`); `vitest.config.ts` → `import.meta.dirname`; `npm audit fix`                                                               | done | #261 |

## Phase C — Angular Forms integration

| ID  | Item                                                                                                                | Depends | Status | PR  |
| --- | ------------------------------------------------------------------------------------------------------------------- | ------- | ------ | --- |
| F1  | Shared form-control base: Signal Forms (`FormValueControl`) + `ControlValueAccessor` for `ElInput` and `ElTextarea` | C1      | todo   |     |
| F2  | Checkbox, slide-toggle, radio group                                                                                 | F1      | todo   |     |
| F3  | Select + autocomplete                                                                                               | F1      | todo   |     |
| F4  | Slider + segmented-button                                                                                           | F1      | todo   |     |
| F5  | Datepicker + date-range picker                                                                                      | F1      | todo   |     |
| F6  | Docs "Forms" guide page (reactive, template, signal forms examples)                                                 | F2–F5   | todo   |     |

## Phase D — Tests and quality

| ID  | Item                                                                                         | Status | PR  |
| --- | -------------------------------------------------------------------------------------------- | ------ | --- |
| Q1  | Add `test` target to `ui` (vitest + TestBed); unit tests for datepicker utils and input mask | todo   |     |
| Q2  | Unit tests: select / autocomplete / menu keyboard behavior                                   | todo   |     |
| Q3  | Shared overlay-panel core for sheet + drawer (no public API change)                          | todo   |     |
| Q4  | SCSS budget pass (navigation-item, chip, badge) + theme story                                | todo   |     |
| Q5  | A11y audit: table keyboard sort/expand, carousel, tree                                       | todo   |     |

## Phase E — Docs and DX

| ID  | Item                                                                              | Issue | Status | PR  |
| --- | --------------------------------------------------------------------------------- | ----- | ------ | --- |
| D2  | CLI: richer `add` output (import path + usage snippet), better `init` diagnostics |       | todo   |     |
| D3  | CLI: `verify` command (stale/missing files)                                       |       | todo   |     |
| D4  | CLI: `update` command (detect newer upstream component versions)                  |       | todo   |     |
| D5  | MCP: report the catalog version and warn when it is newer than the published CLI  |       | todo   |     |
| D6  | CLI: `add` accepts several components in one command and copies missing dependencies | #236  | done   | #220 |
