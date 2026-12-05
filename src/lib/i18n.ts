export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'de';

export const htmlLang: Record<Locale, string> = { de: 'de-CH', en: 'en' };
export const ogLocale: Record<Locale, string> = { de: 'de_CH', en: 'en_GB' };

export const routes = {
  home: { de: '/', en: '/en/' },
  about: { de: '/ueber-uns/', en: '/en/about/' },
} as const;

export type RouteKey = keyof typeof routes;

export const joinAnchor = 'mitmachen';

export function otherLocale(locale: Locale): Locale {
  return locale === 'de' ? 'en' : 'de';
}
