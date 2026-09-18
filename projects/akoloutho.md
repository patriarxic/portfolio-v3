---
title: Akoloutho tin Agogi
slug: akoloutho
year: 2025
featured: true
role: Front-end & UI/UX, for Servier
categories: [product, dev]
stack: [Next.js, Storyblok, Upstash Redis]
links:
  live: https://akolouthotinagogi.gr
---
A Greek healthcare platform that teaches people with chronic illness their treatment, instead of handing them a leaflet.

Built for Servier Pharmaceuticals; the name means "I follow my treatment", and adherence is the whole point. Pharma content changes constantly and editorially, so the rule was that nothing is hardcoded — not even the redirects.

## What shipped
- A course engine: slide renderer, phase quizzes, Likert self-assessments, completion flows.
- An article library whose popular slots rank themselves from live analytics.
- CMS-managed redirects that regenerate Netlify's `_redirects` on publish.

## Notes
CMS blocks map one-to-one onto React components over shared types, so content and code can't diverge.
