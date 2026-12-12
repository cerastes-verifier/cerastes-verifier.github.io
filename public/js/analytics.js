// Plausible Analytics for every page on cerastes.dev: this site and the documentation sites under it
// (/cerastes/doc/, /vlibcpp/doc/, ...). Each page loads this file with
//
//     <script type="module" src="/js/analytics.js"></script>
//
// The doc sites are built in other repositories and depend on this URL: keep it.
//
// domain must be the site's domain exactly as it is entered in the Plausible dashboard. endpoint is the Cloudflare
// Worker in analytics-proxy/, which passes each event on to Plausible; the blocklists block plausible.io itself.
import { init } from './vendor/pa.js';

init({
	domain: 'cerastes.dev',
	endpoint: 'https://edge.cerastes.dev/e',
	outboundLinks: true,
});
