import { htmlLang, routes, type Locale } from './i18n';
import { settings } from './settings';
import { withBase } from './paths';
import type { EventView } from './events';

type Json = Record<string, unknown>;

export function siteOrigin(site: URL | undefined): URL {
  return site ?? new URL('https://attentionlab-ch.github.io');
}

const ids = (origin: URL) => ({
  organization: new URL(withBase('/#organization'), origin).href,
  website: new URL(withBase('/#website'), origin).href,
});

/** Organization and WebSite, shared by every page through @id references. */
export function siteGraph(origin: URL): Json[] {
  const id = ids(origin);
  const sameAs = [settings.linkedinUrl].filter(Boolean);
  return [
    {
      '@type': ['Organization', 'NGO'],
      '@id': id.organization,
      name: 'AttentionLab',
      legalName: settings.association.name,
      url: new URL(routes.home.de, origin).href,
      logo: {
        '@type': 'ImageObject',
        url: new URL(withBase('/icon-512.png'), origin).href,
        width: 512,
        height: 512,
      },
      email: settings.contactEmail,
      identifier: settings.association.uid,
      address: {
        '@type': 'PostalAddress',
        addressLocality: settings.association.place,
        addressCountry: 'CH',
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      '@type': 'WebSite',
      '@id': id.website,
      name: 'AttentionLab',
      url: new URL(routes.home.de, origin).href,
      inLanguage: [htmlLang.de, htmlLang.en],
      publisher: { '@id': id.organization },
    },
  ];
}

export function webPage(origin: URL, opts: { url: string; title: string; description: string; locale: Locale; image?: string }): Json {
  const id = ids(origin);
  return {
    '@type': 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.title,
    description: opts.description,
    inLanguage: htmlLang[opts.locale],
    isPartOf: { '@id': id.website },
    about: { '@id': id.organization },
    ...(opts.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: opts.image } } : {}),
  };
}

/** UTC offset of Europe/Zurich on a given day, for example "+01:00" or "+02:00". */
function zurichOffset(date: string, time: string): string {
  const instant = new Date(`${date}T${time || '12:00'}:00Z`);
  const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Zurich', timeZoneName: 'longOffset' })
    .formatToParts(instant)
    .find((part) => part.type === 'timeZoneName')?.value;
  const match = name?.match(/GMT([+-]\d{2}:\d{2})/);
  return match ? match[1] : '+01:00';
}

function dateTime(date: string, time: string): string {
  if (!time) return date;
  const padded = time.padStart(5, '0');
  return `${date}T${padded}:00${zurichOffset(date, padded)}`;
}

/** Event rich result. Only for events with a date, which Google requires. */
export function eventGraph(origin: URL, event: EventView, locale: Locale, url: string, image?: string): Json[] {
  const id = ids(origin);
  const graph: Json[] = [];
  if (event.date) {
    graph.push({
      '@type': 'Event',
      '@id': `${url}#event`,
      name: event.title,
      description: event.summary,
      url,
      inLanguage: htmlLang[locale],
      startDate: dateTime(event.date, event.startTime),
      ...(event.endTime ? { endDate: dateTime(event.date, event.endTime) } : {}),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place',
        name: event.place,
        address: {
          '@type': 'PostalAddress',
          ...(event.address ? { streetAddress: event.address } : {}),
          addressLocality: event.place,
          addressCountry: 'CH',
        },
      },
      ...(image ? { image: [image] } : {}),
      organizer: { '@id': id.organization },
      ...(event.audience ? { audience: { '@type': 'Audience', audienceType: event.audience } } : {}),
    });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'AttentionLab', item: new URL(routes.home[locale], origin).href },
      {
        '@type': 'ListItem',
        position: 2,
        name: locale === 'de' ? 'Veranstaltungen' : 'Events',
        item: new URL(routes.events[locale], origin).href,
      },
      { '@type': 'ListItem', position: 3, name: event.title, item: url },
    ],
  });
  return graph;
}

/** JSON for a script tag, with "<" escaped so content can never close the tag. */
export function jsonLd(graph: Json[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
