import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { writeFile } from 'node:fs/promises';
import { inSitemap } from './src/data/indexing';
import { paperSitemap, sitemapDates } from './src/data/sitemap';

const site = 'https://astrmira.org';
let dates;

const searchFiles = {
  name: 'search-files',
  hooks: {
    'astro:build:start': async () => {
      dates = await sitemapDates();
    },
    'astro:build:done': async ({ dir }) => {
      await writeFile(new URL('sitemap-papers.xml', dir), paperSitemap(new URL(site), dates));
      const key = process.env.INDEXNOW_KEY;
      if (key && /^[A-Za-z0-9-]{8,128}$/.test(key)) await writeFile(new URL(key + '.txt', dir), key);
    },
  },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: inSitemap,
      serialize(item) {
        item.lastmod = dates.get(new URL(item.url).pathname);
        return item;
      },
    }),
    searchFiles,
  ],
  devToolbar: { enabled: false },
});
