import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const optionalText = z.string().trim().optional().default('');

const seo = z.object({
  title: text,
  description: text,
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

const homePages = defineCollection({
  loader: glob({ pattern: 'home-*.yml', base: './src/content/pages' }),
  schema: home,
});

const aboutPages = defineCollection({
  loader: glob({ pattern: 'about-*.yml', base: './src/content/pages' }),
  schema: about,
});

const site = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/site' }),
  schema: z.object({
    skipLink: text,
    logoLabel: text,
    nav: z.object({ label: text, about: text, join: text }),
    languageLink: z.object({ label: text }),
    footer: z.object({
      label: text,
      nonProfit: text,
      contact: text,
      focuswatch: text,
      linkedin: text,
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
    photo: optionalText,
    email: z.union([z.literal(''), z.email()]).optional().default(''),
    order: z.number().int().optional().default(99),
  }),
});

export const collections = { homePages, aboutPages, site, team };
