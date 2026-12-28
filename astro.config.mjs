import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const settings = JSON.parse(readFileSync(new URL('./src/content/settings.json', import.meta.url), 'utf8'));
const domain = String(settings.domain ?? '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
const site = process.env.SITE_URL ?? (domain ? `https://${domain}` : 'https://attentionlab-ch.github.io');
const base = process.env.BASE_PATH ?? (domain ? '/' : '/webpage');
const prefix = base.replace(/\/+$/, '');

const sections = [
  { de: '/veranstaltungen/', en: '/en/events/' },
  { de: '/hilfen-testen/', en: '/en/try-tools/' },
  { de: '/ueber-uns/', en: '/en/about/' },
  { de: '/datenschutz/', en: '/en/privacy/' },
].map((pair) => ({ de: `${prefix}${pair.de}`, en: `${prefix}${pair.en}` }));
const homes = { de: `${prefix}/`, en: `${prefix}/en/` };

function localePair(path) {
  for (const section of sections) {
    if (path.startsWith(section.de)) return { de: path, en: section.en + path.slice(section.de.length) };
    if (path.startsWith(section.en)) return { de: section.de + path.slice(section.en.length), en: path };
  }
  if (path === homes.de || path === homes.en) return homes;
  return undefined;
}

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
        const pair = localePair(path);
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
