# Dahnial Syauqy — academic homepage

Plain HTML/CSS/JS site for GitHub Pages. No build step.

## Files
- `index.html` — page structure
- `style.css` — design (colours, fonts, layout)
- `script.js` — rendering, carousel, BibTeX parser, map
- `data.js` — ALL text content (bio, links, career, education, contact). Edit this to update the site.
- `publications.bib` — publication list. Paste new BibTeX entries here; counts and filters update automatically.
- `assets/` — photos (add more and list them in `data.js` → `photos`)

## Deploy
1. Copy all files into your `dahnialsyauqy.github.io` repository (root folder).
2. Commit and push. GitHub Pages serves `index.html` automatically.

## Preview locally
Opening `index.html` directly will not load `publications.bib` (browser security).
Run a local server in this folder instead:
    python -m http.server 8000
then open http://localhost:8000
