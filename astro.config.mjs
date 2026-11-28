import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// Change `site` to the live domain once it is connected (e.g. https://afriprimepoll.com).
export default defineConfig({
  site: 'https://afri-prime-poll-website.vercel.app',
  output: 'static',
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !page.includes('/admin') && !page.includes('/contact/thank-you') })],
  trailingSlash: 'ignore',
});
