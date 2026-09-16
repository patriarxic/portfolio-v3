---
title: Favigo
slug: favigo
year: 2022
role: Solo
categories: [dev, ui/ux]
stack: [Vue 3, TypeScript, Vite]
links:
  live: https://favigo.patriarxis.com
---
A favicon previewer: drop in an icon and see how it actually reads at the sizes browsers render it.

It closes the gap between a logo that looks fine in Figma at 512px and an unreadable smudge at 16. Accepts PNG, ICO, SVG and WebP, and nothing you upload leaves the browser.

## What shipped
- Size previews at 16, 32, 48 and 64 pixels, framed against light and dark contrast backgrounds.
- Live injection into the real browser tab while you preview.
- Drag-and-drop or file-picker upload, with a light/dark app theme.

## Notes
The best feature was the cheapest: swap the page's own `<link rel="icon">` and judge the real rendering, antialiasing and all.
