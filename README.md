# Desk

A portfolio that is a desk, not a page. Thirteen floppy disks lie on a wooden
surface; you can push them around, and clicking one slides its paper insert out
from underneath. That sheet is the case study. Esc, a click on the desk, or a
click on the sheet's left margin puts it back.

There are only two states: `idle` (the desk) and `open(slug)` (the desk with one
sheet out). No modal, no router, no page transition.

## Running it

```bash
npm install
npm run dev
```

```bash
npm run build
```

The build writes plain static files to `dist/`. Nothing is fetched at runtime —
the case studies are inlined at build time — so any static host will do. Deep
links use the hash (`/#cipher`), which needs no server rewrite rules.

## Adding a project

Drop a markdown file in `projects/`. It is picked up at build time.

```markdown
---
title: Cipher
slug: cipher
year: 2024
role: Solo
categories: [dev, product]
stack: [Vue 3, TypeScript, Vitest]
links:
  live: https://cipher.patriarxis.com
---
One-sentence pitch. Then 2–3 sentences on the problem and the idea.

## What shipped
- Outcome, not a diary.
- Second outcome.
- Third, max.

## Notes
Optional one-liner.
```

- `categories` must come from `website`, `product`, `ui/ux`, `dev`, `brand`.
  Two per project is plenty; anything else fails the build.
- `title` and `year` go on the disk label, `categories` become stamps on the
  sheet, `stack` is one line in the footer, `links.live` is a small link. Omit
  `links` entirely and the footer is just the stack line.
- **Keep the body short.** A sheet is sized to be read in one view. The desk
  scales the paper and its type to the viewport, and the current bodies fit with
  room to spare down to a phone; a much longer one will run past the paper.
- Keep titles to about two words. `Akoloutho tin Agogi` is the longest one that
  still sits on a disk label without crowding it.

Disk order on the desk comes from `ORDER` in [src/projects.ts](src/projects.ts).
Resting positions, rotations and the open composition all live in `computeLayout`
in [src/App.tsx](src/App.tsx). Your name, one line about you and a contact
address are the `ME` object in [src/Desk.tsx](src/Desk.tsx) — the sticky note and
the nameplate are the whole "about" section.

**Adding a fourteenth project means adding a fourteenth spot.** `WIDE_SPOTS` and
`TIGHT_SPOTS` are indexed with `index % length`, so a project past the end of
those lists lands exactly on top of an earlier disk instead of beside it. The
tight list is seven rows of two with the sticky note in the fourteenth slot;
a new row has to stay clear of the nameplate in the bottom-left corner.
`SKINS` in [src/Floppy.tsx](src/Floppy.tsx) is deliberately shorter than the
project list — colours repeat, positions must not.

## How it fits together

| file | what it owns |
| --- | --- |
| `src/App.tsx` | the two-state machine, hash routing, and all layout maths |
| `src/Desk.tsx` | the surface, click-to-close, sticky note, nameplate |
| `src/Floppy.tsx` | one draggable disk: drag/click threshold, open and return |
| `src/Insert.tsx` | the paper sheet and its enter/exit |
| `src/markdown.ts` | frontmatter split → `js-yaml`, body → `marked` |

Two things are load-bearing and easy to undo by accident:

- **Everything on the desk is positioned by transform, never `left`/`top`.**
  Motion's drag turns on layout projection, so an object whose layout box moves
  gets a compensating transform and wanders off on every resize.
- **The desk uses `overflow: clip`, not `hidden`.** `hidden` is still a scroll
  container, and focusing the sheet scrolls the whole desk sideways.
