# Notes Sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A button in the top left corner of every page opens a sidebar listing all notes in collapsible folders.

**Architecture:** A pure function groups the vault's notes into entries. An Astro component renders them in a native `popover="manual"` element, so opening and closing work without JavaScript. A small script adds Esc, outside tap, and remembered open state.

**Tech Stack:** Astro 7, TypeScript, vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-13-notes-sidebar-design.md`

## Global Constraints

- The button is not fixed; it scrolls away with the page.
- "Wide" means `min-width: 1264px` (raised from 1152px after review: Georgia makes the text column wider). Sidebar width is `280px`, capped at `85vw`.
- Colours come from the existing tokens in `src/styles/tokens.css`.
- Do not commit unless the site owner asks.

## Review Focus

- Back button on a phone after choosing a note: the sidebar is closed, not restored open (Task 2).
- Current note far down the list: it is scrolled into view when the sidebar opens (Task 2).
- Phone width: the button does not cover the "Garden" link (Task 2).
- JavaScript disabled: the button still opens and closes the sidebar (Task 2).
- A note in a nested folder (`A/B/Note`): it appears under a folder labelled `A/B` (Task 1).

---

### Task 1: Group notes into folders

**Files:**
- Create: `src/lib/note-tree.ts`
- Test: `src/lib/note-tree.test.ts`
- Modify: `src/lib/garden.ts`

**Interfaces:**
- Consumes: `NoteRef` (`{ path, slug, title }`) from `src/lib/wikilinks.ts`
- Produces: `noteTree: TreeEntry[]` exported from `src/lib/garden.ts`, and:

```ts
export interface TreeNote { kind: 'note'; name: string; slug: string }
export interface TreeFolder { kind: 'folder'; name: string; notes: TreeNote[] }
export type TreeEntry = TreeNote | TreeFolder;
export function buildNoteTree(refs: NoteRef[]): TreeEntry[];
```

- [ ] **Step 1: Write the failing tests** using this helper and these assertions:

```ts
const ref = (path: string) => ({ path, slug: path.toLowerCase(), title: 'unused' });
const note = (path: string, name: string) => ({ kind: 'note', name, slug: path.toLowerCase() });

it('mixes folders and top-level notes in name order, ignoring case', () => {
	expect(buildNoteTree([ref('videogame'), ref('Claims/b'), ref('ADHD'), ref('Claims/A')])).toEqual([
		note('ADHD', 'ADHD'),
		{ kind: 'folder', name: 'Claims', notes: [note('Claims/A', 'A'), note('Claims/b', 'b')] },
		note('videogame', 'videogame'),
	]);
});

it('labels a nested folder with its full path', () => {
	expect(buildNoteTree([ref('A/B/Note')])).toEqual([
		{ kind: 'folder', name: 'A/B', notes: [note('A/B/Note', 'Note')] },
	]);
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/note-tree.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `buildNoteTree`. `name` is the last path segment; sort with `localeCompare`. In `garden.ts`, add `export const noteTree = buildNoteTree(vault.map((note) => note.ref));`.
- [ ] **Step 4:** Run `npm test`. Expected: all pass (42 tests).

### Task 2: Sidebar on every page

**Files:**
- Create: `src/components/NotesSidebar.astro` (markup, scoped styles, script)
- Modify: `src/layouts/Note.astro`, `src/pages/index.astro`, `src/pages/[...slug].astro`

**Interfaces:**
- Consumes: `noteTree`, `entrySlug` from `src/lib/garden.ts`
- Produces: `NotesSidebar` with prop `currentSlug?: string`. `Note.astro` gains the same optional prop and passes it through.

- [ ] **Step 1: Markup.**
  - Button: `popovertarget="notes-sidebar"`, `aria-label="All notes"`, inline three-line SVG icon.
  - Panel: `<nav id="notes-sidebar" popover="manual" aria-label="All notes">`, containing a close button (`popovertargetaction="hide"`, `aria-label="Close"`) and the list.
  - Folders: `<details>` with the name and note count in `<summary>`; `open` when it contains `currentSlug`.
  - Links: `/${slug}/`, with `aria-current="page"` on the current note.
- [ ] **Step 2: Wire it up.** Render it as the first child of `<body>` in `Note.astro`. Pass `note.id` from `[...slug].astro` and `entrySlug` from `index.astro`. Remove the "All notes" section and its unused `notes` query from `index.astro`.
- [ ] **Step 3: Styles.**
  - Button: `position: absolute` at the top left of the page, at least 40px square.
  - Panel: `position: fixed`, full height at the left edge, `overflow-y: auto`, `overscroll-behavior: contain`, with a right border.
  - Narrow only: a shadow on the panel. At `max-width: 700px`, the page header gets `padding-left: 3rem` to clear the button.
- [ ] **Step 4: Script.** Use `is:inline`, directly after the panel, so a remembered sidebar appears before first paint.
  - On `toggle`: when wide, store `open` or `closed` in `sessionStorage` under `notes-sidebar`. When opened, set the panel's `scrollTop` so the current note is visible.
  - On load: call `showPopover()` only when wide and the stored value is `open`.
  - Esc closes it at any width.
  - When narrow, a click outside the panel or on a note link closes it. Ignore clicks on the opening button, which already toggles it.
- [ ] **Step 5: Static checks.** Run `npm test`, `npx astro check` and `npm run build`. Expected: tests pass, no new type errors, and the build succeeds.
- [ ] **Step 6: Browser checks** against `http://localhost:4321` with Playwright, with screenshots at each size:
  - **1280×800:** open, confirm the panel does not overlap `main`, follow a link, and confirm it is still open with the current note highlighted and visible. Scroll, and confirm the button leaves the view while the panel stays. Close it, reload, and confirm it stays closed.
  - **390×844:** confirm the button does not overlap "Garden". Confirm Esc, an outside tap and a note link each close it. Go Back after following a link and confirm it is closed.
  - **JavaScript disabled:** confirm the button opens the panel and the close button closes it.
