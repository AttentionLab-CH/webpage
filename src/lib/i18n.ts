import { withBase } from './paths';

export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'de';

export const htmlLang: Record<Locale, string> = { de: 'de-CH', en: 'en' };
export const ogLocale: Record<Locale, string> = { de: 'de_CH', en: 'en_GB' };

export const routes = {
  home: { de: withBase('/'), en: withBase('/en/') },
  about: { de: withBase('/ueber-uns/'), en: withBase('/en/about/') },
  support: { de: withBase('/hilfen-testen/'), en: withBase('/en/try-tools/') },
  events: { de: withBase('/veranstaltungen/'), en: withBase('/en/events/') },
  privacy: { de: withBase('/datenschutz/'), en: withBase('/en/privacy/') },
} as const;

export type RouteKey = keyof typeof routes;

export type LocalePaths = Record<Locale, string>;

export function eventPaths(slug: string): LocalePaths {
  return { de: `${routes.events.de}${slug}/`, en: `${routes.events.en}${slug}/` };
}

export const joinAnchor = 'mitmachen';
export const otherAnchor: Record<Locale, string> = { de: 'anlaufstellen', en: 'other-services' };

export function otherLocale(locale: Locale): Locale {
  return locale === 'de' ? 'en' : 'de';
}
