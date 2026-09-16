---
title: Signet
slug: signet
year: 2023
role: Solo
categories: [product, ui/ux]
stack: [Vue 3, CodeMirror, TypeScript]
links:
  live: https://signet.patriarxis.com
---
An email signature library: pick a template, fill in your details, copy HTML that survives Outlook.

Aimed at the person who needs one good signature and doesn't want to hand their contact details to a SaaS product to get it. No accounts, no cloud, no subscription — everything stays in the browser.

## What shipped
- Inline editing on the signature itself, plus a selection-based formatting toolbar.
- A preview/source toggle with beautified, highlighted markup and one-click copy.
- Placeholder text that never survives into the copied output.

## Notes
The app chrome has a dark mode; the signatures never do. A dark signature breaks the moment it lands in an inbox.
