// Plausible Analytics for every page on cerastes.dev: this site and the documentation sites under it
// (/cerastes/doc/, /vlibcpp/doc/, ...). Each page loads this file with
//
//     <script type="module" src="/js/analytics.js"></script>
//
// The doc sites are built in other repositories and depend on this URL: keep it.
//
// domain must be the site's domain exactly as it is entered in the Plausible dashboard.
import { init } from './vendor/pa.js';

init({
	domain: 'cerastes.dev',
	outboundLinks: true,
});
