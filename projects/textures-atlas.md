---
title: Textures Atlas
slug: textures-atlas
year: 2026
role: Design & build
categories: [product, dev]
stack: [Next.js, MapLibre, Payload]
---
An interactive map of Athens surface textures — graffiti, marble, rust, tile — where every pin is a geolocated scan.

Built for designers and 3D artists sourcing place-tied reference material. The earlier React and Leaflet version couldn't grow past a hand-maintained dataset, so the rebuild put a real CMS behind it.

## What shipped
- Scans plotted on a custom archive-styled basemap, fetched by viewport bounds.
- An archive-style asset modal with carousel imagery, taxonomy tags and map-pack downloads.
- A Payload admin over Postgres and R2, so the library grows without code changes.

## Notes
Bounds-based fetching keeps the payload proportional to what's on screen, not to the size of the archive.
