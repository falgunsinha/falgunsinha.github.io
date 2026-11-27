# falgunsinha.github.io

Personal portfolio of Falgun Kumar Sinha: AI Product Manager working on GenAI, RAG, agentic workflows and robotics.

**Stack:** Astro · TypeScript · Tailwind CSS v4 · Lenis · GSAP (ScrollTrigger, SplitText) · Three.js + React Three Fiber + Drei · GitHub Actions → GitHub Pages

## Develop

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type-check + static build to dist/
```

## Content

- All text lives in `src/data/content.ts` (experience, robotics media, education, skills).
- GitHub repositories are fetched from the GitHub API at build time, with a static fallback list.
- Robotics clips in `public/media/` are web-compressed versions (max 20 s, 960 px) from [robotics-and-ai](https://github.com/falgunsinha/robotics-and-ai).
- Résumé links appear automatically if you add `public/Falgun_Sinha_CV.pdf`.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.
In the repo settings, set **Pages → Source** to **GitHub Actions**.
