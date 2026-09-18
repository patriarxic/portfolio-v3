---
title: Fitpass Venues
slug: fitpass-venues
year: 2026
role: Web design & build
categories: [website, dev]
stack: [Next.js, Webflow DevLink, SCSS]
links:
  live: https://partners.fitpass.gr
---
A venue directory for Fitpass, the Up Hellas fitness benefit — browse the participating gyms, drill into any one of them.

It runs as a standalone Next.js app that visually continues the Webflow site rather than living inside it. That seam is normally where drift starts, so the chrome is imported rather than reimplemented.

## What shipped
- A two-pane directory: venue list on the left, selected venue's detail alongside.
- An internal API route proxying the partner API, keeping the key server-side.
- The real Webflow header and footer, pulled in as React components via DevLink.

## Notes
Imported chrome can't fall out of sync with the site it came from.
