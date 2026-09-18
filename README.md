# Desk

A portfolio that is a desk, not a page. Thirteen floppy disks lie on a wooden
surface; you can push them around, and clicking one slides its paper insert out
from underneath. That sheet is the case study. Esc, a click on the desk, or a
click on the sheet's left margin puts it back. The desk is lit for the hour —
the clock in the corner turns the lamp down for the evening.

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
the case studies are inlined at build time — so any static host will do, with
one condition: **every unknown path has to serve `index.html`.** Each case study
has a real URL (`/projects/cipher`), so a host that 404s on it breaks deep links
and refreshes. [public/_redirects](public/_redirects) covers Netlify and
Cloudflare Pages; elsewhere it is the host's SPA-fallback or rewrite setting.
Old `/#cipher` links still work — they are swapped for the path on load.

## Adding a project

Drop a markdown file in `projects/`. It is picked up at build time.

```markdown
---
title: Cipher
slug: cipher
year: 2024
role: Solo
featured: true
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
- `featured: true` sticks a foil star on the disk and marks the sheet. Five
  projects carry it; leave it off and the flag is simply absent. It is a
  highlight, not a filter — nothing sorts or hides by it.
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
The eight `[data-skin]` rules in [src/index.css](src/index.css) are deliberately
fewer than the projects — colours repeat, positions must not.

## Colour

The twelve colours at the top of [src/index.css](src/index.css) are the whole
palette: three creams, sand, sage, taupe and charcoal, then amber, tangerine,
orange, vermilion and red. Everything else in the file is one of them or a
`color-mix` of two — the desk, the disk shells, the label paper, the stamps,
the aged metal of the shutter. Change a token and it carries through the whole
desk; add a thirteenth colour and it stops being a system.

### Day and night

The clock is the light switch. Day runs 07:00 to 18:59 on the visitor's own
clock; either side of that [src/Clock.tsx](src/Clock.tsx) writes
`data-theme="night"` onto `<html>` and the room goes dark. Both hours are
constants at the top of that file, and nothing else in the app decides the
theme — there is one source of truth and it is the hour.

It is the same palette under a different lamp. `:root[data-theme='night']`
overrides the lighting tokens only — the desk colour and the two ends of its
timber gradient, the pool of light and how wide it falls, the mottling, the
vignette and the grain. The disks, the nameplate, the sticky note and the paper
are untouched, because paper does not change colour when you turn the lights
down; it just becomes the brightest thing in the room.

## How it fits together

| file | what it owns |
| --- | --- |
| `src/App.tsx` | the two-state machine, `/projects/<slug>` routing, layout maths |
| `src/Desk.tsx` | the surface, click-to-close, sticky note, nameplate |
| `src/Clock.tsx` | the corner clock, and the day/night lighting it sets |
| `src/Floppy.tsx` | one draggable disk: drag/click threshold, open and return |
| `src/Insert.tsx` | the paper sheet and its enter/exit |
| `src/markdown.ts` | frontmatter split → `js-yaml`, body → `marked` |

Two things are load-bearing and easy to undo by accident:

- **Everything on the desk is positioned by transform, never `left`/`top`.**
  Motion's drag turns on layout projection, so an object whose layout box moves
  gets a compensating transform and wanders off on every resize.
- **The desk uses `overflow: clip`, not `hidden`.** `hidden` is still a scroll
  container, and focusing the sheet scrolls the whole desk sideways.
