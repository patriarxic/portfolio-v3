---
title: Spinzy
slug: spinzy
year: 2025
role: Design & build
categories: [brand, dev]
stack: [TypeScript, Konva, Vite]
links:
  live: https://spinzy.patriarxis.com
---
A full-screen prize wheel for FlexCar event stands, spun by guests and retuned by staff on the spot.

Odds had to be tunable by whoever was running the stand, not by a developer between events. So the prize catalogue and its weights are data a settings panel edits, not constants inside the wheel.

## What shipped
- A canvas wheel with weighted probability and per-outcome result modals.
- An operator settings panel with drag-and-drop prize ordering, live in production.
- A Pac-Man-style SUV runner as branded idle entertainment.

## Notes
Sounds are self-hosted rather than CDN-loaded — venue wifi was never going to be reliable.
