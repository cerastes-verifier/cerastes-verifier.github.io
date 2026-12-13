// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://cerastes.dev',
	integrations: [
		// Writes /sitemap-index.xml, which public/robots.txt names. It lists this site's pages (the 404 page is left out)
		// and the sitemaps the doc sites write themselves: each is built in its own repository, and Antora writes the
		// sitemap at its site root. Add a new doc site's sitemap here.
		sitemap({
			customSitemaps: ['https://cerastes.dev/cerastes/doc/sitemap.xml', 'https://cerastes.dev/vlibcpp/doc/sitemap.xml'],
		}),
	],
});
