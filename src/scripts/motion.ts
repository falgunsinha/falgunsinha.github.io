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

// Anchor links go through Lenis so they glide
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const el = id === '#' || id === '#top' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    document.getElementById('mobile-menu')?.classList.add('hidden');
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -72, duration: 1.2 });
    else (el as HTMLElement).scrollIntoView();
    history.replaceState(null, '', id);
  });
});

// ---- Nav: solid background after hero ----
const nav = document.getElementById('site-nav');
ScrollTrigger.create({
  start: () => window.innerHeight * 0.75,
  onToggle: (self) => nav?.classList.toggle('nav-solid', self.isActive),
});

if (!reduced) {
  // ---- Hero headline: split into lines/words and rise in ----
  document.fonts.ready.then(() => {
    document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
      let played = false;
      SplitText.create(el, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          self.masks.forEach((m) => { (m as HTMLElement).style.paddingBottom = '0.14em'; (m as HTMLElement).style.marginBottom = '-0.14em'; });
          if (played) return;
          played = true;
          return gsap.from(self.words, {
            yPercent: 110,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.05,
            delay: el.dataset.delay ? Number(el.dataset.delay) : 0.15,
          });
        },
      });
    });

    // Section headings: per-line reveal on scroll
    document.querySelectorAll<HTMLElement>('[data-split-scroll]').forEach((el) => {
      let played = false;
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          self.masks.forEach((m) => { (m as HTMLElement).style.paddingBottom = '0.14em'; (m as HTMLElement).style.marginBottom = '-0.14em'; });
          if (played) return;
          played = true;
          return gsap.from(self.lines, {
            yPercent: 100,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        },
      });
    });
  });

  gsap.from('[data-hero-fade]', { opacity: 0, y: 18, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.6 });

  // ---- Generic reveals, batched for performance ----
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });

  // ---- Parallax media ----
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } });
  });

  // ---- Logo marquee ----
  const track = document.querySelector<HTMLElement>('[data-marquee]');
  if (track) gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });

  // ---- Timeline progress line ----
  const line = document.querySelector('[data-timeline-line]');
  if (line) {
    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#experience-list', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  }
} else {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

// ---- Count-up stats ----
document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  const decimals = Number(el.dataset.decimals ?? 0);
  const obj = { v: reduced ? end : 0 };
  const render = () => (el.textContent = obj.v.toFixed(decimals));
  render();
  if (reduced) return;
  gsap.to(obj, { v: end, duration: 2, ease: 'power2.out', delay: 0.9, onUpdate: render });
});

// ---- Videos (project card, robotics gallery): play automatically while in view ----
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; // load on first view
        if (v.preload === 'none') v.preload = 'auto';
        if (!reduced) v.play().catch(() => {});
      } else v.pause();
    });
  },
  { threshold: 0.25 },
);
document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => io.observe(v));

// ---- Robotics filter ----
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter!;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll<HTMLElement>('[data-group]').forEach((card) => {
      const show = f === 'All' || card.dataset.group === f;
      card.classList.toggle('hidden', !show);
    });
    ScrollTrigger.refresh();
    if (!reduced) gsap.fromTo('[data-group]:not(.hidden)', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03 });
  }),
);

// ---- Lightbox ----
const dlg = document.getElementById('lightbox') as HTMLDialogElement | null;
const slot = document.getElementById('lightbox-slot');
const cap = document.getElementById('lightbox-caption');
document.querySelectorAll<HTMLElement>('[data-lightbox]').forEach((card) =>
  card.addEventListener('click', () => {
    if (!dlg || !slot || !cap) return;
    const src = card.dataset.lightbox!;
    slot.innerHTML = src.endsWith('.mp4')
      ? `<video src="${src}" controls autoplay muted loop playsinline class="max-h-[78vh] w-full rounded-xl bg-black"></video>`
      : `<img src="${src}" alt="" class="max-h-[80vh] w-full rounded-xl object-contain bg-white" />`;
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
document.getElementById('menu-toggle')?.addEventListener('click', () => {
  document.getElementById('mobile-menu')?.classList.toggle('hidden');
});

// Opening the collapsed robotics section changes page height.
// Media inside it only loads once it is opened.
const robo = document.getElementById('robotics') as HTMLDetailsElement | null;
robo?.addEventListener('toggle', () => {
  if (robo.open) {
    robo.querySelectorAll<HTMLVideoElement>('video[data-poster]').forEach((v) => {
      v.poster = v.dataset.poster!;
      v.removeAttribute('data-poster'); // src is set by the in-view observer
    });
    robo.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((i) => {
      i.src = i.dataset.src!;
      i.removeAttribute('data-src');
    });
  }
  ScrollTrigger.refresh();
});

// ---- Hero portrait: tilt toward the pointer while hovered ----
const tilt = document.querySelector<HTMLElement>('[data-tilt]');
if (tilt && !reduced) {
  tilt.addEventListener('pointermove', (e) => {
    const r = tilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.setProperty('--ry', `${x * 10}deg`);
    tilt.style.setProperty('--rx', `${-y * 10}deg`);
  });
  tilt.addEventListener('pointerleave', () => {
    tilt.style.setProperty('--ry', '0deg');
    tilt.style.setProperty('--rx', '0deg');
  });
}

// ---- Education cards: spotlight follows the pointer ----
document.querySelectorAll<HTMLElement>('[data-spot]').forEach((el) =>
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }),
);
