import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { track } from './track';
import { consent } from './consent';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth scroll (Lenis on GSAP's ticker)
export let lenis: Lenis | null = null; // also used by the guided tour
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

// Nav background after hero
const nav = document.getElementById('site-nav');
ScrollTrigger.create({
  start: () => window.innerHeight * 0.75,
  onToggle: (self) => nav?.classList.toggle('nav-solid', self.isActive),
});

if (!reduced) {
  // Hero headline
  document.fonts.ready.then(() => {
    document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
      let played = false;
      (el as any).split = SplitText.create(el, {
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

    document.querySelectorAll<HTMLElement>('[data-split-scroll]').forEach((el) => {
      let played = false;
      (el as any).split = SplitText.create(el, {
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

  // Reveals
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });

  // Parallax media
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } });
  });

  // Logo marquee
  const track = document.querySelector<HTMLElement>('[data-marquee]');
  if (track) gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });

  // Timeline progress line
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
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; // load on first view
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

// Infinity: plays while hovered, stops on leave or after 5 s idle
const inf = document.getElementById('hero-inf');
const heroEl = document.getElementById('hero');
if (inf && heroEl && !reduced) {
  const IDLE_MS = 5000;
  let inside = false, lastMove = 0, raf = 0, prev = 0, phase = 0;
  // Figure-eight fitted to the image (fractions of its box).
  const path = (t: number) => {
    const s = Math.sin(t), c = Math.cos(t);
    return { x: 50 + 41.5 * s, y: 51.5 + 66 * s * c - 5 * s };
  };
  const stop = () => {
    inf.classList.remove('is-active');
    inf.style.setProperty('--irx', '0deg');
    inf.style.setProperty('--iry', '0deg');
    inf.style.setProperty('--is', '1');
    raf = 0;
  };
  const tick = (now: number) => {
    if (!inside || now - lastMove > IDLE_MS) return stop();
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    phase += dt * 1.6; // one loop round in ~4 s
    const p = path(phase);
    inf.style.setProperty('--sx', `${p.x}%`);
    inf.style.setProperty('--sy', `${p.y}%`);
    inf.style.setProperty('--irx', `${Math.sin(phase * 0.55) * 5}deg`);
    inf.style.setProperty('--iry', `${Math.cos(phase * 0.4) * 8}deg`);
    inf.style.setProperty('--is', `${1 + Math.sin(phase * 1.2) * 0.015}`);
    raf = requestAnimationFrame(tick);
  };
  heroEl.addEventListener('pointermove', (e) => {
    const r = inf.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    inside = x > 0.07 && x < 0.93 && y > 0.12 && y < 0.88; // over the infinity itself
    if (!inside) {
      if (raf) { cancelAnimationFrame(raf); stop(); }
      return;
    }
    lastMove = performance.now();
    if (!raf) {
      inf.classList.add('is-active');
      prev = lastMove;
      raf = requestAnimationFrame(tick);
    }
  });
  heroEl.addEventListener('pointerleave', () => {
    inside = false;
    if (raf) { cancelAnimationFrame(raf); stop(); }
  });
}

// Contact form: Web3Forms when a key is set, else an email draft
const form = document.getElementById('contact-form') as HTMLFormElement | null;
if (form) {
  const MAX = 1000;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const label = form.querySelector<HTMLElement>('[data-label]')!;
  const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const counter = form.querySelector<HTMLElement>('[data-count-chars]')!;
  const nameEl = form.querySelector<HTMLInputElement>('[name=name]')!;
  const emailEl = form.querySelector<HTMLInputElement>('[name=email]')!;
  const msgEl = form.querySelector<HTMLTextAreaElement>('[name=message]')!;
  const note = status.textContent;

  // hCaptcha loads only with consent, once the form is near.
  const HC = '50b2fe65-b00b-4b9e-ad62-3ba471098be2'; // Web3Forms' free-plan site key
  const hcBox = form.querySelector<HTMLElement>('[data-hc-box]')!;
  const hcOff = form.querySelector<HTMLElement>('[data-hc-off]')!;
  const hc = () => (window as any).hcaptcha;
  let hcId: string | null = null, near = false;
  // Its iframe can't be translated, so it is drawn in the page language.
  const hcDraw = () => {
    if (hcId !== null) hc().remove(hcId);
    hcBox.replaceChildren();
    hcId = hc().render(hcBox, { sitekey: HC, hl: document.documentElement.lang || 'en' });
  };
  addEventListener('lang', () => hcId !== null && hcDraw());
  const hcStart = () => {
    const ok = !!consent()?.hc;
    hcOff.hidden = ok;
    if (!ok || !near || hcId !== null || document.getElementById('hc-js')) return;
    (window as any).hcReady = hcDraw;
    const s = Object.assign(document.createElement('script'), { id: 'hc-js', src: 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=hcReady&recaptchacompat=off', async: true });
    s.onerror = () => s.remove();
    document.head.append(s);
  };
  new IntersectionObserver(([e]) => e.isIntersecting && ((near = true), hcStart()), { rootMargin: '400px' }).observe(form);
  // Withdrawing consent reloads the page to remove it.
  addEventListener('consent', () => (!consent()?.hc && document.getElementById('hc-js') ? location.reload() : hcStart()));
  hcStart();

  const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/; // control characters except newline and tab
  const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
  const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  const rules: [HTMLInputElement | HTMLTextAreaElement, (v: string) => string][] = [
    [nameEl, (v) => {
      if (!v) return 'Please enter your name.';
      if (v.length < 2) return 'Name must be at least 2 characters.';
      if (v.length > 80) return 'Name must be 80 characters or fewer.';
      if (/[\r\n]/.test(v) || CTRL.test(v) || !NAME.test(v)) return 'Use letters, spaces, hyphens, apostrophes or full stops only.';
      return '';
    }],
    [emailEl, (v) => {
      if (!v) return 'Please enter your email address.';
      if (v.length > 254 || /[\s<>"]/.test(v) || !EMAIL.test(v)) return 'Please enter a valid email address, e.g. name@company.com.';
      return '';
    }],
    [msgEl, (v) => {
      if (!v) return 'Please enter your message.';
      if (v.length < 10) return 'Your message must be at least 10 characters.';
      if (v.length > MAX) return `Your message must be ${MAX} characters or fewer.`;
      if (/[<>]/.test(v)) return 'Please remove the < and > characters.';
      if (CTRL.test(v)) return 'Your message contains characters that are not allowed.';
      return '';
    }],
  ];
  const touched = new Set<Element>();
  const check = (el: HTMLInputElement | HTMLTextAreaElement, fn: (v: string) => string) => {
    const err = fn(el.value.trim());
    el.setAttribute('aria-invalid', String(!!err));
    form.querySelector<HTMLElement>(`#${el.id}-err`)!.textContent = err;
    return !err;
  };
  rules.forEach(([el, fn]) => {
    el.addEventListener('blur', () => { if (el.value.trim()) touched.add(el); if (touched.has(el)) check(el, fn); });
    el.addEventListener('input', () => { if (touched.has(el)) check(el, fn); });
  });
  msgEl.addEventListener('input', () => {
    counter.textContent = `${msgEl.value.length} / ${MAX}`;
    counter.style.color = msgEl.value.length >= MAX ? '#c03535' : '';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    rules.forEach(([el]) => touched.add(el));
    const results = rules.map(([el, fn]) => check(el, fn));
    const firstBad = rules.find((_, i) => !results[i]);
    if (firstBad) return firstBad[0].focus();

    const name = nameEl.value.trim(), email = emailEl.value.trim(), message = msgEl.value.trim();
    const key = form.dataset.key;
    if (!key) {
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
      location.href = `mailto:${form.dataset.to}?subject=${subject}&body=${body}`;
      status.textContent = 'Your email app has opened with the message ready to send.';
      return;
    }
    const token = hcId === null ? '' : hc().getResponse(hcId);
    if (!token) {
      status.textContent = consent()?.hc
        ? 'Please complete the spam check first.'
        : `Please allow the spam check in Privacy settings, or email ${form.dataset.to} directly.`;
      status.style.color = '#c03535';
      (consent()?.hc ? hcBox : hcOff).scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    btn.disabled = true; label.textContent = 'Sending…';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key, name, email, message,
          botcheck: (form.querySelector<HTMLInputElement>('[name=botcheck]')!.checked) || '',
          subject: `Portfolio message from ${name}`, from_name: 'falgunsinha.github.io',
          'h-captcha-response': token,
        }),
      });
      const out = await res.json();
      if (!out.success) throw new Error(out.message);
      form.reset(); touched.clear(); counter.textContent = `0 / ${MAX}`;
      track('contact');
      status.textContent = 'Thank you, your message has been sent.';
      status.style.color = '#1f8a4c'; // green
    } catch {
      status.textContent = `Sorry, that didn't go through. Please email ${form.dataset.to} directly.`;
      status.style.color = '#c03535';
    } finally {
      btn.disabled = false; label.textContent = 'Send message';
      if (hcId !== null) hc().reset(hcId); // a token works once
      setTimeout(() => { status.textContent = note; status.style.color = ''; }, 8000);
    }
  });
}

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
    if (!erasing && pos === word.length) { erasing = true; return void window.setTimeout(tick, 1700); } // hold
    if (erasing && pos === 0) { erasing = false; r = (r + 1) % roles().length; word = roles()[r]; return void window.setTimeout(tick, 350); } // next role
    window.setTimeout(tick, erasing ? 30 : 70);
  };
  window.setTimeout(tick, 1200); // start after the hero fades in
}
