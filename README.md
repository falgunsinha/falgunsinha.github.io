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

- All text lives in `src/data/content.ts`, taken from the CV and LinkedIn profile.
- Robotics videos and images (collapsed "Robotics & AI" section under Projects) are the original, uncompressed files from [robotics-and-ai](https://github.com/falgunsinha/robotics-and-ai), in `public/media/robotics/`.
- The CV linked in the navigation is `public/Falgun_cv.pdf`.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.
In the repo settings, set **Pages → Source** to **GitHub Actions**.
