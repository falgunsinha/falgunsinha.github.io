import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced, type Split } from './dom';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Smooth scroll (Lenis on GSAP's ticker)
export let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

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

// Nav background once scrolled (a plain scroll check, so it also holds at the page bottom)
const nav = document.getElementById('site-nav');
const solid = () => nav?.classList.toggle('nav-solid', scrollY > 10);
addEventListener('scroll', solid, { passive: true });
solid();

// Splits text into masked lines or words; `anim` plays once, on the first split.
const split = (sel: string, type: string, anim: (self: SplitText, el: HTMLElement) => gsap.core.Animation) =>
  document.querySelectorAll<HTMLElement>(sel).forEach((el: Split) => {
    let played = false;
    el.split = SplitText.create(el, {
      type,
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) => {
        self.masks.forEach((m) => Object.assign((m as HTMLElement).style, { paddingBottom: '0.14em', marginBottom: '-0.14em' }));
        if (played) return;
        played = true;
        return anim(self, el);
      },
    });
  });

if (!reduced) {
  document.fonts.ready.then(() => {
    split('[data-split]', 'lines,words', (self, el) =>
      gsap.from(self.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.05, delay: el.dataset.delay ? Number(el.dataset.delay) : 0.15 }));
    split('[data-split-scroll]', 'lines', (self, el) =>
      gsap.from(self.lines, { yPercent: 100, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));
  });

  gsap.from('[data-hero-fade]', { opacity: 0, y: 18, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.6, clearProps: 'transform,opacity' });

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    // Once only: re-entering would hide and replay an already revealed card.
    once: true,
    onEnter: (els) =>
      gsap.fromTo(els, { opacity: 0, y: 28 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true,
        // Hand control back to CSS so card hover lifts work after the reveal.
        onComplete: () => els.forEach((el) => { el.classList.add('is-in'); gsap.set(el, { clearProps: 'transform,opacity' }); }),
      }),
  });

  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } });
  });
} else {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

// Project cards: slide in, and each card scales back as the next one covers it
if (!reduced) {
  const items = gsap.utils.toArray<HTMLElement>('.stack-item');
  items.forEach((item) => {
    const meta = item.querySelector('.stack-meta');
    const ring = item.querySelector('.stack-ring');
    gsap
      .timeline({ scrollTrigger: { trigger: item, start: 'top 85%', once: true } })
      .from(meta, { x: -28, autoAlpha: 0, duration: 0.75, ease: 'power3.out', immediateRender: false })
      .from(ring, { scale: 0.88, autoAlpha: 0, duration: 0.9, ease: 'power3.out', immediateRender: false }, '-=0.5');
  });
  gsap.matchMedia().add('(min-width: 1024px)', () => {
    items.slice(0, -1).forEach((item, i) => {
      gsap.to(item.querySelector('.stack-card'), {
        scale: 0.84,
        ease: 'none',
        scrollTrigger: { trigger: items[i + 1], start: 'top bottom', end: 'top top', scrub: 1.2 },
      });
    });
  });
}

// Count-up stats
document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  const decimals = Number(el.dataset.decimals ?? 0);
  const obj = { v: reduced ? end : 0 };
  const render = () => (el.textContent = obj.v.toFixed(decimals));
  render();
  if (reduced) return;
  gsap.to(obj, { v: end, duration: 2, ease: 'power2.out', delay: 0.9, onUpdate: render });
});

// Videos play while in view
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
        if (v.preload === 'none') v.preload = 'auto';
        if (!reduced) v.play().catch(() => {});
      } else v.pause();
    });
  },
  { threshold: 0.25 },
);
document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => io.observe(v));

// Robotics filter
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

// Lightbox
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

// Mobile menu
document.getElementById('menu-toggle')?.addEventListener('click', () => {
  document.getElementById('mobile-menu')?.classList.toggle('hidden');
});

// Robotics media loads only once the section opens.
const robo = document.getElementById('robotics') as HTMLDetailsElement | null;
robo?.addEventListener('toggle', () => {
  if (robo.open) {
    robo.querySelectorAll<HTMLVideoElement>('video[data-poster]').forEach((v) => {
      v.poster = v.dataset.poster!;
      v.removeAttribute('data-poster');
    });
    robo.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((i) => {
      i.src = i.dataset.src!;
      i.removeAttribute('data-src');
    });
  }
  ScrollTrigger.refresh();
});

// Portrait tilt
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

// Card spotlight
document.querySelectorAll<HTMLElement>('[data-spot]').forEach((el) =>
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }),
);

// Role rotator: types, holds and erases each role
const gen = document.querySelector<HTMLElement>('[data-generate]');
if (gen && reduced) gen.translate = true; // static text, translated by the page
if (gen && !reduced) {
  const roles = () => (gen.dataset.generate ?? '').split('|'); // re-read after translation
  const text = document.createElement('span');
  const caret = document.createElement('span');
  caret.className = 'gen-caret';
  gen.replaceChildren(text, caret);
  let r = 0;
  let word = roles()[0];
  let pos = 0;
  let erasing = false;
  const tick = () => {
    pos += erasing ? -1 : 1;
    text.textContent = word.slice(0, pos);
    if (!erasing && pos === word.length) { erasing = true; return void window.setTimeout(tick, 1700); }
    if (erasing && pos === 0) { erasing = false; r = (r + 1) % roles().length; word = roles()[r]; return void window.setTimeout(tick, 350); }
    window.setTimeout(tick, erasing ? 30 : 70);
  };
  window.setTimeout(tick, 1200);
}
