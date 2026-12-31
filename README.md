# Browse my personal portfolio : [falgunsinha.github.io](https://falgunsinha.github.io)

Built as a product in its own right. Recruiters can ask an AI assistant about my background, check how my experience fits their role, and read the site in their own language. Everything runs on GitHub Pages and the Cloudflare free tier.

[![Watch the demo](public/media/img/screenshots/demo.webp)](https://falgunsinha.github.io/media/videos/demo.mp4)

---

## Salient features

### AI-powered Job Fit Analyser
With a RAG assistant grounded in my CV and portfolio content.

Paste a job description and get:

- a fit score
- a short summary
- a requirement by requirement breakdown, where each match cites evidence from my CV and portfolio content
- also your own pitch

Job descriptions are never stored.

![Job Fit Analyser](public/media/img/screenshots/fit.webp)

The same panel has **Ask about Falgun** feature too.

- **Model and retrieval.** It runs on Gemini through Supabase Edge Functions, with retrieval from Postgres and pgvector (gte-small embeddings) plus keyword matching for exact terms.
- **Sources.** Every answer carries source chips and shows citations. Hovering one shows the quoted passage beside a snapshot of the CV page or site section it came from.
- **Cache.** Repeat questions are answered from a cache, so they cost no model calls.
- **Fallback.** If the AI backend is unavailable, an in-browser search answers instead.

| Answer | Sources on hover |
|---|---|
| ![Assistant](public/media/img/screenshots/assistant.webp) | ![Citations](public/media/img/screenshots/cite.webp) |

### Translation into 99 languages

The language picker translates the whole page along with chatbot. Chatbot answers also come back in the chosen language.

- **Engine.** DeepL Free translates in batches through a Supabase function, with Gemini for the languages DeepL lacks. Results are cached in Postgres and in the browser, so a language loads instantly the second time.
- **Names and job titles.** Names are never translated. Job titles follow the wording used in local job ads.

![German with language picker](public/media/img/screenshots/language.webp)

### Site demo

A guided tour of about one minute spotlights each section. Visitors can play it on its own or step through it.

![Tour](public/media/img/screenshots/tour.webp)

### Visitor statistics with a 7-day forecast

A live Visitors section shows daily visits, sessions, countries and locations, with a forecast of the next 7 days.

- **Forecast.** A negative binomial model, fitted in the browser, predicts daily visits. It accounts for Fridays, weekends and German holidays, and shows an 80% prediction interval around the forecast.
- **Chart.** Hover for the exact values, drag the range slider below it to zoom in, or open the data as a table.
- **Privacy.** Counts are first-party and anonymous. The section loads its data only after consent.

![Visitors](public/media/img/screenshots/stats.webp)

### Responsive on every device

The layout adapts to desktops, laptops, tablets and mobile phones.

| Desktop/Laptop | Tablet | Mobile |
|---|---|---|
| <img src="public/media/img/screenshots/hero.webp" alt="Desktop/Laptop"> | <img src="public/media/img/screenshots/tablet.webp" alt="Tablet"> | <img src="public/media/img/screenshots/mobile.webp" alt="Mobile"> |

---

## How it works

```
GitHub Pages (Astro static site)
   │
   ├── /chat  /fit  /tr ─► Supabase Edge Functions ─► Gemini, DeepL
   │                        └─► Postgres + pgvector (chunks, answer and translation caches)
   └── /t  /stats ───────► Cloudflare Worker ─► D1 (visits)
                            └── cron every 15 min ─► Resend (visit summaries)
```

- **Privacy first.** Visit statistics and hCaptcha load only after consent. Analytics are first-party, with no third-party trackers.
- **Incremental knowledge base.** `fitanalyser/build.py` embeds only the CV and site sections that changed, deletes removed ones, and resets the answer cache.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | Astro, TypeScript, Tailwind CSS v4 |
| AI backend | Supabase Edge Functions, Postgres and pgvector, Gemini, DeepL |
| Analytics | Cloudflare Worker and D1, Cloudflare Web Analytics |
| Knowledge pipeline | Python |
| Services | Web3Forms, hCaptcha, Resend |

## Directory structure

```
.
├── .github/workflows/deploy.yml   build and publish to GitHub Pages
├── src/
│   ├── pages/index.astro          the single-page site
│   ├── layouts/Base.astro         <head>, meta tags, fonts
│   ├── components/                Assistant, Tour, Lang, Consent, PipelineFlow, Stats, SectionHead, Icon
│   ├── scripts/                   assistant, lang (translator), tour, motion, consent, track
│   ├── data/
│   │   ├── content.ts             all copy: profile, experience, projects, credentials
│   │   └── langs.ts               supported languages
│   └── styles/global.css
├── public/
│   ├── assistant/                 offline search index (generated)
│   └── media/
│       ├── img/                   image contents
│       ├── videos/                video contents
│       └── docs/                  CV and project slides
├── supabase/                      Edge Functions (chat, fit, tr, embed) and migrations
├── worker/                        Cloudflare Worker: visit analytics
│   ├── src/                       index.ts, track.ts
│   ├── schema.sql                 D1 tables
│   └── wrangler.toml
├── fitanalyser/                   knowledgebase build (Python) and prompts
├── .env.example                   keys to fill in
└── LICENSE
```

## How to use it for your own

### 1. Clone and run

```bash
git clone https://github.com/falgunsinha/falgunsinha.github.io.git portfolio
cd portfolio
npm install
cp .env.example .env
npm run dev             # http://localhost:4321
```

The site runs without any keys, until you add them.

- Chat Assistant and Job Fit Analyser use the in-browser fallback.
- Language picker is inactive.
- Contact form opens an email draft.

### 2. Make it yours

- **Copy.** Replace everything in `src/data/content.ts`: profile, experience, projects, credentials and capabilities.
- **Media.** Put your CV in `public/media/docs/`, your photo and images in `public/media/img/`, and your company logos in `public/media/img/logos/`.
- **Site address.** Set `site` in `astro.config.mjs` to your own GitHub Pages address.

### 3. AI backend

This needs a free Supabase project, a Gemini key and a DeepL Free key.

```bash
npx supabase login && npx supabase link --project-ref <ref>
npx supabase db push
npx supabase secrets set GEMINI_API_KEY=... GEMINI_MODEL=... DEEPL_KEY=... SB_SECRET_KEY=... ORIGINS=https://<you>.github.io SALT=...
npx supabase functions deploy --no-verify-jwt
```

Visit analytics use a Cloudflare Worker with D1 (`cd worker && npm install && npm run deploy`). Put the keys in `.env` (see `.env.example`), then build the knowledge base, and run it again whenever your CV or `content.ts` changes:

```bash
python3 -m venv fitanalyser/.venv && fitanalyser/.venv/bin/pip install -r fitanalyser/requirements.txt
fitanalyser/.venv/bin/python fitanalyser/build.py
```

### 4. Deploy

1. Create a repository named `<your-username>.github.io` and push to `main`.
2. In the repository settings, set Pages → Source to GitHub Actions.
3. Add the secret `WEB3FORMS_KEY` and the variables `API_URL` (your Supabase functions URL), `STATS_URL` (your Worker URL) and `CF_BEACON` (Cloudflare Web Analytics token, optional).

## License

The **code** is released under the [MIT License](LICENSE). You are free to use, modify and share it.

The **personal content** is not covered by that licence: my CV, photo, text, logos and project media remain © Falgun Kumar Sinha. Please replace it with your own.
