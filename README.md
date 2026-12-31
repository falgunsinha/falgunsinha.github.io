# Browse my personal portfolio : [falgunsinha.github.io](https://falgunsinha.github.io)

Built as a product in its own. Recruiters can ask an AI assistant about my background, check how my experience fits their role, and read the site in their own language.
---

## Salient features

### GenAI-powered Job Fit Analyser
With a RAG assistant grounded in my CV and portfolio content.

Paste a job description and get:

- a fit score
- a short summary
- a requirement by requirement breakdown, where each match cites evidence from my CV and portfolio content
- also your own pitch

Job descriptions are never stored.

The same panel has **Ask about me** feature too.

- **Model and retrieval.** It runs on Google Gemini through Supabase Edge Functions, with retrieval from Postgres and pgvector plus keyword matching for exact terms.
- **Sources.** Every answer carries source chips and shows citations. Hovering one shows the quoted passage beside a snapshot of the CV page or site section it came from.
- **Cache.** Repeat questions are answered from a cache, so they cost no model calls.
- **Fallback.** If the AI backend is unavailable, the answer comes from an in-browser search. Questions are matched by meaning with a small embedding model (about 110 MB, downloaded once and cached), and by keywords if the model cannot load.

### Translation into 99 languages

The language picker translates the whole page along with chatbot. Chatbot answers also come back in the chosen language.

- **Engine.** DeepL Free translates in batches through a Supabase function, with Gemini for the languages DeepL lacks. Results are cached in Postgres and in the browser, so a language loads instantly the second time.
- **Names and job titles.** Names are never translated. Job titles follow the wording used in local job ads.

### Site demo

A guided tour of about one minute spotlights each section. Visitors can play it on its own or step through it.

### Visitor statistics

Tracked by CloudFlare

### Responsive on every device

The layout adapts to desktops, laptops, tablets and mobile phones.

---

## How it works

```
GitHub Pages (Astro static site)
   │
   ├── /chat  /fit  /tr ─► Supabase Edge Functions ─► Gemini, DeepL
   │                        └─► Postgres + pgvector (chunks, answer and translation caches)
```

- **RAG pipeline.**
  - `fitanalyser/build.py` indexes `content.ts`, the CV PDF and every built page (case studies, anything new) except a skip list at the top of the file.
  - Text is chunked, embedded with `gte-small` in Supabase and stored in pgvector. Only changed chunks are embedded, removed ones are deleted and the answer cache resets.
- **Automatic RAG sync.**
  - A macOS launchd job runs `fitanalyser/sync.py` at login and every 10 minutes.
  - When files change, it updates the RAG pipeline and the offline index, type-checks the Edge Functions and deploys them.
  - Install it with `npm run sync:install`
  - run it on demand with `npm run sync`
  - logs are in `fitanalyser/sync.log`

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
├── .github/workflows/deploy.yml   build and deploy
├── src/
│   ├── pages/                     home, CV, case studies, legal pages
│   ├── layouts/                   page shells
│   ├── components/                UI and page sections
│   ├── scripts/                   assistant, translation, tour, animation, tracking
│   ├── data/                      content, CV, case studies, languages
│   └── styles/global.css
├── public/
│   ├── assistant/                 offline search index (generated)
│   └── media/                     images, videos, CV and slides
├── supabase/                      Edge Functions and database migrations
├── worker/                        Cloudflare Worker for visit analytics
├── fitanalyser/                   RAG pipeline and automatic sync (Python)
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

Visit analytics use a Cloudflare Worker with D1 (`cd worker && npm install && npm run deploy`). 
Set `PING_URL` in `worker/wrangler.toml` to your own Supabase `ping` function, so the Worker keeps the free project awake. 
Put the keys in `.env` (see `.env.example`), then build the RAG pipeline:

```bash
python3 -m venv fitanalyser/.venv
fitanalyser/.venv/bin/pip install -r fitanalyser/requirements.txt
npm run rag
```

On Windows, create the environment with `py -m venv fitanalyser\.venv` and install with `fitanalyser\.venv\Scripts\pip install -r fitanalyser\requirements.txt`; `npm run rag` is the same everywhere.

To keep it current without thinking about it, install the sync job once (macOS launchd, or Windows Task Scheduler; the Windows setup is untested):

```bash
npm run sync:install
```

- It re-runs the RAG pipeline whenever your content or functions change.
- To update the CV, put the new PDF in `public/media/docs/cv/` (file name must be like `*cv.pdf`; keep only one latest CV). 
- The next sync re-chunks and re-embeds it. 
- To leave something out of the RAG pipeline, add it to the skip lists (`SKIP_PAGES`, `SKIP_TAGS`, `SKIP_IDS`) in `fitanalyser/build.py`. 
- On Windows, 
  - `npm run sync:install` creates two Task Scheduler tasks (every 10 minutes and at logon).
  - If it reports access denied, run it from an elevated terminal.
  - `npm run sync:uninstall` removes them. 
- On Linux,
  - schedule `npm run sync` with cron instead.

### 4. Deploy

1. Create a repository named `<your-username>.github.io` and push to `main`.
2. In the repository settings, set Pages → Source to GitHub Actions.
3. Add the secret `WEB3FORMS_KEY` and the variables `API_URL` (your Supabase functions URL), `STATS_URL` (your Worker URL) and `CF_BEACON` (Cloudflare Web Analytics token, optional).

## License

The **code** is released under the [MIT License](LICENSE). You are free to use, modify and share it.

The **personal content** is not covered by that licence: my CV, photo, text, logos and project media remain © Falgun Kumar Sinha. Please replace it with your own.
