import { getCollection, getEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import type { Locale } from './i18n';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

export function resolveImage(path: string): ImageMetadata {
  const key = path.startsWith('/') ? path : `/${path}`;
  const found = images[key];
  if (!found) {
    throw new Error(`Image "${path}" was not found. Upload it through the CMS media library or place it in src/assets.`);
  }
  return found.default;
}

async function required<T>(entry: Promise<T | undefined>, name: string): Promise<T> {
  const value = await entry;
  if (!value) throw new Error(`Content file "${name}" is missing.`);
  return value;
}

export async function getSite(locale: Locale) {
  return (await required(getEntry('site', locale), `site/${locale}.yml`)).data;
}

export async function getHome(locale: Locale) {
  return (await required(getEntry('homePages', `home-${locale}`), `pages/home-${locale}.yml`)).data;
}

export async function getAbout(locale: Locale) {
  return (await required(getEntry('aboutPages', `about-${locale}`), `pages/about-${locale}.yml`)).data;
}

export async function getSupport(locale: Locale) {
  return (await required(getEntry('supportPages', `support-${locale}`), `pages/support-${locale}.yml`)).data;
}

export async function getPrivacy(locale: Locale) {
  return required(getEntry('legalPages', `privacy-${locale}`), `legal/privacy-${locale}.md`);
}

export async function getTeam(locale: Locale) {
  const entries = await getCollection('team');
  return entries
    .map(({ data }) => ({
      name: data.name,
      role: locale === 'de' ? data.roleDe : data.roleEn,
      linkedin: data.linkedin,
      website: data.website,
      email: data.email,
      order: data.order,
      photo: data.photo ? resolveImage(data.photo) : undefined,
      photoAlt: locale === 'de' ? data.photoAltDe : data.photoAltEn,
    }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'de'));
}

export function paragraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
