"""Build the assistant's knowledge: chunks, vectors and the offline index.

Only changed chunks, sentences and skill terms are processed.

Usage: python fitanalyser/build.py [--local] [--force]
  --local  only write the offline index (no network)
  --force  embed everything again, even unchanged text
"""

import base64
import hashlib
import json
import math
import os
import re
import subprocess
import struct
import sys
import time
from pathlib import Path

import requests
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
AI = ROOT / 'fitanalyser'
OUT = ROOT / 'public' / 'assistant'
EMB = '@cf/baai/bge-base-en-v1.5'
MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct'


def env():
    """Merge .env with the process environment."""
    p = ROOT / '.env'
    lines = p.read_text().splitlines() if p.exists() else []
    kv = (ln.split('=', 1) for ln in lines if '=' in ln and ln[0] != '#')
    return {**{k.strip(): v.strip().strip('"\'') for k, v in kv},
            **os.environ}


def pack(text, size=900):
    """Split text into chunks of up to `size` chars at sentence breaks."""
    out, cur = [], ''
    segs = re.split(r'(?<=[.!?;·])\s+', ' '.join(text.split()))
    words = (w for s in segs for w in ([s] if len(s) <= size else s.split()))
    for w in words:
        if cur and len(cur) + len(w) >= size:
            out.append(cur)
            cur = ''
        cur = f'{cur} {w}'.strip()
    return out + [cur] if cur else out


def content():
    """Load src/data/content.ts through Node."""
    out = subprocess.check_output(['node', AI / 'dump.mjs'], text=True)
    return json.loads(out)


def slug(s):
    """Anchor id used on the site (same rule as src/pages/index.astro)."""
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def chunks(c):
    """Turn the site content and the CV into chunks."""
    p, ab, out = c['profile'], c['about'], []
    j = ', '.join

    def add(t, s, u, text):
        for x in pack(text):
            h = hashlib.sha1(f'{t}|{u}|{x}'.encode()).hexdigest()[:16]
            out.append({'id': h, 't': t, 's': s, 'u': u, 'x': x})

    stats = '; '.join(
        f"{s.get('value', s.get('text'))} {s['label']}" for s in c['stats'])
    add('About me', 'About', '#about',
        f"{p['name']}: {p['summary']} {stats}. {ab['lead']} "
        f"{' '.join(ab['paragraphs'])} Focus: {j(ab['focus'])}.")
    to = p['openTo'][0].lower() + p['openTo'][1:]
    add('Contact', 'Contact', '#contact',
        f"{p['name']} is based in {p['location']} and is {to}. "
        f"Email: {p['email']}. LinkedIn: {p['linkedin']}. "
        f"GitHub: {p['github']}. {c['contactIntro']}")
    for e in c['experience']:
        add(e['company'], 'Experience', '#exp-' + slug(e['company']),
            f"{e['role']} at {e['company']} ({e['place']}, {e['period']}). "
            f"{'. '.join(e['points'])}. Skills: {j(e['skills'])}.")
    for pr in [c['thesis'], *c['projects']]:
        nodes = pr.get('flow', {}).get('nodes', [])
        how = ' -> '.join(f"{n['title']} ({j(n['sub'])})" for n in nodes)
        add(pr['title'], 'Projects', '#proj-' + slug(pr['title']),
            f"{pr['title']} ({pr['period']}). {pr['description']} "
            f"Tech: {j(pr['tech'])}. "
            + (f'How it works: {how}. ' if how else '')
            + f"Code: {pr.get('repo', '')}")
    rob = '; '.join(f"{m['title']}: {m['caption']}" for m in c['robotics'])
    add('Robotics & AI', 'Projects', '#robotics',
        f"{c['roboticsIntro']}. {rob}.")
    edu = ' '.join(
        f"{e['degree']} ({j(filter(None, [e['period'], e.get('tag')]))}) at "
        + ' and '.join(f"{s['name']}, {s['place']}" for s in e['schools'])
        + '.' for e in c['education'])
    certs = '; '.join(
        f"{x['name']} by {x['by']}, {x['date']}" for x in c['certifications'])
    courses = '; '.join(f"{x['name']} {x['by']}" for x in c['courses'])
    add('Education & certifications', 'Credentials', '#credentials',
        f"{edu} Certifications: {certs}. Courses: {courses}.")
    wins = ' '.join(
        f"{a['title']} ({a['year']}): {a['text']}." for a in c['achievements'])
    add('Achievements', 'Credentials', '#credentials', wins)
    add('Capabilities', 'Capabilities', '#capabilities', ' '.join(
        f"{x['title']}: {j(x['items'])}." for x in c['capabilities']))
    cv = ROOT / 'public' / p['cv']
    if cv.exists():
        for i, g in enumerate(PdfReader(cv).pages, 1):
            add('CV', 'CV', f"{p['cv']}#page={i}", g.extract_text())
    return out


def terms(c):
    """Skill terms for the offline fit check."""
    raw = [s for j in c['experience'] for s in j['skills']]
    raw += [t for pr in [c['thesis'], *c['projects']] for t in pr['tech']]
    raw += c['about']['focus']
    raw += [x for cap in c['capabilities'][:-1]
            for i in cap['items'] for x in i.split(', ')]
    return sorted({r for r in raw if len(r) > 1}, key=str.lower)


def cos(a, b):
    """Cosine similarity."""
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


class CF:
    """Minimal Cloudflare REST client (Workers AI, Vectorize, KV)."""

    def __init__(self, e):
        acc = e['CF_ACCOUNT_ID']
        self.base = f'https://api.cloudflare.com/client/v4/accounts/{acc}'
        self.idx = f"/vectorize/v2/indexes/{e.get('CF_INDEX', 'portfolio')}"
        self.kv = f"/storage/kv/namespaces/{e['CF_KV_ID']}/values/"
        self.s = requests.Session()
        self.s.headers['Authorization'] = f"Bearer {e['CF_API_TOKEN']}"

    def call(self, method, path, **kw):
        r = self.s.request(method, self.base + path, timeout=60, **kw)
        r.raise_for_status()
        return r

    def embed(self, texts):
        out = []
        for i in range(0, len(texts), 50):
            r = self.call('POST', f'/ai/run/{EMB}',
                          json={'text': texts[i:i + 50]})
            out += r.json()['result']['data']
        return out

    def get(self, key):
        r = self.s.get(self.base + self.kv + key, timeout=30)
        return r.text if r.ok else None

    def put(self, key, val):
        self.call('PUT', self.kv + key, data=val.encode())

    def upsert(self, rows):
        body = '\n'.join(json.dumps(r) for r in rows)
        self.call('POST', self.idx + '/upsert', data=body.encode(),
                  headers={'Content-Type': 'application/x-ndjson'})

    def drop(self, ids):
        if ids:
            self.call('POST', self.idx + '/delete_by_ids', json={'ids': ids})

    def have(self, ids):
        """Which of these ids the index already serves."""
        out = set()
        for i in range(0, len(ids), 20):
            r = self.call('POST', self.idx + '/get_by_ids',
                          json={'ids': ids[i:i + 20]})
            out |= {v['id'] for v in r.json()['result'] or []}
        return out

    def settle(self, add, gone, wait=600):
        """Vectorize applies changes in the background: wait until it has."""
        end = time.time() + wait
        while time.time() < end:
            if set(add) <= self.have(add) and not self.have(gone):
                return True
            time.sleep(10)
        return False


def llm(e, system, prompt, tokens=700):
    """One Workers AI chat call; returns the answer text."""
    url = (f"https://api.cloudflare.com/client/v4/accounts/"
           f"{e['CF_ACCOUNT_ID']}/ai/run/{e.get('LLM_MODEL', MODEL)}")
    body = {'messages': [{'role': 'system', 'content': system},
                         {'role': 'user', 'content': prompt}],
            'max_tokens': tokens, 'temperature': 0.3}
    head = {'Authorization': f"Bearer {e['CF_API_TOKEN']}"}
    for wait in (5, 15, 30, 0):
        r = requests.post(url, json=body, headers=head, timeout=120)
        if r.status_code < 429 or not wait:
            break
        print(f'  model busy ({r.status_code}), retrying in {wait}s')
        time.sleep(wait)
    r.raise_for_status()
    return r.json()['result']['choices'][0]['message']['content']


def ini(s):
    """Initials of a term, e.g. 'natural language processing' -> 'nlp'."""
    return ''.join(w[0] for w in re.findall(r'[a-z0-9]+', s)
                   if w not in ('and', 'of'))


def squash(s):
    """Lower-case letters and digits only, without a plural s."""
    return re.sub(r'[^a-z0-9]', '', s).rstrip('s')


def same(t, a, ta, aa):
    """Keep an alias that is initials, a spelling variant or very close."""
    x, y = squash(t), squash(a)
    return (ini(t) == y or ini(a) == x or x.startswith(y)
            or y.startswith(x) or cos(ta, aa) >= 0.85)


def aliases(e, cf, words):
    """Ask the model for the short forms and synonyms job ads use."""
    system = ('For each skill or term, list the abbreviations and common '
              'synonyms that job postings use for it. Reply with one JSON '
              'object only: {"term": ["alias", ...]}. Use [] when none.')
    out = {}
    for i in range(0, len(words), 50):
        r = llm(e, system, json.dumps(words[i:i + 50]), 3000)
        m = re.search(r'\{.*\}', r, re.S)
        try:
            out.update(json.loads(m.group(0)) if m else {})
        except ValueError:
            print('  alias batch skipped (bad JSON)')
    pairs = [(t.lower(), a.lower()) for t, al in out.items() for a in al
             if isinstance(a, str) and len(a) > 1 and a.lower() != t.lower()]
    vs = dict(zip(sorted({x for p in pairs for x in p}),
                  cf.embed(sorted({x for p in pairs for x in p}))))
    groups = {}
    for t, a in pairs:
        if same(t, a, vs[t], vs[a]):
            groups.setdefault(t, []).append(a)
    return [[t, *sorted(set(al))] for t, al in groups.items()]


def sentences(docs):
    """Sentences of every chunk, as [chunk index, text]."""
    seen, out = set(), []
    for i, d in enumerate(docs):
        for x in re.split(r'(?<=[.!?;])\s+', d['x']):
            if 30 <= len(x) and x not in seen:
                seen.add(x)
                out.append([i, x[:400]])
    return out


def unpack(sv):
    """Sentence text -> float vector, from an existing sents.json."""
    if not sv:
        return {}
    raw = base64.b64decode(sv['v'])
    n, k = sv['n'], sv['k']
    return {x: [b / k for b in struct.unpack(f'{n}b', raw[i * n:(i + 1) * n])]
            for i, (_, x) in enumerate(sv['s'])}


def vectors(cf, sents, old):
    """Sentence embeddings as base64 int8; only sentences not in `old`
    are embedded."""
    new = [x for _, x in sents if x not in old]
    got = dict(zip(new, cf.embed(new))) if new else {}
    vs = [old.get(x) or got[x] for _, x in sents]
    top = max(abs(v) for row in vs for v in row)
    k = 127 / top
    raw = b''.join(struct.pack(f'{len(r)}b', *(round(v * k) for v in r))
                   for r in vs)
    print(f'{len(sents)} sentences, {len(new)} embedded.')
    return {'k': k, 'n': len(vs[0]), 's': sents,
            'v': base64.b64encode(raw).decode()}


def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (OUT / name).write_text(text)


def load(name):
    p = OUT / name
    return json.loads(p.read_text()) if p.exists() else {}


def main():
    c = content()
    docs = chunks(c)
    raw = json.dumps(docs, sort_keys=True).encode()
    ver = hashlib.sha256(raw).hexdigest()[:12]
    OUT.mkdir(parents=True, exist_ok=True)
    meta = [{k: d[k] for k in 'tsux'} for d in docs]
    idx, sv = load('index.json'), load('sents.json')
    words = terms(c)
    save('index.json', {**idx, 'ver': ver, 'docs': meta, 'terms': words})
    print(f'{len(docs)} chunks, version {ver}')
    if '--local' in sys.argv:
        return
    e, force = env(), '--force' in sys.argv
    cf = CF(e)
    if cf.get('ver') == ver and idx.get('ver') == ver and sv and not force:
        print('Content unchanged: nothing to do.')
        return
    cf.put('docs', json.dumps(meta, ensure_ascii=False))
    prev = set(json.loads(cf.get('ids') or '[]'))
    ids = [d['id'] for d in docs]
    new = [d for d in docs if force or d['id'] not in prev]
    gone = [i for i in prev if i not in ids]
    cf.drop(gone)
    if new:
        vecs = cf.embed([f"{d['t']}: {d['x']}" for d in new])
        cf.upsert([{'id': d['id'], 'values': v, 'namespace': 'docs',
                    'metadata': {k: d[k] for k in 'tsux'}}
                   for d, v in zip(new, vecs)])
    print(f'{len(new)} chunks embedded, {len(gone)} removed; waiting for '
          'the vector index to apply them...')
    # Switch versions only once search sees the new text.
    if not cf.settle([d['id'] for d in new], gone):
        sys.exit('Vector index still busy: run the build again later.')
    cf.put('ids', json.dumps(ids))
    old = {} if force else unpack(sv)
    save('sents.json', vectors(cf, sentences(docs), old))
    asked = set(idx.get('asked', []))
    todo = [w for w in words if force or w not in asked]
    low = {w.lower() for w in words}
    groups = [] if force else [g for g in idx.get('alias', []) if g[0] in low]
    if todo:
        known = {g[0] for g in groups}
        groups += [g for g in aliases(e, cf, todo) if g[0] not in known]
    save('index.json', {'ver': ver, 'docs': meta, 'terms': words,
                        'alias': groups, 'asked': sorted(set(words))})
    print(f'{len(todo)} new terms, {len(groups)} alias groups.')
    cf.put('ver', ver)
    print('Version', ver, ': cached live answers now start fresh.')


if __name__ == '__main__':
    main()
