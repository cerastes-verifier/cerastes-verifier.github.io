<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/assets/cerastes-lockup-on-dark.svg">
  <img alt="Cerastes" src="src/assets/cerastes-lockup-on-light.svg" height="72">
</picture>

Source for [cerastes.dev](https://cerastes.dev), the website for Cerastes, a deductive verifier for C and C++. Built with [Astro](https://astro.build).

## Development

Requires Node 22.12 or later.

```sh
npm install
npm run dev       # dev server at http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve dist/ locally
```

## Layout

| Path | Contents |
|---|---|
| `src/pages/index.astro` | The site's single page |
| `src/assets/` | Logo files imported by pages |
| `src/pages/js/plausible.js.ts` | Serves the Plausible tracker from npm at `/js/plausible.js` |
| `public/` | Files served as-is: favicons, app icons, web manifest, social preview, `js/analytics.js` |

## Analytics

Every page on `cerastes.dev` reports to [Plausible](https://plausible.io), as the one Plausible site `cerastes.dev`. That covers this site and the documentation sites served below it (`/cerastes/doc/`, `/vlibcpp/doc/`, ...), each of which is built in its own repository. Every page loads the same script:

```html
<script type="module" src="/js/analytics.js"></script>
```

- `public/js/analytics.js` calls `init()` with the site's options. `domain` must be the site's domain exactly as it is entered in the Plausible dashboard.
- `/js/plausible.js` is the tracker, `@plausible-analytics/tracker` from npm, served unchanged by `src/pages/js/plausible.js.ts`. Dependabot updates it with the other dependencies.

The doc sites load these files from this site, so **keep both URLs**: renaming or removing them silently stops analytics on every doc site. A new doc site needs only the script tag above, in its Antora UI's `partials/head-scripts.hbs`.

The tracker ignores `localhost`, so the dev server sends nothing.

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.

The site is served at the custom domain `cerastes.dev`, configured in **Settings → Pages → Custom domain**. The `site` option in `astro.config.mjs` must match it, because it is used to build absolute URLs such as the social preview image.
