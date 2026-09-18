---
title: Stratakis Lab
slug: stratakis-lab
year: 2024
featured: true
role: Lead front-end & UI/UX
categories: [website, ui/ux]
stack: [React, WordPress, Redux]
links:
  live: https://stratakislab.iesl.forth.gr
---
The public site for a laser research lab at IESL-FORTH — its shop window for collaborators and funding bodies.

A lab publishes constantly: papers, news, people, equipment. So the site had to be fully CMS-driven from day one, with a visual language that felt like the science rather than like a university template.

## What shipped
- Seven content sections on a shared detail-page pattern, all fed by headless WordPress.
- A laser-inspired identity and an in-house component library built to carry it.
- A bilingual EL/EN layer over lazy-loaded routes and preloaded hero assets.

## Notes
ACF response shapes are mirrored as TypeScript entities, so a backend change breaks the build, not the site.
