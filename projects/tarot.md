---
title: Tarot
slug: tarot
year: 2026
featured: true
role: Design & build
categories: [website, ui/ux]
stack: [Next.js, Framer Motion, SCSS]
links:
  live: https://tarot.patriarxis.com
---
A campaign game for Up Hellas that dresses a B2B lead form as a fortune telling.

Visitors draw three cards — Problem, Prediction, Solution — and the reading is gated behind a qualified contact form. The interesting constraint was fitting a real React app into a Webflow page without rebuilding it in Webflow.

## What shipped
- A full draw-and-reveal flow: idle invitation, curtain, card draw, per-card reveal, completion.
- A validated, reCAPTCHA-gated lead form with bilingual EL/EN copy throughout.
- A thin iframe bridge into the Webflow site, so one codebase owns the whole experience.

## Notes
Set to noindex on purpose — a campaign microsite shouldn't compete with the main domain.
