# Notes sidebar: design

## Intent

Let readers browse the whole garden from any page. Today the full list of notes exists only at the bottom of the home page, as 103 flat paths. (The intent is inferred, not stated by the site owner.)

## Design

- A button in the top left corner of every page opens a sidebar listing all notes.
- The button sits in normal page flow and scrolls away with the page. It is not fixed in this version.
- The sidebar stays in view while the page scrolls, scrolls independently, and has its own close button, because the opening button may be off-screen.
- Notes are grouped into collapsible folders. Top-level notes are listed directly. Names omit the folder prefix.
- The current note is highlighted and its folder starts open.
- Wide screens: the sidebar occupies the left margin without covering the text, and stays open when moving between notes.
- Narrow screens: the sidebar overlays the page. Choosing a note, tapping outside, or pressing Esc closes it.
- The "All notes" list is removed from the home page.

## Non-goals

- A button fixed while scrolling.
- Search or filtering.

## Approaches

- **Collapsible folders (chosen):** 103 notes become scannable and names are shorter, but notes are hidden behind a click.
- **Flat list of paths:** everything is visible and findable with find-in-page, but it needs long scrolling and repeats folder prefixes.

## Left to the builder

Breakpoint, sidebar width, icon, animation, and how the open state is stored.
