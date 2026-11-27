import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Smooth scroll (Lenis driven by GSAP's ticker) ----
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// In-page anchors glide through Lenis.
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const el = id === '#' || id === '#top' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    document.getElementById('mobile-menu')?.classList.add('hidden');
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.1 });
    else (el as HTMLElement).scrollIntoView();
    history.replaceState(null, '', id);
  });
});

// Arriving from another page with a hash (e.g. /robotics -> /#projects).
if (location.hash && lenis) {
  const target = document.querySelector(location.hash);
  if (target) window.addEventListener('load', () => lenis!.scrollTo(target as HTMLElement, { offset: -64, immediate: true }));
}

// ---- Nav turns solid (white) after the hero ----
const nav = document.getElementById('site-nav');
const hero = document.getElementById('hero');
if (nav && hero) {
  ScrollTrigger.create({
    trigger: hero,
    start: 'bottom top+=64',
    onToggle: (self) => nav.classList.toggle('nav-solid', self.isActive),
    end: 'max',
  });
}

if (!reduced) {
  document.fonts.ready.then(() => {
    // Hero headline: words rise in once.
    document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
      let played = false;
      SplitText.create(el, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          if (played) return;
          played = true;
          return gsap.from(self.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.025, delay: 0.1 });
        },
      });
    });

    // Section headings: line reveal on scroll.
    document.querySelectorAll<HTMLElement>('[data-split-scroll]').forEach((el) => {
      let played = false;
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          if (played) return;
          played = true;
          return gsap.from(self.lines, {
            yPercent: 100,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        },
      });
    });
  });

  gsap.from('[data-hero-fade]', { opacity: 0, y: 16, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.35 });

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, overwrite: true }),
  });
} else {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

// ---- Count-up stats ----
document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  const obj = { v: reduced ? end : 0 };
  const render = () => (el.textContent = String(Math.round(obj.v)));
  render();
  if (!reduced) gsap.to(obj, { v: end, duration: 1.6, ease: 'power2.out', delay: 0.6, onUpdate: render });
});

// ---- Robotics page: tabs ----
const tabs = document.querySelectorAll<HTMLButtonElement>('[data-tab]');
tabs.forEach((tab) =>
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    document.querySelectorAll<HTMLElement>('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== tab.dataset.tab));
    document.querySelectorAll<HTMLVideoElement>('video[data-hover-play]').forEach((v) => v.pause());
    ScrollTrigger.refresh();
  }),
);

// ---- Robotics page: videos play only on hover ----
document.querySelectorAll<HTMLVideoElement>('video[data-hover-play]').forEach((v) => {
  const card = v.closest('button') ?? v;
  card.addEventListener('mouseenter', () => v.play().catch(() => {}));
  card.addEventListener('mouseleave', () => v.pause());
});

// ---- Lightbox ----
const dlg = document.getElementById('lightbox') as HTMLDialogElement | null;
const slot = document.getElementById('lightbox-slot');
const cap = document.getElementById('lightbox-caption');
document.querySelectorAll<HTMLElement>('[data-lightbox]').forEach((card) =>
  card.addEventListener('click', () => {
    if (!dlg || !slot || !cap) return;
    const src = card.dataset.lightbox!;
    card.querySelector('video')?.pause();
    slot.innerHTML = src.endsWith('.mp4')
      ? `<video src="${src}" controls autoplay muted loop playsinline class="max-h-[80vh] w-full bg-black"></video>`
      : `<img src="${src}" alt="" class="max-h-[80vh] w-full object-contain bg-white" />`;
    cap.textContent = card.dataset.title ?? '';
    lenis?.stop();
    dlg.showModal();
  }),
);
dlg?.addEventListener('close', () => {
  if (slot) slot.innerHTML = '';
  lenis?.start();
});
dlg?.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close();
});

// ---- Mobile menu ----
const toggle = document.getElementById('menu-toggle');
toggle?.addEventListener('click', () => {
  const menu = document.getElementById('mobile-menu');
  menu?.classList.toggle('hidden');
  toggle.setAttribute('aria-expanded', String(!menu?.classList.contains('hidden')));
  nav?.classList.add('nav-solid');
});
