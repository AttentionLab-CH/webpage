import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const optionalText = z.string().trim().optional().default('');

const seo = z.object({
  title: text,
  description: text,
  image: optionalText,
  imageAlt: optionalText,
});

const headline = z.object({
  title: text,
  highlight: optionalText,
  lead: text,
});

const home = z.object({
  seo,
  hero: headline.extend({
    button: text,
    supportButton: text,
    graphicLabel: text,
  }),
  areas: z.object({
    title: text,
    lead: optionalText,
    items: z.array(z.object({ name: text, text })).length(4),
  }),
  statement: z.object({
    title: text,
    highlight: optionalText,
  }),
  nextEvent: z.object({
    title: text,
    link: text,
  }),
  focuswatch: z.object({
    title: text,
    text,
    credit: text,
    link: text,
    screens: z.array(z.object({ image: text, alt: text })).min(1).max(3),
  }),
  join: z.object({
    title: text,
    text,
    groups: z.array(z.object({ title: text, text })).min(1).max(6),
    other: z.object({ text, link: text, note: text }),
    button: text,
  }),
});

const about = z.object({
  seo,
  hero: headline,
  why: z.object({
    title: text,
    items: z.array(text).min(1).max(6),
  }),
  how: z.object({
    title: text,
    items: z.array(z.object({ title: text, text })).min(1).max(6),
    photo: text,
    photoAlt: text,
  }),
  team: z.object({
    title: text,
    lead: optionalText,
  }),
  closing: z.object({
    title: text,
    text,
    button: text,
    graphicLabel: text,
  }),
});

const eventsPage = z.object({
  seo,
  hero: headline,
  pastTitle: text,
  empty: text,
});

const support = z.object({
  seo,
  hero: headline,
  start: z.object({
    title: text,
    items: z
      .array(z.object({ title: text, text, link: text, target: z.enum(['email', 'events', 'focuswatch', 'join']) }))
      .min(1)
      .max(6),
    note: text,
  }),
  other: z.object({
    title: text,
    text,
    items: z
      .array(z.object({ title: text, text, links: z.array(z.object({ label: text, url: z.url() })).min(1).max(4) }))
      .min(1)
      .max(8),
  }),
  urgent: z.object({
    title: text,
    text,
    contacts: z
      .array(z.object({ audience: text, name: text, phone: text, note: optionalText, url: z.url() }))
      .min(1)
      .max(6),
    emergency: text,
    emergencyPhone: text,
  }),
  checked: z.object({ label: text, date: text, text }),
});

const legal = z.object({
  seo: seo.pick({ title: true, description: true }),
  title: text,
  updated: text,
});

const isoDate = z.preprocess(
  (value) => {
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    if (value === null || value === undefined) return '';
    return String(value).trim();
  },
  z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum im Format JJJJ-MM-TT')]),
);

const clock = z.preprocess(
  (value) => (value === null || value === undefined ? '' : String(value).trim().replace('.', ':')),
  z.union([z.literal(''), z.string().regex(/^\d{1,2}:\d{2}$/, 'Uhrzeit im Format HH:MM')]),
);

const textList = z.preprocess((value) => (value === null || value === undefined ? [] : value), z.array(text));

const events = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/events' }),
  schema: z.object({
    draft: z.boolean().optional().default(false),
    titleDe: text,
    titleEn: text,
    summaryDe: text,
    summaryEn: text,
    date: isoDate,
    startTime: clock,
    endTime: clock,
    placeDe: text,
    placeEn: text,
    address: optionalText,
    audienceDe: optionalText,
    audienceEn: optionalText,
    costDe: optionalText,
    costEn: optionalText,
    descriptionDe: text,
    descriptionEn: text,
    programDe: textList,
    programEn: textList,
    registrationUrl: z.union([z.literal(''), z.url()]).optional().default(''),
    image: optionalText,
    imageAltDe: optionalText,
    imageAltEn: optionalText,
  }),
});

const eventsPages = defineCollection({
  loader: glob({ pattern: 'events-*.yml', base: './src/content/pages' }),
  schema: eventsPage,
});

const homePages = defineCollection({
  loader: glob({ pattern: 'home-*.yml', base: './src/content/pages' }),
  schema: home,
});

const aboutPages = defineCollection({
  loader: glob({ pattern: 'about-*.yml', base: './src/content/pages' }),
  schema: about,
});

const supportPages = defineCollection({
  loader: glob({ pattern: 'support-*.yml', base: './src/content/pages' }),
  schema: support,
});

const legalPages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: legal,
});

const site = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/site' }),
  schema: z.object({
    skipLink: text,
    logoLabel: text,
    nav: z.object({ label: text, about: text, events: text, support: text, other: text, join: text, open: text, close: text }),
    events: z.object({
      dateTba: text,
      tbaLabel: text,
      tbaValue: text,
      date: text,
      time: text,
      place: text,
      audience: text,
      cost: text,
      program: text,
      details: text,
      allEvents: text,
      register: text,
      registerInterest: text,
      registerNote: text,
      registerNoteTba: text,
    }),
    languageLink: z.object({ label: text }),
    animation: z.object({ pause: text, play: text }),
    footer: z.object({
      label: text,
      nonProfit: text,
      contact: text,
      focuswatch: text,
      linkedin: text,
      website: text,
      privacy: text,
      license: text,
    }),
    notFound: z.object({ seoTitle: text, title: text, text, link: text }),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/team' }),
  schema: z.object({
    name: text,
    roleDe: text,
    roleEn: text,
    linkedin: z.union([z.literal(''), z.url()]).optional().default(''),
    website: z.union([z.literal(''), z.url()]).optional().default(''),
    photo: optionalText,
    photoAltDe: optionalText,
    photoAltEn: optionalText,
    email: z.union([z.literal(''), z.email()]).optional().default(''),
    order: z.number().int().optional().default(99),
  }),
});

export const collections = { homePages, aboutPages, supportPages, eventsPages, legalPages, events, site, team };
