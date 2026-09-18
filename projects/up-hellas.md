---
title: Up Hellas
slug: up-hellas
year: 2025
featured: true
role: Web design & design systems
categories: [brand, website]
stack: [Webflow, Storybook, Dynamics 365]
links:
  live: https://uphellas.gr
---
The corporate site and shared design system for the Greek arm of the Up Group benefits business.

A Webflow marketing site and a growing set of standalone Next.js apps had to read as one company, and brand values copied into each would drift within a release. The idea: ship the design system as versioned npm packages both runtimes consume, with semantic tokens as the public API.

## What shipped
- uphellas.gr — Webflow design system, site architecture and per-product landing pages.
- A tokens + foundations monorepo, documented in Storybook, published to GitHub Packages.
- CRM automation journeys and email templates in Microsoft Dynamics 365.

## Notes
A palette change lands once, in a package — never chased through app code.
