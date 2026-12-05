import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const settings = JSON.parse(readFileSync(new URL('./src/content/settings.json', import.meta.url), 'utf8'));
const domain = String(settings.domain ?? '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
const site = process.env.SITE_URL ?? (domain ? `https://${domain}` : 'https://attentionlab-ch.github.io');
const base = process.env.BASE_PATH ?? (domain ? '/' : '/webpage');
const prefix = base.replace(/\/+$/, '');

const pairs = [
  { de: '/', en: '/en/' },
  { de: '/ueber-uns/', en: '/en/about/' },
].map((pair) => ({ de: `${prefix}${pair.de}`, en: `${prefix}${pair.en}` }));

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  redirects: {
    '/about': `${prefix}/ueber-uns/`,
    '/de': `${prefix}/`,
    '/de/ueber-uns': `${prefix}/ueber-uns/`,
    '/en/ueber-uns': `${prefix}/en/about/`,
  },
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const pair = pairs.find((p) => p.de === path || p.en === path);
        if (pair) {
          item.links = [
            { lang: 'de-CH', url: new URL(pair.de, site).href },
            { lang: 'en', url: new URL(pair.en, site).href },
          ];
        }
        return item;
      },
    }),
  ],
});
