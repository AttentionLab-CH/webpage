# AttentionLab website

The public website of Verein AttentionLab. Two pages, German and English, built with [Astro](https://astro.build) as a fully static site. Content is edited with [Pages CMS](https://pagescms.org) and stored as YAML and JSON in this repository. Hosting: Cloudflare Pages.

| Page | German | English |
| --- | --- | --- |
| Home | `/` | `/en/` |
| About | `/ueber-uns/` | `/en/about/` |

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
| `team/*.yml` | One file per person: name, role DE and EN, photo, optional email, order |
| `site/de.yml`, `site/en.yml` | Navigation, footer, 404 page |
| `settings.json` | Contact email, domain, FocusWatch and LinkedIn links, Verein details |

### With Pages CMS (no technical knowledge needed)

Pages CMS is a free web app that edits this repository. Every save is a commit to `main`, and Cloudflare Pages publishes it within a minute or two.

One-time setup, done by someone with access to the GitHub repository:

1. Push this repository to GitHub.
2. Go to https://app.pagescms.org, sign in with GitHub and install the Pages CMS GitHub App for this repository.
3. Open the project. The menu on the left comes from `.pages.yml`.
4. Invite editors under **Collaborators** with their email address. They do not need a GitHub account. They get a link by email and sign in with that address.

Editing:

- **Seiten**: home and about page, one entry per language. Change the text and click **Save**.
- **Team**: add a person with **Person hinzufügen**. Upload a square photo (at least 600 × 600 px). Without a photo the site shows the AttentionLab "a" on a colour tile.
- **Navigation und Fusszeile**: menu and footer words.
- **Einstellungen**: contact email, domain, links.

Rules the editor shows as help text: one highlighted word per headline (it must appear in the headline exactly as written), short sentences, Swiss spelling, du on the website. Images need a description for screen readers.

If a save breaks the build (for example a missing required text), Cloudflare keeps the last working version online and shows the error in the deployment log.

### By hand

Edit the YAML files in any text editor, run `npm run build` to check, and commit. The build fails with a clear message if a required field is missing or an image path is wrong.

Images go in `src/assets/` (`images/`, `team/`, `focuswatch/`) and are referenced with the full path, for example `/src/assets/team/elia-salerno.jpg`. Astro converts them to AVIF and WebP in several sizes.

## Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, create a Pages project and connect the GitHub repository.
2. Build settings: framework preset **Astro**, build command `npm run build`, output directory `dist`. The Node version comes from `.nvmrc` (24). Astro 7 needs at least 22.23.
3. Production branch: `main`. Every other branch and pull request gets its own preview URL.
4. Add the custom domain under **Custom domains**. Then set the same domain in `src/content/settings.json` (field `domain`), so canonical URLs, the sitemap and social previews use it.

`public/_headers` sets security headers and caching. `public/_redirects` sends common wrong URLs (for example `/about` or `/en/ueber-uns`) to the right page. The 404 page is built from `src/pages/404.astro`.

Nothing is deployed from this repository automatically until the Cloudflare project is connected.

## Brand assets

Everything comes from the AttentionLab brand folder (`Nextcloud/Projects/Attentionlab/design`, brand guidelines v0.4):

| In this repo | Source |
| --- | --- |
| `src/styles/tokens.css` | `design/tokens.css`, unchanged |
| `public/fonts/lexend-latin.woff2` | `design/fonts/Lexend-VariableFont_wght.ttf`, subset to Latin and converted to WOFF2 with fonttools |
| `src/assets/brand/lockup-*.svg`, `mark-*.svg` | `design/logo/` |
| `src/assets/brand/icon-large-lime.svg`, `parts-grid.svg`, `shape-*.svg`, `part-*.svg` | `design/graphics/` and `design/graphics/parts/` |
| `public/js/parts-grid.js` | `design/graphics/animation/parts-grid.js`, unchanged |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-*.png` | `design/logo/favicon.svg` and `design/png/logo/` |
| `src/assets/focuswatch/`, `src/assets/images/wrist-task.webp` | FocusWatch website (`focuswatch/admin/public/images/`) |

The social preview images `public/og/og-de.png` and `og-en.png` (1200 × 630) are made from the brand assets and the hero headline. To regenerate them after changing the headline, run `node scripts/og/render.mjs` (needs Google Chrome).

## Technical notes

- Static output, no server code. The only JavaScript is `parts-grid.js` for the animated grid (home hero and about page). It shows the finished grid when reduced motion is turned on.
- Plain CSS with the brand tokens. No framework, no UI kit, no external requests (no Google Fonts, no analytics, no cookies).
- Page transitions use the browser's built-in cross-document view transitions. Other motion is CSS only and turns off with reduced motion.
- Sitemap: `/sitemap-index.xml`, with German and English versions linked to each other.

## License

Content and code: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lexend: SIL Open Font License. See `LICENSE` for details.
