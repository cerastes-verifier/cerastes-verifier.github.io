// Plausible Analytics for every page on cerastes.dev: this site and the documentation sites under it
// (/cerastes/doc/, /vlibcpp/doc/, ...). Each page loads this file with
//
//     <script type="module" src="/js/analytics.js"></script>
//
// The doc sites are built in other repositories and depend on this URL: keep it.
//
// domain must be the site's domain exactly as it is entered in the Plausible dashboard. endpoint is the Cloudflare
// Worker in analytics-proxy/, which passes each event on to Plausible; the blocklists block plausible.io itself.
import { init, track } from './vendor/pa.js';

init({
	domain: 'cerastes.dev',
	endpoint: 'https://edge.cerastes.dev/e',
	outboundLinks: true,
});

// A 404 page also reports a "404" event, with the missing path. This site's 404 page and every doc site's (the Antora
// default UI's 404 layout) mark their body with the class status-404. The event is non-interactive, so a visit that
// lands on a missing page and leaves still counts as a bounce. (A module script runs once the document is parsed, so
// document.body exists.)
if (document.body.classList.contains('status-404')) {
	track('404', { props: { path: location.pathname }, interactive: false });
}
