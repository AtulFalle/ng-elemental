# NgElemental Backlog

Working backlog for the automated build sessions. They run **every hour** and work in parallel, so each item is sized for **one PR**.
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
| C1  | Textarea (`el-textarea`): autosize, rows, maxlength counter, error state                  | #20      |         | todo         |     |
| C2  | Key-Value (`el-key-value` / `el-key-value-item`): horizontal/stacked, copyable value slot | #81      |         | todo         |     |
| C3  | Stats / Metric (`el-stat`): label, value, delta (up/down), sparkline slot                 | #80      |         | todo         |     |
| C4  | Timeline (`el-timeline` / `el-timeline-item`): vertical, icon/marker slot, time           | #73      |         | todo         |     |
| C5  | Image (`el-image`): lazy, aspect ratio, fallback, skeleton while loading                  | #78      |         | todo         |     |
| C6  | Hover Card (`[elHoverCard]`): delayed open, reuse popover positioning                     | #84      |         | todo         |     |
| C7  | Sidebar app-shell layout (`el-sidebar`): collapsible, works with `el-nav`                 | #52      | M2      | todo         |     |
| C8  | Command Menu (`el-command`): extract docs Ctrl/Cmd+K palette into a component             | #56, #91 |         | todo         |     |
| C9  | User Profile — card/list recipe built from avatar + key-value                             | #79      | C2      | todo         |     |
| C10 | Filter Bar (`el-filter-bar`): chips + select/autocomplete filters                         | #92      |         | todo         |     |
| C11 | Column Selector for `el-table`                                                            | #94      |         | todo         |     |
| C12 | Drag & Drop List (`el-sortable-list`): keyboard reorder + pointer                         | #96      |         | todo (2 PRs) |     |
| C13 | Kanban (`el-kanban`): columns built on C12                                                | #87      | C12     | todo (2 PRs) |     |
| C14 | Masonry (`el-masonry`)                                                                    | #99      |         | todo         |     |
| C15 | Split Pane — close in favor of `resizable`, add recipe to resizable docs                  | #100     |         | todo         |     |

## Phase B — CI and dependency health

| ID  | Item                                                                                                                                                                                           | Status | PR  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | --- |
| I1  | `labeler.yml`: stop adding `area:release` for `CHANGELOG.md`; publish job also requires `release/v*` head branch                                                                               | todo   |     |
| I2  | `nx migrate` to Nx 24 + matching Angular; replace deprecated `nxViteTsPaths`/`nxCopyAssetsPlugin`; group Angular+Nx in `dependabot.yml`; close superseded Dependabot PRs (list them in the PR) | todo   |     |
| I3  | Remove `eval('__dirname')` (cli `registry.ts`, mcp `module-dir.ts`); `vitest.config.ts` → `import.meta.dirname`; `npm audit fix`                                                               | todo   |     |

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
| D1  | Re-arrange documentation sidebar                                                  | #150  | todo   |     |
| D2  | CLI: richer `add` output (import path + usage snippet), better `init` diagnostics |       | todo   |     |
| D3  | CLI: `verify` command (stale/missing files)                                       |       | todo   |     |
| D4  | CLI: `update` command (detect newer upstream component versions)                  |       | todo   |     |
| D5  | MCP: report the catalog version and warn when it is newer than the published CLI  |       | todo   |     |
