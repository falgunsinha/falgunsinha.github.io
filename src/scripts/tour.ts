// Guided tour: scrolls to and highlights each part; plays on a timer or steps with Next / Back.
import { lenis } from './motion';

type Step = { title: string; desc: string; target?: string; offset?: number; onEnter?: () => void; onLeave?: () => void };

const root = document.getElementById('tour');
if (root) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const card = $('[data-tour-card]');
  const backdrop = $('[data-tour-backdrop]');
  const title = $('[data-tour-title]');
  const desc = $('[data-tour-desc]');
  const count = $('[data-tour-count]');
  const intro = $('[data-tour-intro]');
  const controls = $('[data-tour-controls]');
  const bar = $('[data-tour-bar]');
  const next = $<HTMLButtonElement>('[data-tour-next]');
  const prev = $<HTMLButtonElement>('[data-tour-prev]');
  const pause = $<HTMLButtonElement>('[data-tour-pause]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const robotics = document.getElementById('robotics') as HTMLDetailsElement | null;
  let wasOpen = false;

  const steps: Step[] = [
    {
      title: 'Quick tour',
      desc: 'A short walk down the page: who I am, my experience, the projects and how they work, my credentials and how to reach me. Watch it play, or step through at your own pace.',
    },
    {
      title: "Hello, I'm Falgun",
      desc: 'AI Product Manager with 15 years of experience in technology, AI, data analytics and automation, based in Munich and open to AI product roles.',
      target: '#hero',
    },
    {
      title: 'About me',
      desc: 'I work at the juncture of Artificial Intelligence, product development and business transformation, more recently specialising in LLMs, Generative AI, RAG, multi-agent systems and robotics.',
      target: '#about .container-x',
    },
    {
      title: 'Experience',
      desc: 'Diverse roles from ICICI Bank to Krones AG: software engineering, data and analytics, product ownership, AI product management and AI research, each with the skills it used.',
      target: '#experience-list',
    },
    {
      title: 'From idea to results',
      desc: 'Four hands-on projects with their pipelines. A fully local RAG over documents and emails, an AI trainer that counts reps from a webcam, genome sequence clustering and brain tumour detection from MRI scans.',
      target: '#projects article:nth-child(-n+4)',
    },
    {
      title: 'Master thesis',
      desc: 'Multi-agent reinforcement learning for robotic pick and place: DDQN for pick sequencing, and GAT & CVD in place of GRU & Qmix for reshuffling, reaching 88.2% pick success.',
      target: '#projects article:nth-child(5)',
    },
    {
      title: 'Robotics & AI',
      desc: 'Videos and images of humanoid and manipulator robots in simulation, from walking and whole-body control to perception and pick and place.',
      target: '#robotics',
      onEnter: () => {
        if (!robotics) return;
        wasOpen = robotics.open;
        robotics.open = true;
      },
      onLeave: () => {
        if (robotics && !wasOpen) robotics.open = false;
      },
    },
    {
      title: 'Credentials',
      desc: 'A joint Master’s in Artificial Intelligence and Data Science from Germany and the Czech Republic, an MBA in General Management, a Bachelor’s in Computer Science and Engineering, SAFe 6 and Agile certifications, achievements and courses.',
      target: '#credentials .container-x',
    },
    {
      title: 'Capabilities',
      desc: 'Product discovery to delivery, LLMs, RAG and machine learning, Python and TypeScript, MLOps tooling, robotics and Physical AI, and languages.',
      target: '#capabilities .container-x',
    },
    {
      title: "Let's connect",
      desc: 'Send a message right from this page, or reach me by email, LinkedIn or GitHub. Thanks for taking the tour!',
      target: '#contact .container-x',
    },
  ];

  const STEP_MS = 6500;
  let i = 0;
  let playing = false;
  let timer = 0;
  let started = 0;
  let remaining = STEP_MS;
  let lit: HTMLElement[] = [];

  const unmark = () => {
    lit.forEach((el) => el.classList.remove('tour-hl'));
    lit = [];
  };

  const scrollTo = (el: HTMLElement | null, offset = -96) => {
    if (!el) return window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.1 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  // CSS transition keeps time even when frames are throttled
  const freezeBar = () => {
    const w = bar.getBoundingClientRect().width / (bar.parentElement!.getBoundingClientRect().width || 1);
    bar.style.transition = 'none';
    bar.style.width = `${w * 100}%`;
  };

  const stopTimer = () => window.clearTimeout(timer);

  const runTimer = () => {
    stopTimer();
    started = performance.now();
    timer = window.setTimeout(() => (i < steps.length - 1 ? go(i + 1) : end()), remaining);
    bar.style.transition = 'none';
    bar.style.width = `${((STEP_MS - remaining) / STEP_MS) * 100}%`;
    void bar.offsetWidth;
    bar.style.transition = `width ${remaining}ms linear`;
    bar.style.width = '100%';
  };

  const setPlaying = (on: boolean) => {
    playing = on;
    pause.querySelector('[data-icon="pause"]')!.classList.toggle('hidden', !on);
    pause.querySelector('[data-icon="play"]')!.classList.toggle('hidden', on);
    pause.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on) runTimer();
    else {
      stopTimer();
      freezeBar();
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
  };

  const render = () => {
    const s = steps[i];
    title.textContent = s.title;
    desc.textContent = s.desc;
    count.textContent = `Step ${i + 1} of ${steps.length}`;
    prev.disabled = i <= 1;
    next.textContent = i === steps.length - 1 ? 'Finish' : 'Next';
  };

  const go = (n: number) => {
    steps[i].onLeave?.();
    unmark();
    i = n;
    const s = steps[i];
    render();
    s.onEnter?.();
    const els = s.target ? [...document.querySelectorAll<HTMLElement>(s.target)] : [];
    scrollTo(s.target === '#hero' ? null : els[0] ?? null);
    if (s.target !== '#hero') {
      lit = els;
      els.forEach((el) => el.classList.add('tour-hl'));
    }
    remaining = STEP_MS;
    bar.style.transition = 'none';
    bar.style.width = '0%';
    if (playing) runTimer();
  };

  const begin = (autoplay: boolean) => {
    localStorage.setItem('tour-seen', '1');
    backdrop.hidden = true;
    intro.classList.add('hidden');
    controls.classList.remove('hidden');
    card.classList.add('is-docked');
    bar.parentElement!.classList.toggle('invisible', !autoplay);
    pause.classList.toggle('hidden', !autoplay);
    playing = autoplay;
    go(1);
    if (autoplay) setPlaying(true);
  };

  const open = () => {
    i = 0;
    stopTimer();
    unmark();
    root.hidden = false;
    backdrop.hidden = false;
    intro.classList.remove('hidden');
    controls.classList.add('hidden');
    card.classList.remove('is-docked');
    render();
    $<HTMLButtonElement>('[data-tour-play-all]').focus({ preventScroll: true });
  };

  const end = () => {
    localStorage.setItem('tour-seen', '1');
    steps[i].onLeave?.();
    stopTimer();
    unmark();
    playing = false;
    root.hidden = true;
  };

  $('[data-tour-play-all]').addEventListener('click', () => begin(true));
  $('[data-tour-step-all]').addEventListener('click', () => begin(false));
  root.querySelectorAll('[data-tour-skip]').forEach((b) => b.addEventListener('click', end));
  backdrop.addEventListener('click', end);
  next.addEventListener('click', () => (i < steps.length - 1 ? go(i + 1) : end()));
  prev.addEventListener('click', () => i > 1 && go(i - 1));
  pause.addEventListener('click', () => setPlaying(!playing));

  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') end();
    else if (i > 0 && e.key === 'ArrowRight') next.click();
    else if (i > 0 && e.key === 'ArrowLeft') prev.click();
  });

  document.querySelectorAll('[data-tour-open]').forEach((b) =>
    b.addEventListener('click', () => {
      document.getElementById('mobile-menu')?.classList.add('hidden');
      open();
    }),
  );

  // First visit: offer the tour once
  if (!localStorage.getItem('tour-seen')) window.setTimeout(() => root.hidden && open(), 2500);
}
