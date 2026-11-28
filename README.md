# Afri Prime Poll — website

*Listening to Africa. Understanding the Pulse. Shaping Better Decisions.*

A multi-page website built with [Astro](https://astro.build), hosted on Vercel. Content (articles, reports, datasets, methodology notes, team) is stored as simple text files and can be edited through a web dashboard at **/admin**.

- **For editors:** see [CONTENT-GUIDE.md](CONTENT-GUIDE.md).
- **For developers:** read on.

## Site map

| URL | Page | Built from |
|---|---|---|
| `/` | Home | Latest insights, reports, research areas |
| `/about/`, `/about/team/`, `/about/ethics/` | About | `src/pages/about/`, `src/content/team/` |
| `/research/`, `/research/[area]/` | Research areas | `src/content/research-areas/` |
| `/insights/`, `/insights/[slug]/` | Short articles | `src/content/insights/` |
| `/reports/`, `/reports/[slug]/` | Long-form PDF reports | `src/content/reports/` + PDFs in `public/reports/` |
| `/data/`, `/data/[slug]/` | Datasets | `src/content/datasets/` |
| `/methodology/`, `/methodology/[slug]/` | Methodology notes | `src/content/methodology/` |
| `/contact/` + `/commission/`, `/data-request/`, `/partner/` | Forms | `src/components/ContactForm.astro` → `/api/contact` |
| `/careers/`, `/privacy/`, `/legal/`, `/404` | Other | `src/pages/` |
| `/insights/rss.xml`, `/sitemap-index.xml` | Feeds | generated |
| `/admin/` | Editing dashboard | Decap CMS (`public/admin/`, `src/pages/admin/config.yml.ts`) |

Pages link to each other automatically through tags: each article, report and dataset has a **research area**, **countries** and **topics**, and can name its **source dataset**. Research-area pages, "related insights" and "published from this data" are filled in from those tags. Nothing is linked by hand.

## Project structure

```
src/
  content.config.ts      ← the content model (fields for each type)
  content/               ← all content, one Markdown file per item
  data/site.json         ← contact details and headline numbers
  components/            ← Header, Footer, Cards, Filters, ContactForm…
  layouts/BaseLayout.astro
  pages/                 ← one file per page / page template
  pages/api/             ← form handler and dashboard login
  styles/global.css      ← colours, type and shared styles
afri-prime-poll-stock/   ← Pexels stock photos (copied into public/images/stock at build time)
scripts/prepare-assets.mjs ← runs before dev/build: copies stock photos, creates sample PDFs
public/
  images/uploads/        ← images uploaded from the dashboard
  reports/               ← report PDFs
  admin/index.html       ← the editing dashboard
```

## Run it locally

Needs Node.js 22.

```
npm install
npm run dev        # http://localhost:4321
npm run build      # production build
```

## Deploy (Vercel)

Import the GitHub repo in Vercel. The framework is detected as **Astro**; no settings need changing. Every push to `main` redeploys the site, including edits published from the dashboard.

Once the real domain is connected, update `site` in `astro.config.mjs` and the sitemap line in `public/robots.txt`.

## Environment variables

Set these in **Vercel → Project → Settings → Environment Variables** (see `.env.example`).

### Forms

All forms post to `/api/contact`, which emails the team through [Resend](https://resend.com) (free tier: 3,000 emails/month).

1. Create a Resend account, verify the sending domain, create an API key.
2. Set `RESEND_API_KEY`, `CONTACT_TO` (where enquiries go; comma-separate several addresses) and `CONTACT_FROM` (e.g. `Afri Prime Poll website <website@yourdomain.com>`).

Until these are set, the forms still work for visitors, but submissions only appear in Vercel's function logs.

### Editing dashboard

The dashboard signs editors in with their GitHub account.

1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: `https://<your-site>`
   - Authorization callback URL: `https://<your-site>/api/callback`
2. Copy the Client ID and generate a Client secret.
3. In Vercel, set `OAUTH_GITHUB_CLIENT_ID` and `OAUTH_GITHUB_CLIENT_SECRET`, then redeploy.
4. Add each editor as a collaborator on the GitHub repo (**Settings → Collaborators**) with write access.

Editors then go to `https://<your-site>/admin` and click **Login with GitHub**.

## Adding a field or a new content type

1. Add the field to the schema in `src/content.config.ts`.
2. Add the same field to the dashboard config in `src/pages/admin/config.yml.ts`.
3. Use it in the page template under `src/pages/`.

## Sample content

Entries with `sample: true` show a red **Sample** badge. Delete them, or untick "Sample content" in the dashboard, once real content is in. Contact details in `src/data/site.json`, the testimonials on the home page (`src/pages/index.astro`), the team, and the About, Ethics, Privacy and Legal text are also placeholders.

## Credits

To replace a stock photo, upload a new file with the same name into `afri-prime-poll-stock/` (or point the content at an image uploaded through the dashboard).

Stock photos from Pexels (free licence): Speak Media Uganda, mk_photoz, Nicholas Githiri, Matazu multimedia, Ninthgrid, Ila Bappa Ibrahim, Kaybee Photography, Ana Kenk.

© Afri Prime Poll Limited
