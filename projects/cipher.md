---
title: Cipher
slug: cipher
year: 2024
role: Solo
categories: [dev, product]
stack: [Vue 3, TypeScript, Vitest]
links:
  live: https://cipher.patriarxis.com
---
A password generator that runs entirely in your browser and makes no network calls at all.

The answer to not wanting to paste a generated password into, or out of, someone else's server. For a tool like this "nothing leaves your browser" is only worth saying if it's verifiable, which shaped every decision about it.

## What shipped
- Generation via `crypto.getRandomValues`, not `Math.random` — a CSPRNG, covered by unit tests.
- Length, character-set and ambiguous-character controls with a live strength meter.
- Preferences in `localStorage`, light and dark themes, no account.

## Notes
Zero requests, a static build, and MIT source — the claim is checkable rather than promised.
