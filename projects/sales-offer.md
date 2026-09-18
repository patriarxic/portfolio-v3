---
title: Sales Offer
slug: sales-offer
year: 2026
featured: true
role: Design & build
categories: [product, dev]
stack: [Next.js, pdf-lib, pdf.js]
links:
  live: https://sales-offer.patriarxis.com
---
A personalised B2B offer portal: a prospect opens a tokenised link, reads their own pricing, and accepts or declines from any device.

It replaced emailed PDF attachments and manual follow-up. The catch was that offers had to stay visually identical to the brochures sales already used, which ruled out rebuilding them as HTML.

## What shipped
- A PDF pipeline: AcroForm fill, server-side rasterisation to a WebP cache, in-browser booklet viewer.
- Eleven offer types across three product families, each with its own pricing map.
- Bilingual routing and matching accept/decline motion.

## Notes
The document the prospect reads is still the document sales signs off on — only faster to open.
