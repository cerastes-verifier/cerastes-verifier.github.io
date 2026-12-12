// Serves the Plausible tracker from npm (@plausible-analytics/tracker) unchanged, at https://cerastes.dev/js/vendor/pa.js.
// It is an ES module; public/js/analytics.js imports it and calls init().
//
// The file name avoids "plausible": EasyPrivacy and AdGuard block any URL ending in /plausible.js.
import tracker from '@plausible-analytics/tracker?raw';

export function GET() {
	return new Response(tracker, {
		headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
	});
}
