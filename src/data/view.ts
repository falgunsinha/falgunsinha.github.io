import { existsSync } from 'node:fs';
import { certifications, courses, education, projects, thesis } from './content';

const base = import.meta.env.BASE_URL;
export const m = (p: string) => `${base}${p}`;
export const rob = (f: string) => m(`media/${f.endsWith('.mp4') ? 'videos' : 'img'}/robotics/${f}`);
export const poster = (f: string) => rob(f.replace(/\.mp4$/, '.poster.jpg'));
export const logo = (f: string) => m(`media/img/logos/${f}`);

export const tagLines = ['I ship AI products', 'people use, and', 'prove their impact.'];
export const heroRoles = ['AI Product Manager', 'AI Product Owner'];
export const capIcons = ['compass', 'brain', 'code', 'gear', 'robot', 'lang'];

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => {
  const [m, y] = d.trim().split('/');
  return m && y ? `${mon[+m - 1]} ${y}` : d.trim();
};
export const fmtPeriod = (p: string) => p.split(/\s[–-]\s/).map(fmtDate).join(' → ');

export const schoolLogo: Record<string, string> = {
  'Deggendorf Institute of Technology': 'thd.png',
  'University of South Bohemia': 'usb.jpg',
  'Institute for Technology and Management': 'itm.png',
  'SRM University': 'srm.jpg',
};
export const logoScale: Record<string, number> = { 'thd.png': 1.15, 'usb.jpg': 0.65, 'coursera.png': 0.62, 'umn.png': 0.9 };
const orgLogo: Record<string, string> = {
  'Scaled Agile, Inc.': 'sai.webp',
  Coursera: 'coursera.png',
  SAP: 'sap.svg',
  'NSE India': 'nse.svg',
  '@Wipro': 'wipro.png',
  '@ICICI Bank': 'icici.png',
};

const agile = { by: 'University of Minnesota & Coursera', logo: 'umn.png' };
export const certs = [
  ...certifications.map((c) => ({
    by: c.by, name: c.name, sub: c.date, tag: '', url: c.url ?? '', logo: orgLogo[c.by],
    ...(c.name === 'Agile Software Development' ? agile : {}),
  })),
  ...courses.map((c) => ({ by: c.by.replace('@', ''), name: c.name, sub: '', tag: 'Course', url: '', logo: orgLogo[c.by] })),
];

export const eduCards = education.flatMap((e) => e.schools.map((sc) => ({ ...e, sc })));

export const allProjects = [...projects, thesis].map((p) => ({
  ...p,
  slides: p.slides && existsSync(`public/${p.slides}`) ? p.slides : undefined,
}));
