# lukeg.xyz

Personal website for Luke Gamertsfelder — portfolio, blog, and poetry, built
with vanilla HTML, CSS, and JavaScript, plus [Three.js](https://threejs.org/)
and [GSAP](https://gsap.com/) for the interactive
3D letters.

**Live site:** [lukeg.xyz](https://www.lukeg.xyz)

## Pages

- `/` — Home: animated hero, about, apps, and projects you can try in the page
- `/about`, `/projects` — Redirect to their sections on the home page
- `/blog` — Blog posts
- `/poetry` — A collection of poems
- `/contact` — Contact form

## Tech stack

- HTML5 / CSS3 / vanilla JavaScript
- [Three.js](https://threejs.org/) for 3D rendering
- [GSAP](https://gsap.com/) for the hero's animation timing
- [Web3Forms](https://web3forms.com/) for the contact form
- Deployed on [Vercel](https://vercel.com/)

## Running locally

Open `index.html` directly, or serve the folder with any static file server:

```bash
python3 -m http.server 8000
```

Visitors don't need a build step. The built JavaScript is committed in `js/dist`:
`site.js` has the 3D letters and app icons, and `demos.js` has the home page's
project demos.

## Changing the JavaScript

Edit the files in `js/src`, not `js/dist`, then rebuild from the `tools` folder:

```bash
cd tools
npm install
npm run bundle
```

Use `npm run watch` to rebuild on every save.

## Common changes

- **Add a poem:** copy an `<article class="poem">` in `poetry/index.html`. Give
  your own poems `data-own`, then run `npm run bundle` so the home page's
  e-reader picks them up.
- **Add a blog post:** copy a file in `blog/tennis`, then add it to
  `blog/index.html`, `blog/feed.xml` and `sitemap.xml`.
- **Add a 3D page title:** add the words to `WORDS` in `tools/bake-letters.mjs`,
  run `npm run bake` and `npm run bundle`, then copy the `title-scene` markup
  from any page. If the word is wider than "Poems", give it an `--advance` in
  `css/style.css`, next to the one for "Get in touch".
- **Add a project demo:** write it in `js/src/demos`, list it in `main.js`
  there, and put `<div class="demo" data-demo="name"></div>` in the project.

The palette and fonts live in `css/tokens.css`. `js/src/hero/palette.js` keeps
a copy of the colors for the 3D scene, so change both together.

### Docker

A `Dockerfile` is included that serves the site with nginx:

```bash
docker build -t lukeg-xyz .
docker run -p 8080:80 lukeg-xyz
```
