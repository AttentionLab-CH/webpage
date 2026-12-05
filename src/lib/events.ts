import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { resolveImage, paragraphs } from './content';
import { eventPaths, type Locale, type LocalePaths } from './i18n';
import { settings } from './settings';

export interface EventView {
  slug: string;
  paths: LocalePaths;
  href: string;
  title: string;
  summary: string;
  date: string;
  startTime: string;
  endTime: string;
  place: string;
  address: string;
  audience: string;
  cost: string;
  description: string[];
  program: string[];
  registrationHref: string;
  image?: ImageMetadata;
  imageAlt: string;
}

const intlLocale: Record<Locale, string> = { de: 'de-CH', en: 'en-GB' };

export function todayInZurich(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date());
}

function asUtcDate(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function dateParts(date: string, locale: Locale) {
  const value = asUtcDate(date);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale[locale], { timeZone: 'UTC', ...options }).format(value);
  return {
    weekday: format({ weekday: 'long' }),
    day: format({ day: 'numeric' }),
    month: format({ month: 'long' }),
    year: format({ year: 'numeric' }),
    full: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  };
}

export function timeRange(event: Pick<EventView, 'startTime' | 'endTime'>, locale: Locale): string {
  const clock = (value: string) => (locale === 'de' ? value.replace(':', '.') : value);
  if (!event.startTime) return '';
  const range = event.endTime ? `${clock(event.startTime)}–${clock(event.endTime)}` : clock(event.startTime);
  return locale === 'de' ? `${range} Uhr` : range;
}

export async function getEvents(locale: Locale) {
  const today = todayInZurich();
  const entries = await getCollection('events', ({ data }) => !data.draft);
  const de = locale === 'de';
  const events: EventView[] = entries.map(({ id, data }) => {
    const paths = eventPaths(id);
    const title = de ? data.titleDe : data.titleEn;
    const subject = encodeURIComponent(title);
    return {
      slug: id,
      paths,
      href: paths[locale],
      title,
      summary: de ? data.summaryDe : data.summaryEn,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      place: de ? data.placeDe : data.placeEn,
      address: data.address,
      audience: de ? data.audienceDe : data.audienceEn,
      cost: de ? data.costDe : data.costEn,
      description: paragraphs(de ? data.descriptionDe : data.descriptionEn),
      program: de ? data.programDe : data.programEn,
      registrationHref: data.registrationUrl || `mailto:${settings.contactEmail}?subject=${subject}`,
      image: data.image ? resolveImage(data.image) : undefined,
      imageAlt: (de ? data.imageAltDe : data.imageAltEn) ?? '',
    };
  });

  const upcoming = events
    .filter((event) => !event.date || event.date >= today)
    .sort((a, b) => {
      if (a.date && b.date) return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
      if (a.date) return -1;
      if (b.date) return 1;
      return a.title.localeCompare(b.title, intlLocale[locale]);
    });

  const past = events
    .filter((event) => event.date && event.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  return { upcoming, past, all: [...upcoming, ...past] };
}
