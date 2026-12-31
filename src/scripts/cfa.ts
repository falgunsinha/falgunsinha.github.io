// Cloudflare Web Analytics, loaded only after the visitor allowed statistics; ?notrack (see track.ts) keeps it off.

import { consent, type Choice } from './consent';

const token = import.meta.env.PUBLIC_CF_BEACON;
let on = false;
const load = () => {
  if (on || !token || localStorage.getItem('notrack') === '1' || consent()?.stats !== true) return;
  on = true;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = JSON.stringify({ token });
  document.body.append(s);
};
load();
addEventListener('consent', (e) => (e as CustomEvent<Choice>).detail.stats && load());
