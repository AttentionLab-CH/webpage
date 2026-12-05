import { z } from 'astro/zod';
import raw from '../content/settings.json';

const schema = z.object({
  domain: z.string().trim().default(''),
  contactEmail: z.email(),
  focuswatchUrl: z.url(),
  linkedinUrl: z.union([z.literal(''), z.url()]).default(''),
  association: z.object({
    name: z.string().trim().min(1),
    place: z.string().trim().min(1),
    uid: z.string().trim().min(1),
  }),
});

export const settings = schema.parse(raw);
