---
title: Benefit Card
slug: benefit-card
year: 2026
role: Design & build
categories: [website, ui/ux]
stack: [GSAP, Vanilla JS, Vite]
links:
  live: https://benefit-card.patriarxis.com
---
A landing page for a FlexCar employee benefits card, told as a scroll story that hands off into a partner directory.

The page has two jobs that pull in opposite directions: sell the card, then let someone actually find a gym near them. The idea was to let the story finish before the directory starts, rather than interleaving them.

## What shipped
- A GSAP-pinned scroll story that plays discrete beats on band crossings instead of scrubbing.
- A filterable partner grid with category chips, search, live count and a detail modal.
- Hero stats derived from the partner list at boot, so the headline can't drift from the grid.

## Notes
Discrete beats over scrubbing, because scroll velocity on a trackpad is nobody's idea of a timeline.
