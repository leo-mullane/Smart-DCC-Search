## Smart DCC — site search prototype

A lo-fi, interactive wireframe of how search on smartdcc.co.uk would work after the rebuild, built from ClerksWell's search review. Structure and behaviour only: greyscale by design, no visual design.

Taxonomy names come from the review. Every page, document, consultation, news item, event and supplier is **illustrative**: about 170 items shaped like the real site, not the real catalogue.

**Version 0.1 · December 2026 · first draft**

## Viewing it

Published with GitHub Pages: **Settings → Pages → Branch: `main`, folder: `/ (root)`**.
The contents page is `index.html` at the repository root. All links are relative and there is no server-side code, so it also opens straight from disk.

## Repository layout

```
index.html, pages/, css/, js/,    ← GENERATED. What GitHub Pages serves. Do not edit.
assets/, .nojekyll
src/                              ← edit here
  index.html                      the contents hub
  includes/header.html, footer.html
  pages/  css/  js/  assets/
requirements/requirements.md      R01–R32, traced to the review
build-includes.js                 builds src/ into the root, resolving includes
validate.js                       tag balance, handlers, internal links
```

## Making a change

```
node build-includes.js && node validate.js
```

Search behaviour (ranking tiers, synonyms, reference formats, filters, promoted results, title clean-up) lives in the `CONFIG` object at the bottom of `src/js/data.js`. The engine is `src/js/engine.js`.
