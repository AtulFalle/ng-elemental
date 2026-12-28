---
name: ng-elemental-website
description: Design, build and review pages of the ng-elemental docs website (home page, component pages, guides, blocks). Use for any website or docs-page work in AtulFalle/ng-elemental, for home page changes, and for a UI/UX review of the site before a pull request.
---

# ng-elemental website: design and review

The site sells a design system to Angular developers. Every page has to prove, with live components, that the library is complete, accessible and easy to own. Read `docs/website-design.md` first; this skill adds the judgement around it. Where the two disagree, `docs/website-design.md` wins, and you fix the line in the same pull request if the issue asks for something it rules out.

## Fixed decisions (do not undo)

- Inter stays the default font, but nothing may depend on it: always `var(--el-font-sans)` / `var(--el-font-mono)`, sizes and padding that fit any font.
- Our own components and `--el-*` tokens only. No third-party UI, icon, chart or animation packages, and no code or drawings copied from other sites.
- Calm neutral surfaces, real working examples first, short pages. Match the standard of the best component-library sites; never copy their look, text or code.
- No decorative motion in the site chrome. Motion lives inside previews and home page sections, pauses off screen and stops under reduced motion.
- Every claim on the site is true of the code on master. Counts, sizes, timings, keys, roles, defaults, command names, flags and command output are checked against the source, or produced by it, before they go in. Prefer values computed from the code (such as `COMPONENT_PAGES.length`) to numbers typed into copy. Command output shown on a page is pasted from a real run of the built CLI. When a PR changes behaviour, it updates every page that describes it. Never describe planned features as if they exist. Sample data inside demos (invoice totals, file sizes, test counts) is fiction and must look like it.

## The home page shows the whole system

ng-elemental is a design system: components, motion, charts, page blocks, theming and tooling (CLI and MCP) on one set of tokens. The home page gives each part a fair share:

- No single feature takes more than one section. Charts, AI UI or motion appear as one tile and one tab, not the theme of the page.
- The hero shows several parts at once: a form, a stat or chart, a menu or list, a motion element. It is live, not a picture.
- Every part has a tile with a tiny live demo, one checkable fact with a number from the catalog or `nav.ts`, and a link to its docs.
- Counts are generated from the catalog or nav, never typed by hand.
- No screenshots or images of the UI anywhere on the site. Every preview, block thumbnails included, is the real El* component (scaled down in a fixed frame where needed), so it stays responsive and follows theme, colour, radius, density, font and dark mode live. Screenshots belong only in issues and pull requests, as review references.

## Principles

1. **Show, then tell.** A working example beats a sentence. If a sentence can become a three-line snippet, make it a snippet.
2. **One idea per section.** The heading says what is underneath ("Make it look like your product", not "Flexible"). The lead is one or two sentences with a fact in it.
3. **Hierarchy you can scan.** One `h1`, then `h2` per section, in order. At 1440 px the first screen answers "what is it, how do I get it, what does it look like".
4. **Realistic, connected data.** One fictional company across examples, real-looking names and amounts, no lorem ipsum, no "Feature 1".
5. **Restraint.** A neutral ground with one accent. No gradient washes, glows, glassmorphism, emoji or filler adjectives ("blazing", "supercharge", "seamless").
6. **Theme everything.** Every example restyles from the colour and mode switch through `--el-*` tokens alone, charts included.
7. **Fast first paint.** The `h1` is the Largest Contentful Paint. Sections below the fold load with `@defer (on viewport)`. Nothing above the fold fades in from transparent.

## Building a page

1. Read the issue, `docs/website-design.md`, and the page as it is now. Take BEFORE screenshots at 1440 px and 375 px, light and dark.
2. Sketch the section order from the issue. Each section is one question a developer has, answered with a live example.
3. Build with El* components. Where a needed component does not exist yet, use plain HTML with `--el-*` tokens and say so in the PR; don't build the component first.
4. Write copy last, short and specific: names, numbers, commands.
5. Take AFTER screenshots at the same sizes and modes, plus every tab and interactive state. Look at each image yourself before publishing it.

## Review checklist (run before every website PR)

**Facts**
- Every number, timing, key, role, default, command, flag and output on the pages you touched matches the code (grep the source, run the CLI)
- Pages that describe behaviour this PR changes are updated too, not only the page the PR is about
- Nothing planned is described as available

**Layout and visual**
- No horizontal scroll at 320 and 375 px; nothing cut off, overlapping or left as an empty gap
- Left edges line up; section spacing is consistent; cards in a row have matching heights or clearly intentional ones
- Dark mode: every surface, border, chart colour and code block is right, and no hard-coded white or black is left
- Long words and translated text wrap without breaking the layout

**Accessibility**
- Every control is reachable by keyboard, in a sensible order, with a visible focus ring (no `outline: none` without a replacement)
- Real elements: `<button>` for actions, `<a href>` for navigation, labels tied to inputs, tabs with the tab pattern
- Text contrast at least 4.5:1, large text and UI parts 3:1, in both modes; meaning never carried by colour alone
- Icon-only buttons have `aria-label`; decorative SVG is `aria-hidden`
- Reduced motion: loops stop and entrances show their final state at once
- Live regions announce state changes once, never on every animation frame

**Performance**
- LCP is the `h1`; no layout shift when deferred sections arrive (reserve their height)
- Off-screen loops pause; images have width and height; no new runtime dependencies

**Content**
- Headings name what is underneath; no duplicate calls to action in one viewport
- Facts are checkable (a number, a name, a command); commands copy and run as shown
- No mention of how the page was produced

## Anti-patterns seen on this site before

- A hero next to an empty terminal; a strip of tiny decorative chips; a page that turns into one feature's showcase
- Showcase cards of mixed heights with ragged bottoms and empty gaps
- `backdrop-filter` blur and gradient fades with no job
- Links that land on one component when the label promises the catalog
