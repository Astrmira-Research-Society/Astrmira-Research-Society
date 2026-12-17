import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { writeFile } from 'node:fs/promises';
import { inSitemap } from './src/data/indexing';

const indexNow = {
  name: 'indexnow-verification',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const key = process.env.INDEXNOW_KEY;
      if (key && /^[A-Za-z0-9-]{8,128}$/.test(key)) await writeFile(new URL(key + '.txt', dir), key);
    },
  },
};

export default defineConfig({
  site: 'https://astrmira.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: inSitemap }),
    indexNow,
  ],
  devToolbar: { enabled: false },
});
