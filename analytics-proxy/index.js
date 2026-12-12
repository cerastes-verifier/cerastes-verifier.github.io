// Cloudflare Worker that forwards Plausible Analytics events for cerastes.dev to Plausible.
//
// The pages on cerastes.dev send each event to https://edge.cerastes.dev/e instead of to plausible.io, which the
// common blocklists block. This Worker passes it on to Plausible's event API, as Plausible's proxy guide describes
// (https://plausible.io/docs/proxy/introduction): with the browser's own headers, minus any that carry credentials,
// and with the visitor's IP address.

const PATH = '/e';
const UPSTREAM = 'https://plausible.io/api/event';

// The pages are on https://cerastes.dev and the Worker is on another origin, so the browser needs these to read the
// reply. The tracker sends no credentials, so any origin will do.
const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'POST',
	'Access-Control-Allow-Headers': 'Content-Type',
	'Access-Control-Max-Age': '86400',
};

export default {
	async fetch(request) {
		if (new URL(request.url).pathname !== PATH) {
			return new Response('Not found', { status: 404 });
		}
		// The tracker's request (text/plain, no custom headers) needs no preflight; answer one anyway.
		if (request.method === 'OPTIONS') {
			return new Response(null, { status: 204, headers: CORS });
		}
		if (request.method !== 'POST') {
			return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST, OPTIONS' } });
		}

		const headers = new Headers(request.headers);
		headers.delete('Cookie');
		headers.delete('Authorization');
		// Plausible counts unique visitors from the IP address and the User-Agent. Without the visitor's IP it sees the
		// Worker's, and drops the event while still answering 202. It reads CF-Connecting-IP before X-Forwarded-For, and
		// Cloudflare may fill CF-Connecting-IP with the Worker's own address on the way out, so set both.
		const ip = request.headers.get('CF-Connecting-IP');
		if (ip) {
			headers.set('X-Forwarded-For', ip);
			headers.set('CF-Connecting-IP', ip);
		}

		const upstream = await fetch(UPSTREAM, { method: 'POST', headers, body: await request.text() });
		const response = new Response(upstream.body, upstream);
		for (const [name, value] of Object.entries(CORS)) {
			response.headers.set(name, value);
		}
		return response;
	},
};
