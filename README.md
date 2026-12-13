# Lambda IITH: new site

A redesign of the Lambda IITH (software club of IIT Hyderabad) website. React, Vite and GSAP, dark only, purple.

- **Live site:** https://naomirajwanshi02.github.io/lambda-iith-site/
- **Figma:** https://www.figma.com/design/LVnmYQnUBETT40EwGUT2wW (page **New site**; the other pages are earlier rounds and references)

## Run it

```
npm install
npm run dev
```

`npm run build` writes `dist/`. Every push to `main` rebuilds and redeploys the live site (`.github/workflows/pages.yml`).

## What's in it

- **Hero:** a dithered λ drawn as square purple dots on a canvas (`src/components/DitherField.jsx`). It sways, opens under the pointer and reacts to scroll. Reduced motion shows one still frame.
- **Background:** a fixed field of square dots behind every page (`src/components/AsciiSky.jsx`). A glow follows the mouse; ripples come only from pressing buttons.
- **Contributions:** a year of days packed edge to edge (weekday rows, week columns) in the site's purples, Less → More (`src/sections/Contributions.jsx`). Hover or tap a square for its day; a click sends a wave across every square, each breaking into a dot and rebuilding, like the background field. The day box sits on the page and is kept inside the window. **The daily numbers are placeholders**: put real counts in `contributions.daily` in `src/content.js`.
- **Footer game:** Bug Squash, 30-second rounds, with dotted ▶ PLAY, pause and ✕ buttons (`src/components/BugSquash.jsx`).
- **Favicon:** the λ on its own (`index.html`).

## Pages

| URL | File |
|---|---|
| `#/` | `src/pages/Home.jsx` (uses `src/sections/*`) |
| `#/about` | `src/pages/About.jsx` |
| `#/blog` | `src/pages/Blog.jsx` |
| `#/projects` | `src/pages/Projects.jsx` |
| `#/projects/<slug>` | `src/pages/ProjectPage.jsx` |
| `#/team` | `src/pages/Team.jsx` |

The hash router is in `src/router.js`.

## Where to change things

| To change… | Edit |
|---|---|
| Text, projects, blog posts, events, team, stats, contribution bands | `src/content.js` |
| Colours, type sizes, spacing | `src/tokens.css` and `src/styles.css` |
| A section's layout | `src/sections/<Section>.jsx` and its `.css` |
