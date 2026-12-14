# NgElemental Backlog

Working backlog for the daily automated build session. Each item is sized for **one session (one PR)** unless noted.
The session takes the **first `todo` row from the top** whose dependencies are `done`.

Status values: `todo` · `in-progress` · `in-review` (draft PR open) · `done` (merged) · `blocked` (needs maintainer) · `wontfix`

Rules for the automated session:

- Branch `auto/<ID>-<slug>`, open a **draft** PR against `master`, link the issue (`Closes #N` only when the item fully covers it).
- Set the row to `in-review` with the PR number **in the same PR**. The maintainer sets `done` on merge (or the next session does, after it sees the merge).
- Before starting new work, fix review comments and red CI on open `auto/*` PRs. Do not start a new item while 2 or more `auto/*` PRs are open.
- Never merge, release, publish, or edit release workflows/secrets.
- Components follow CONTRIBUTING.md "Adding a component" + the accessibility checklist: source + `.stories.ts` with `play` tests, `component-registry.ts`, `packages/cli/project.json` globs, `add-<name>.spec.ts`, docs page + docs nav, README catalog rows, `CHANGELOG.md` `[Unreleased]`.

## Manual (maintainer)

| ID  | Item                                                                                   | Status  | Notes                                                                             |
| --- | -------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| M1  | Fix npm publishing (token / Trusted Publishing), publish 1.1.0 via `workflow_dispatch` | blocked | `npm publish` returns E404 on PUT since release/v1.0.2; npm latest is still 1.0.1 |
| M2  | Review local stash "implement layout components" before Sidebar (C7)                   | todo    |                                                                                   |

## Phase A — New components

| ID  | Item                                                                                      | Issue    | Depends | Status            | PR  |
| --- | ----------------------------------------------------------------------------------------- | -------- | ------- | ----------------- | --- |
| C1  | Textarea (`el-textarea`): autosize, rows, maxlength counter, error state                  | #20      |         | todo              |     |
| C2  | Key-Value (`el-key-value` / `el-key-value-item`): horizontal/stacked, copyable value slot | #81      |         | todo              |     |
| C3  | Stats / Metric (`el-stat`): label, value, delta (up/down), sparkline slot                 | #80      |         | todo              |     |
| C4  | Timeline (`el-timeline` / `el-timeline-item`): vertical, icon/marker slot, time           | #73      |         | todo              |     |
| C5  | Image (`el-image`): lazy, aspect ratio, fallback, skeleton while loading                  | #78      |         | todo              |     |
| C6  | Hover Card (`[elHoverCard]`): delayed open, reuse popover positioning                     | #84      |         | todo              |     |
| C7  | Sidebar app-shell layout (`el-sidebar`): collapsible, works with `el-nav`                 | #52      | M2      | todo              |     |
| C8  | Command Menu (`el-command`): extract docs Ctrl/Cmd+K palette into a component             | #56, #91 |         | todo              |     |
| C9  | User Profile — card/list recipe built from avatar + key-value                             | #79      | C2      | todo              |     |
| C10 | Filter Bar (`el-filter-bar`): chips + select/autocomplete filters                         | #92      |         | todo              |     |
| C11 | Column Selector for `el-table`                                                            | #94      |         | todo              |     |
| C12 | Drag & Drop List (`el-sortable-list`): keyboard reorder + pointer                         | #96      |         | todo (2 sessions) |     |
| C13 | Kanban (`el-kanban`): columns built on C12                                                | #87      | C12     | todo (2 sessions) |     |
| C14 | Masonry (`el-masonry`)                                                                    | #99      |         | todo              |     |
| C15 | Split Pane — close in favor of `resizable`, add recipe to resizable docs                  | #100     |         | todo              |     |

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
