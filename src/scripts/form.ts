import { consent } from './consent';
import { track } from './track';

type HCaptcha = { render(el: HTMLElement, o: object): string; remove(id: string): void; reset(id: string): void; getResponse(id: string): string };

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
  const HC = '50b2fe65-b00b-4b9e-ad62-3ba471098be2'; // Web3Forms free-plan site key
  const hcBox = form.querySelector<HTMLElement>('[data-hc-box]')!;
  const hcOff = form.querySelector<HTMLElement>('[data-hc-off]')!;
  const hc = () => (window as unknown as { hcaptcha: HCaptcha }).hcaptcha;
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
    (window as unknown as { hcReady: () => void }).hcReady = hcDraw;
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
      status.style.color = '#1f8a4c';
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
