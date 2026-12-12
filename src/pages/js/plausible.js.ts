// Serves the Plausible tracker from npm (@plausible-analytics/tracker) unchanged, at the fixed URL
// https://cerastes.dev/js/plausible.js. It is an ES module; public/js/analytics.js imports it and calls init().
import tracker from '@plausible-analytics/tracker?raw';

export function GET() {
	return new Response(tracker, {
		headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
	});
}
