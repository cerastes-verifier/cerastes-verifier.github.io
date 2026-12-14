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
| `src/pages/index.astro` | The home page |
| `src/pages/404.astro` | The 404 page, which GitHub Pages serves for any missing URL outside the doc sites |
| `src/layouts/Base.astro` | The page shell: the shared head (icons, analytics, fonts) and the global styles |
| `src/components/DocLinks.astro` | The documentation links, as cards, on both pages |
| `src/assets/` | Logo files imported by pages |
| `src/pages/js/vendor/pa.js.ts` | Serves the Plausible tracker from npm at `/js/vendor/pa.js` |
| `public/` | Files served as-is: favicons, app icons, web manifest, social preview, `robots.txt`, `js/analytics.js` |
| `analytics-proxy/` | The Cloudflare Worker that forwards analytics events to Plausible (not part of the site) |

## Search engines

- **`public/robots.txt`** is the only robots file crawlers read for `cerastes.dev`, so it covers the doc sites too. It allows everything, and it names the sitemap index.
- **`/sitemap-index.xml`** is written at build time by `@astrojs/sitemap` (`astro.config.mjs`). It lists this site's pages, without the 404 page, and the sitemaps that Antora writes for each doc site (`/cerastes/doc/sitemap.xml`, `/vlibcpp/doc/sitemap.xml`). **A new doc site needs its sitemap added to `customSitemaps`**, or search engines will find its pages only through links.
- **The home page** carries what search results show: the `<title>` and meta description, a canonical URL, Open Graph tags for link previews, and schema.org structured data (JSON-LD) naming the site, its publisher and the software. The comments in `src/pages/index.astro` give the length limits. Check the structured data with the [Schema Markup Validator](https://validator.schema.org/) after changing it. Its node for the software is `SoftwareSourceCode`, not `SoftwareApplication`: Google treats the latter as an app listing, and reports it as an error without a price and ratings.
- **Links to the docs** use each page's canonical URL, such as `/cerastes/doc/overview.html`, not `/cerastes/doc/`, which is a redirect page marked `noindex`.
- **The 404 page** is marked `noindex` and has no canonical URL, because GitHub Pages serves it at every missing address.
- **Doc pages** get their search title and description in their own repository: each page's `:description:` attribute, an optional `:page-head-title:`, and `site.title` in the playbook, which ends every other page's title (`doc/ui/supplemental/partials/head-title.hbs`).
- **Every doc site's repository must enforce HTTPS** (Settings → Pages → Enforce HTTPS). The doc sites share this site's domain and certificate, but the setting is per repository: without it, a doc site also answers on `http://` with a 200 instead of a redirect, and Search Console lists its `http://` pages as "Alternate page with proper canonical tag". To check a repository: `gh api repos/cerastes-verifier/<repo>/pages --jq .https_enforced`.

In Google Search Console, submit `https://cerastes.dev/sitemap-index.xml` under Sitemaps.

Search Console's "Page with redirect" list always holds `http://cerastes.dev/`, `http://www.cerastes.dev/` and `https://www.cerastes.dev/`. That is expected: GitHub Pages sends each of them, with a 301, to `https://cerastes.dev/`, and Google indexes only that URL. Validating a fix for them will fail, since they are meant to stay redirects.

## Analytics

Every page on `cerastes.dev` reports to [Plausible](https://plausible.io), as the one Plausible site `cerastes.dev`. That covers this site and the documentation sites served below it (`/cerastes/doc/`, `/vlibcpp/doc/`, ...), each of which is built in its own repository. Every page loads the same script:

```html
<script type="module" src="/js/analytics.js"></script>
```

- `public/js/analytics.js` calls `init()` with the site's options. `domain` must be the site's domain exactly as it is entered in the Plausible dashboard. `endpoint` sends the events to the event proxy below instead of to `plausible.io`.
- It imports the tracker, `/js/vendor/pa.js`: `@plausible-analytics/tracker` from npm, served unchanged by `src/pages/js/vendor/pa.js.ts`. Dependabot updates it with the other dependencies.

The doc sites load `/js/analytics.js` from this site, so **keep that URL**: renaming or removing it silently stops analytics on every doc site. A new doc site needs only the script tag above, in its Antora UI's `partials/head-scripts.hbs`.

The tracker ignores `localhost`, so the dev server sends nothing.

**404s.** A page whose `<body>` has the class `status-404` also sends a `404` event, with the missing path as its `path` property, non-interactive so that a visit that lands on a missing page and leaves still counts as a bounce. This site's 404 page (`src/pages/404.astro`) has that class, and so does every doc site's, because it is what the Antora default UI's 404 layout puts there; GitHub Pages serves the doc sites' 404 pages for missing URLs under `/cerastes/` and `/vlibcpp/`. The events show in the dashboard only once the goal exists: Site Settings → Goals → Add goal → Custom event → `404`.

**Names.** Ad blockers block URLs by name: EasyPrivacy and AdGuard block any URL ending in `/plausible.js`, and EasyPrivacy blocks event URLs on `stats.` and `analytics.` hosts. Keep words such as "plausible", "stats", "tracking" and "pageview" out of every analytics URL. On 2026-12-12, `/js/analytics.js`, `/js/vendor/pa.js` and `https://edge.cerastes.dev/e` passed EasyPrivacy, EasyList, uBlock filters, uBlock filters – Privacy and AdGuard Tracking Protection.

### Event proxy (`analytics-proxy/`)

The common blocklists block `plausible.io` itself, and GitHub Pages cannot forward requests. So a Cloudflare Worker at `https://edge.cerastes.dev/e` takes the events and passes them on to Plausible's event API, as [Plausible's proxy guide](https://plausible.io/docs/proxy/introduction) describes: with the browser's headers, minus `Cookie` and `Authorization`, and with the visitor's IP address, which Plausible needs to count unique visitors. It is a Workers Custom Domain, so `cerastes.dev` itself stays DNS-only on GitHub Pages. It fits in Cloudflare's free plan.

Cloudflare deploys it, not GitHub Actions: the Worker `cerastes-analytics-proxy` (its name must match `name` in `analytics-proxy/wrangler.jsonc`) is connected to this repository with Workers Builds. A push to `main` that changes `analytics-proxy/` runs its deploy command, `npx wrangler deploy --config analytics-proxy/wrangler.jsonc`, with no build command. To deploy by hand instead, from a Cloudflare login that can edit the `cerastes.dev` zone:

```sh
npx wrangler@4 login     # once per machine
npx wrangler@4 deploy --config analytics-proxy/wrangler.jsonc
```

Then check it. A request with `X-Debug-Request: true` is not recorded; Plausible answers it with the IP address it sees:

```sh
curl -si https://edge.cerastes.dev/e -H 'Content-Type: text/plain' -H 'X-Debug-Request: true' \
  -A 'Mozilla/5.0 (X11; Linux x86_64)' -d '{"n":"pageview","u":"https://cerastes.dev/","d":"cerastes.dev"}'
```

That address must be your own (compare `ip=` in `https://www.cloudflare.com/cdn-cgi/trace`), not a Cloudflare one: from a Cloudflare address, Plausible drops every event. Plausible answers a dropped event `202`, like a counted one, with an `x-plausible-dropped: 1` header.

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.

The site is served at the custom domain `cerastes.dev`, configured in **Settings → Pages → Custom domain**. The `site` option in `astro.config.mjs` must match it, because it is used to build absolute URLs such as the social preview image.
