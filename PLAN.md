# AttentionLab website: plan

Static Astro site, two pages, German (default) and English. Content lives as YAML and JSON in the repo and is edited with Pages CMS. Hosted on GitHub Pages.

## Decisions taken during the build

- **CMS: Pages CMS instead of Keystatic.** Elia asked for the git-based CMS that is easiest for non-technical editors and most stable. Pages CMS edits the repo through a hosted web app. Editors are invited by email and need no GitHub account. The site itself carries only a `.pages.yml` config, so it stays fully static with no server routes, no admin bundle and no auth service to run. If Pages CMS ever goes away, the content is still plain YAML and JSON. Keystatic would need GitHub accounts or a paid Keystatic Cloud plan for every editor, plus a server adapter for the admin routes.
- **Hosting: GitHub Pages** (Elia's call, after first choosing Cloudflare Pages). Deployed by a GitHub Actions workflow. No custom headers or server redirects there: the security policy is a meta tag and old URLs get static redirect pages.
- **Animation: `cascade`, not `turn`.** `turn` loops forever, which would need a pause control (WCAG 2.2.2) and is not calm. `cascade` plays once in 1.5 s and shows the finished grid with reduced motion.
- **Visuals from brand guidelines v0.4 only.** The loop and other deck elements are outdated. The site uses the straight-stem "a", the parts grid, the single parts and the shapes.
- **More variation and motion (Elia's feedback).** Bento grid for the four areas, a full-width statement band, tilted watches, a second animated grid (`rows`, starts on view) in the About closing band, a highlight sweep on headlines, a scroll-driven rise for the big "a" and cross-page view transitions. All motion is off with reduced motion.
- **Wording.** German mirrors English line by line: "attention challenges" is "Aufmerksamkeitsschwierigkeiten", "ADHD" is "ADHS". ADHD/ADHS only where the text is specifically about the diagnosis (FocusWatch, Living Lab, the "why" points).
- **License.** Content under CC BY 4.0.

## Routes

| Page | German | English |
| --- | --- | --- |
| Home | `/` | `/en/` |
| About | `/ueber-uns/` | `/en/about/` |

The language switch is a plain link to the same page in the other language. No JavaScript.

## Home

| Section | Content source | Imagery |
| --- | --- | --- |
| Header: logo, links to About and Join, language link | `site/{de,en}.yml` | `lockup-primary.svg` |
| Hero: headline, one line, one lime button to the join section | Headline from `social/` launch post ("A new home for everyday life with attention challenges."), German translation drafted by Claude. Line under it from the launch post. | Animated parts grid (`parts-grid.js`, `cascade`) |
| Four areas: Living Lab, AttentionLab Reviewed, R&D Studio, Network & Academy, one sentence each | Brand deck slide 2, vision v3 slide 6 | Bento cards in lime, forest, sun, paper with cropped brand shapes |
| Statement: one sentence with highlight | Vision v3 slide 1 | Full-width lime-tint band |
| FocusWatch: two watch screenshots in a flat device frame, three sentences, funding credit, link to focus-watch.com | FocusWatch `src/content/home.ts` (hero lead, writing lead) and `site.config.json` (funding line) | `watch/writing.webp`, `watch/task-step.webp` copied into `src/assets/focuswatch/` |
| Join us: families, professionals, schools, funders, one line each, one email button | Vision v1 community section and v3 slide 9, rewritten short | Large "a" (lime on forest), cropped at the edge |
| Footer: logo, Verein line, contact, links, language link | `settings.json`, `site/{de,en}.yml` | `lockup-primary.svg` |

## About

| Section | Content source | Imagery |
| --- | --- | --- |
| Intro: headline and mission | Vision v3 slides 1 and 3 | Large "a" (lime on forest), cropped |
| Why: what is missing (three points) | Vision v3 slide 2 | One brand part per point |
| How we work: tested together, open about evidence, privacy first | Vision v3 slide 3 principles, brand deck writing slide | Photo `wrist-task.webp` (FocusWatch test phase, no face) |
| Team: name, role, photo | `team/*.yml`. Names and roles from vision v1 "Team, roles and gaps" | Photos empty. Fallback: the "a" mark on a colour tile |
| Closing: join line and link back to the join section | `pages/about-*.yml` | Animated parts grid (`rows`, starts on view) |

## Content model (Pages CMS)

- `src/content/settings.json`: contact email, domain, FocusWatch URL, LinkedIn URL, Verein name, place, UID.
- `src/content/site/de.yml`, `en.yml`: navigation, footer and other shared labels.
- `src/content/pages/home-de.yml`, `home-en.yml`, `about-de.yml`, `about-en.yml`: every section text, SEO title and description, image alt texts.
- `src/content/team/*.yml`: name, role DE, role EN, photo, optional email, order.
- Media: `src/assets/team/` (team photos), `src/assets/images/` (other images). Both go through `astro:assets`.

## Brand and quality checks

- Tokens from `design/tokens.css` as CSS variables. Lexend variable font, self-hosted as a Latin subset in WOFF2.
- One forest button per screen at most, other buttons lime. Buttons 48 px tall.
- Cards with a fill colour only. Radii 12, 24, 32, 40. Spacing 8 to 96.
- One lime highlight per headline, only in the two page headlines.
- Check at 390, 768 and 1440 px in both languages, then Lighthouse.

## Placeholders to confirm

- Domain: `attentionlab.care` (registered at GoDaddy, served by GitHub Pages).
- Contact email: `info@attentionlab.ch` (placeholder, does not exist yet as far as I know).
- German hero headline and all German copy not taken from an existing German source.
- Team roles: taken from the foundation plan of 19.11.2026, which calls them a proposal.
- Team photos: none yet.
- LinkedIn URL: empty, the link is hidden until it is filled in.
