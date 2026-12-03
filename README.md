# Falgun Kumar Sinha · Portfolio

**AI Product Manager · GenAI, RAG and agentic workflows · Munich, Germany**

**Live site: [falgunsinha.github.io](https://falgunsinha.github.io)**

My personal portfolio, built as a product in its own right. Recruiters can ask an AI assistant about my background, check how my experience fits their role, and read the site in their own language. Everything runs on GitHub Pages and the Cloudflare free tier.

![Hero](public/media/img/screenshots/hero.webp)

---

## Salient features

### AI-powered Job Fit Analyser

Paste a job description and get:

- a **fit score**;
- a short summary;
- a requirement-by-requirement breakdown, where each match cites evidence from my CV.

Job descriptions are never stored.

![Job Fit Analyser](public/media/img/screenshots/fit.webp)

The same panel has **Ask about Falgun**, a RAG assistant grounded in my CV and this site.

- **Model and retrieval.** It runs on Mistral Small 3.1 on Cloudflare Workers AI, with retrieval from Vectorize.
- **Sources.** Every answer carries source chips. Hovering one shows the quoted passage beside a snapshot of the CV page or site section it came from.
- **Cache.** Repeat questions are answered from a cache, so they cost no model calls.
- **Fallback.** If the AI backend is unavailable, an in-browser search answers instead.

| Answer | Sources on hover |
|---|---|
| ![Assistant](public/media/img/screenshots/assistant.webp) | ![Citations](public/media/img/screenshots/cite.webp) |

### Translation into 99 languages

The language picker translates the whole page: navigation, copy, form placeholders, the chat, the typed hero roles and the hCaptcha widget. Assistant answers also come back in the chosen language.

- **Engine.** Mistral translates in batches through the Worker. Results are cached in D1 and in the browser, so a language loads instantly the second time.
- **Names and job titles.** Names are never transliterated. Job titles follow the wording used in local job ads.
- **Right-to-left scripts.** Arabic, Hebrew, Persian and Urdu get a right-to-left layout.

![Japanese with language picker](public/media/img/screenshots/language.webp)

### Site demo

A guided tour of about one minute spotlights each section. Visitors can play it on its own or step through it.

![Tour](public/media/img/screenshots/tour.webp)

The site covers:

- **Experience.** 15 years in tech, AI and data, shown as a timeline with company logos and skill tags.
- **Projects.** Each comes with a hand-sketched pipeline diagram.
- **Credentials and capabilities.**

| Experience | Project flow |
|---|---|
| ![Experience](public/media/img/screenshots/experience.webp) | ![AI Personal Trainer](public/media/img/screenshots/trainer.webp) |

### Responsive on every device

The layout adapts to desktops, laptops, tablets and phones:

- **Navigation.** The navigation folds into a menu on smaller screens.
- **Hero.** It restacks so the photo comes first on small screens.
- **Assistant.** It opens as a full-width sheet on phones.
- **Reduced motion.** Visitors who prefer reduced motion get a calmer version.

| Desktop | Tablet | Mobile |
|---|---|---|
| <img src="public/media/img/screenshots/hero.webp" alt="Desktop"> | <img src="public/media/img/screenshots/tablet.webp" alt="Tablet"> | <img src="public/media/img/screenshots/mobile.webp" alt="Mobile"> |

| Mobile assistant |
|---|
| <img src="public/media/img/screenshots/mobile-chat.webp" width="300" alt="Mobile assistant"> |

---

## How it works

```
GitHub Pages (Astro static site)
   │
   ├── /chat  /fit  ─────► Cloudflare Worker ──► Workers AI (Mistral Small 3.1, embeddings)
   ├── /tr             │                      ├─► Vectorize (CV + site chunks)
   └── /t  /stats      │                      ├─► KV (answer cache, version)
                       │                      └─► D1 (translations, visits)
                       └── cron every 15 min ─► Resend (visit summaries)
```

- **Privacy first.** Visit statistics and hCaptcha load only after consent. Analytics are first-party, with no third-party trackers.
- **Incremental knowledge base.** `fitanalyser/build.py` embeds only the CV and site sections that changed, deletes removed ones, and waits for Vectorize to apply them before switching versions.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | Astro, TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger, SplitText), Lenis, pdf.js |
| AI backend | Cloudflare Workers, Workers AI (Mistral Small 3.1, bge embeddings, m2m100), Vectorize, KV, D1 |
| Knowledge pipeline | Python |
| Services | Web3Forms, hCaptcha, Resend |
| Hosting and CI | GitHub Actions → GitHub Pages |

## Folder structure

```
.
├── .github/workflows/deploy.yml   build and publish to GitHub Pages
├── src/
│   ├── pages/index.astro          the single-page site
│   ├── layouts/Base.astro         <head>, meta tags, fonts
│   ├── components/                Assistant, Tour, Lang, Consent, FlowDiagram, Stats, SectionHead, Icon
│   ├── scripts/                   assistant, lang (translator), tour, motion, consent, track
│   ├── data/
│   │   ├── content.ts             all copy: profile, experience, projects, credentials
│   │   └── langs.ts               supported languages
│   └── styles/global.css
├── public/
│   ├── assistant/                 offline search index (generated)
│   └── media/
│       ├── img/                   photo, hero and project images
│       │   ├── icons/             favicon
│       │   ├── logos/             company logos
│       │   ├── robotics/          robotics images and video posters
│       │   └── screenshots/       README screenshots
│       ├── videos/                robotics videos
│       └── docs/                  CV and project slides (PDF)
├── worker/                        Cloudflare Worker: chat, fit, translation, analytics
│   ├── src/                       index.ts, tr.ts, track.ts
│   ├── schema.sql                 D1 tables
│   └── wrangler.toml
├── fitanalyser/                   knowledge-base build (Python) and prompts
├── .env.example                   keys to fill in
└── LICENSE
```

## Use it for your own portfolio

### 1. Clone and run

```bash
git clone https://github.com/falgunsinha/falgunsinha.github.io.git my-portfolio
cd my-portfolio
npm install
cp .env.example .env
npm run dev             # http://localhost:4321
```

The site runs without any keys. Until you add them:

- the assistant and Job Fit Analyser use the in-browser fallback;
- the language picker is inactive;
- the contact form opens an email draft.

### 2. Make it yours

- **Copy.** Replace everything in `src/data/content.ts`: profile, experience, projects, credentials and capabilities.
- **Media.** Put your CV in `public/media/docs/`, your photo and images in `public/media/img/`, and your company logos in `public/media/img/logos/`.
- **Site address.** Set `site` in `astro.config.mjs` to your own GitHub Pages address.

### 3. AI backend (optional)

This needs a free Cloudflare account.

```bash
cd worker && npm install
npx wrangler login
npx wrangler vectorize create portfolio --dimensions=768 --metric=cosine
npx wrangler kv namespace create assistant          # paste the id into wrangler.toml
npx wrangler d1 create portfolio-visits             # paste the id into wrangler.toml
npx wrangler d1 execute portfolio-visits --remote --file=schema.sql
npm run deploy
```

Put the Worker URL and your Cloudflare keys in `.env` (see `.env.example`). Then build the knowledge base, and run it again whenever your CV or `content.ts` changes:

```bash
python3 -m venv fitanalyser/.venv && fitanalyser/.venv/bin/pip install -r fitanalyser/requirements.txt
fitanalyser/.venv/bin/python fitanalyser/build.py
```

### 4. Deploy

1. Create a repository named `<your-username>.github.io` and push to `main`.
2. In the repository settings, set **Pages → Source** to **GitHub Actions**.
3. Add the secret `WEB3FORMS_KEY` and the variable `AI_URL` (your Worker URL).

## License

The **code** is released under the [MIT License](LICENSE). You are free to use, modify and share it.

The **personal content** is not covered by that licence: my CV, photo, text, logos and project media remain © Falgun Kumar Sinha. Please replace it with your own.
