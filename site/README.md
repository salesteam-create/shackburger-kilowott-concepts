# The Shack: scroll site prototype

Concept prototype by Kilowott. One continuous scroll stage built with Vite, GSAP ScrollTrigger and Lenis.

## Run it

```bash
npm install
npm run dev
```

`npm run build` outputs a static site to `dist/`.

## What's where

- `index.html`: all sections (preloader, hero, manifesto, signature burgers, Build with Sjefen, sides, deals, Bli Legende, locations, perks, footer, order confirmed).
- `404.html`: the "Oops, wrong grill" page.
- `src/main.js`: scroll choreography, colour washes, the burger stacking engine and the builder.
- `src/pattern.js`: the hand-drawn food doodle background pattern.
- `public/img/`: optimised WebP food and mascot art (1600 px and 800 px, never upscaled).
- `../source-art/food/`: original 2k transparent PNGs from Higgsfield.

Menu items, prices, deals and locations are sample content for the concept.

## Live preview (GitHub Pages)

GitHub Pages serves the root of `main`. To update it, run `npm run pages` in `site/`, which builds and copies the site to the repo root, then commit and push to `main`.
