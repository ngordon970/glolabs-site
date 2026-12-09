# Glo Labs – static design snapshot

A static copy of https://glolabs.us (hosted on Lapis), captured 2026-12-07 from the fully rendered pages.
Purpose: edit layout, CSS and copy with Claude Code, then hand the changes to Austin to apply in Lapis.

## Preview
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## What this is / isn't
- It is a visual + content snapshot: HTML (scripts removed), compiled CSS, fonts, product images, COA files.
- It is NOT the Lapis source. Login, search and live product/price data do not work here. `/checkout` (and `/cart`) is a design stand-in, not the real checkout.
- The real site is a Next.js app whose styles are compiled into `_next/static/immutable/chunks/*.css`
  (minified, hashed names). Edit those or add overrides in `custom.css` (see below).

## Workflow for changes
1. Edit pages (`*/index.html`) or CSS and preview locally.
2. Put anything that should be a reusable override in `custom.css` and add
   `<link rel="stylesheet" href="/custom.css">` to the pages you test.
3. Run `git diff` (or ask Claude Code to write a "changes for Austin" summary: exact copy,
   CSS rules, and which Lapis setting/block each belongs to) and send that to Austin.

## Layout
- `store/` home, `catalog/` + `catalog/<slug>/` products, `about/ faq/ contact/ lab-results/ affiliate/ legal/`
- `_next/` compiled CSS and fonts, `assets/media/` images and COAs from Lapis storage
- `index.html` copy of `/store` (the live site redirects `/` to `/store`)
