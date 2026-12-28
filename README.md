# AttentionLab website

The public website of Verein AttentionLab. A small site, German and English, built with [Astro](https://astro.build) as a fully static site. Content is edited with [Pages CMS](https://pagescms.org) and stored as YAML and JSON in this repository. Hosting: GitHub Pages, at https://attentionlab-ch.github.io/webpage/ until a custom domain is set.

| Page | German | English |
| --- | --- | --- |
| Home | `/` | `/en/` |
| About | `/ueber-uns/` | `/en/about/` |
| Test tools | `/hilfen-testen/` | `/en/try-tools/` |
| Privacy | `/datenschutz/` | `/en/privacy/` |

## Run it locally

Requires Node 22.23 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:4321. `npm run build` writes the static site to `dist/`, and `npm run preview` serves that build.

## Edit content

All visible text lives in `src/content/`:

| File | What it holds |
| --- | --- |
| `pages/home-de.yml`, `pages/home-en.yml` | Home page, every section |
| `pages/about-de.yml`, `pages/about-en.yml` | About page, every section |
| `pages/support-de.yml`, `pages/support-en.yml` | Test tools page: ways to test with us, then other services, phone numbers and the date they were last checked |
| `pages/events-de.yml`, `pages/events-en.yml` | Events overview page: title, intro, empty and past-events texts |
| `legal/privacy-de.md`, `legal/privacy-en.md` | Privacy policy (`/datenschutz/`, `/en/privacy/`), linked in the footer |
| `events/*.yml` | One file per event, German and English in the same file. The file name is the web address (`/veranstaltungen/<file>/`, `/en/events/<file>/`) |
| `team/*.yml` | One file per person: name, role DE and EN, optional LinkedIn link, photo, optional email, order |
| `site/de.yml`, `site/en.yml` | Navigation, footer, 404 page |
| `settings.json` | Contact email, domain, FocusWatch and LinkedIn links, Verein details |

### With Pages CMS (no technical knowledge needed)

Pages CMS is a free web app that edits this repository. Every save is a commit to `main`, and GitHub Pages publishes it within a minute or two.

One-time setup, done by someone with access to the GitHub repository:

1. Push this repository to GitHub.
2. Go to https://app.pagescms.org, sign in with GitHub and install the Pages CMS GitHub App for this repository.
3. Open the project. The menu on the left comes from `.pages.yml`.
4. Invite editors under **Collaborators** with their email address. They do not need a GitHub account. They get a link by email and sign in with that address.

Editing:

- **Seiten**: home and about page, one entry per language. Change the text and click **Save**.
- **Veranstaltungen**: add an event with **Veranstaltung hinzufügen**. A new event starts as a draft; switch off **Entwurf** to publish it. Leave the date empty and the site shows "Datum folgt" / "Date to be announced". Without an image the site shows the "a" on a green tile. The next upcoming event appears on the home page automatically. Events whose date has passed move to "Vergangene Veranstaltungen"; the site rebuilds every night for this.
- **Team**: add a person with **Person hinzufügen**. Upload a square photo (at least 800 × 800 px). Without a photo the site shows the AttentionLab "a" on a colour tile.
- **Navigation und Fusszeile**: menu and footer words.
- **Einstellungen**: contact email, domain, links.

Rules the editor shows as help text: one highlighted word per headline (it must appear in the headline exactly as written), short sentences, Swiss spelling, du on the website. Images need a description for screen readers.

If a save breaks the build (for example a missing required text), GitHub Pages keeps the last working version online and the error shows in the repository's **Actions** tab.

### By hand

Edit the YAML files in any text editor, run `npm run build` to check, and commit. The build fails with a clear message if a required field is missing or an image path is wrong.

Images go in `src/assets/` (`images/`, `team/`, `events/`, `focuswatch/`) and are referenced with the full path, for example `/src/assets/team/elia-salerno.jpg`. Astro converts them to AVIF and WebP in several sizes.

## Deploy on GitHub Pages

`.github/workflows/deploy.yml` builds the site and publishes it on every push to `main` (and by hand from the **Actions** tab). In the repository settings under **Pages**, the source is **GitHub Actions**. The Node version comes from `.nvmrc` (24). Astro 7 needs at least 22.23.

Without a custom domain the site lives at `https://attentionlab-ch.github.io/webpage/`, so every path gets the `/webpage` prefix. Links in the code use `withBase()` from `src/lib/paths.ts` for this; images and CSS get it from Astro.

### Custom domain

1. Point the domain to GitHub Pages at your DNS provider (`A` or `ALIAS` records for the apex domain, or a `CNAME` to `attentionlab-ch.github.io` for a subdomain), see GitHub's guide on custom domains.
2. In the repository settings under **Pages**, enter the domain and turn on **Enforce HTTPS**.
3. Set the same domain in `src/content/settings.json` (field `domain`, also in Pages CMS under Einstellungen). The build then drops the `/webpage` prefix and uses the domain for canonical URLs, the sitemap and social previews.

To test another address, the build also reads `SITE_URL` and `BASE_PATH` from the environment.

### What GitHub Pages cannot do

GitHub Pages does not support custom HTTP headers or server redirects. The security policy is set with a `<meta>` tag in `src/layouts/Base.astro`. Old or wrong URLs (`/about`, `/de`, `/de/ueber-uns`, `/en/ueber-uns`) are small redirect pages set under `redirects` in `astro.config.mjs`. The 404 page is built from `src/pages/404.astro`.

## Brand assets

Everything comes from the AttentionLab brand folder (`Nextcloud/Projects/Attentionlab/design`, brand guidelines v0.4):

| In this repo | Source |
| --- | --- |
| `src/styles/tokens.css` | `design/tokens.css`, unchanged |
| `src/assets/fonts/lexend-latin.woff2` | `design/fonts/Lexend-VariableFont_wght.ttf`, subset to Latin and converted to WOFF2 with fonttools |
| `src/assets/brand/lockup-*.svg`, `mark-*.svg` | `design/logo/` |
| `src/assets/brand/icon-large-lime.svg`, `parts-grid.svg`, `shape-*.svg`, `part-*.svg` | `design/graphics/` and `design/graphics/parts/` |
| `public/js/parts-grid.js` | `design/graphics/animation/parts-grid.js`, unchanged |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-*.png` | `design/logo/favicon.svg` and `design/png/logo/` |
| `src/assets/focuswatch/`, `src/assets/images/wrist-task.webp` | FocusWatch website (`focuswatch/admin/public/images/`) |

The social preview images `public/og/og-de.png` and `og-en.png` (1200 × 630) are made from the brand assets and the hero headline. To regenerate them after changing the headline, run `node scripts/og/render.mjs` (needs Google Chrome).

## Technical notes

- Static output, no server code. The only JavaScript is `parts-grid.js` for the animated grid (home hero and about page) and `hero-grid.js`, which keeps the home hero moving after its entrance with the calm `drift` loop. The loop has a pause button (WCAG 2.2.2) and stops while the grid is off screen. With reduced motion the grid stays still.
- Events: "upcoming" is decided when the site is built (Swiss time). `.github/workflows/deploy.yml` therefore also runs every night.
- Plain CSS with the brand tokens. No framework, no UI kit, no external requests (no Google Fonts, no analytics, no cookies).
- Page transitions use the browser's built-in cross-document view transitions. Other motion is CSS only and turns off with reduced motion.
- Sitemap: `/sitemap-index.xml`, with German and English versions linked to each other.

## License

Content and code: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lexend: SIL Open Font License. See `LICENSE` for details.
