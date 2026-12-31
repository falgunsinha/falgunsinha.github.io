"""Build the assistant's knowledge in Supabase: chunks and their vectors.

Only changed chunks are embedded (gte-small via the `embed` Edge Function).
Usage: python fitanalyser/build.py [--gen] [--force] [--fallback]
  --gen       only write supabase/functions/_shared/gen.ts
  --force     embed everything again
  --fallback  also write the browser's offline index (public/assistant)
.env: SUPABASE_URL, SUPABASE_SERVICE_KEY; --fallback also GEMINI_API_KEY, GEMINI_MODEL.
"""

import base64
import hashlib
import json
import math
import os
import re
import struct
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

import requests
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
AI = ROOT / 'fitanalyser'
OUT = ROOT / 'public' / 'assistant'
GEN = ROOT / 'supabase' / 'functions' / '_shared' / 'gen.ts'
ALIAS_COS = 0.9
MODEL = 'Xenova/gte-small'
CV_DIR = 'media/docs/cv'
DIM = 384

# Every built page is indexed except what is listed here.
# '' is the home page (indexed from content.ts); cv is the CV PDF.
SKIP_PAGES = {'', 'cv', '404'}
SKIP_TAGS = {'script', 'style', 'svg', 'nav', 'header', 'footer', 'dialog',
             'form', 'button', 'noscript', 'template', 'video', 'audio'}
SKIP_IDS = {'consent', 'ai', 'tour', 'lightbox', 'stats', 'hero'}
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
        'meta', 'source', 'track', 'wbr'}


def env():
    """Merge .env (or .env.<name> after --env <name>) with os.environ."""
    a = sys.argv
    p = ROOT / (f".env.{a[a.index('--env') + 1]}" if '--env' in a else '.env')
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


class Page(HTMLParser):
    """Text of <main>, split at h1 and h2 into [tag, body, heading]."""

    def __init__(self):
        super().__init__()
        self.stack, self.units, self.main = [], [], False
        self.head = None

    def skipped(self):
        return any(skip for _, skip in self.stack)

    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            return
        a = dict(attrs)
        skip = (tag in SKIP_TAGS or a.get('id') in SKIP_IDS
                or 'hidden' in a or a.get('aria-hidden') == 'true')
        self.stack.append((tag, skip))
        self.main = self.main or tag == 'main'
        if self.main and not self.skipped() and tag in ('h1', 'h2'):
            self.head = tag
            self.units.append([tag, [], []])

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        while self.stack:
            if self.stack.pop()[0] == tag:
                break
        if tag == self.head:
            self.head = None

    def handle_data(self, data):
        text = ' '.join(data.split())
        if not (self.main and text and self.units) or self.skipped():
            return
        self.units[-1][2 if self.head else 1].append(text)


def site_pages():
    """Build the site, then return [(path, title, heading, text)]."""
    r = subprocess.run(['npx', 'astro', 'build'], cwd=ROOT, text=True,
                       capture_output=True)
    if r.returncode:
        sys.exit('astro build failed:\n' + r.stdout[-800:] + r.stderr[-800:])
    out = []
    for f in sorted((ROOT / 'dist').rglob('index.html')):
        path = f.parent.relative_to(ROOT / 'dist').as_posix()
        path = '' if path == '.' else path + '/'
        if path.strip('/').split('/')[0] in SKIP_PAGES:
            continue
        pg = Page()
        pg.feed(f.read_text())
        title = next((' '.join(h) for k, _, h in pg.units if k == 'h1'), path)
        for _, body, head in pg.units:
            text = ' '.join(body)
            if len(text) >= 25:
                out.append((path, title, ' '.join(head), text))
    return out


def norm(x):
    return re.sub(r'[^a-z0-9]+', ' ', x.lower()).strip()


def page_chunks(known):
    """Chunks for pages whose text is not already covered by `known`."""
    cut = r'(?<=[.!?;])\s+'
    seen = {norm(x) for d in known for x in re.split(cut, d['x'])}
    out = []
    for path, title, head, text in site_pages():
        sents = [x for x in re.split(cut, text) if len(x) > 30]
        if sents and sum(norm(x) in seen for x in sents) / len(sents) >= .6:
            continue
        t = title if head == title else f'{title}: {head}'
        label = 'Case study' if path.startswith('work/') else 'Page'
        for x in pack(text):
            h = hashlib.sha1(f'{t}|{path}|{x}'.encode()).hexdigest()[:16]
            out.append({'id': h, 't': t, 's': label, 'u': path, 'x': x})
    return out


def content():
    """Site data from src/data/content.ts, read through Node."""
    out = subprocess.check_output(['node', AI / 'dump.mjs'], text=True)
    return json.loads(out)


def slug(s):
    """Anchor id used on the site (same rule as src/pages/index.astro)."""
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def chunks(c):
    """Turn the site content and the CV PDF into chunks."""
    p, ab, out = c['profile'], c['about'], []
    j = ', '.join

    def add(t, s, u, text, split=True):
        for x in pack(text) if split else [text]:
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
    for x in c['capabilities']:
        add('Capabilities', 'Capabilities', '#capabilities',
            f"{x['title']}: {j(x['items'])}.")
    cv = cv_file()
    for page, text in cv_chunks(ROOT / 'public' / cv):
        add('CV', 'CV', f'{cv}#page={page}', text, split=False)
    return out + page_chunks(out)


def cv_file():
    """Path of the one *cv.pdf in the cv folder, relative to public."""
    found = sorted((ROOT / 'public' / CV_DIR).glob('*[cC][vV].pdf'))
    if len(found) != 1:
        sys.exit(f'Expected one *cv.pdf in public/{CV_DIR}, found {len(found)}.')
    return f'{CV_DIR}/{found[0].name}'


def cv_chunks(pdf, size=1200, overlap=300):
    """CV PDF text as (page, chunk): split at line breaks, with overlap."""
    out = []
    for n, page in enumerate(PdfReader(pdf).pages, 1):
        lines = [x.strip() for x in (page.extract_text() or '').splitlines()]
        cur = []
        for ln in filter(None, lines):
            if cur and len(' '.join(cur + [ln])) > size:
                out.append((n, ' '.join(cur)))
                tail = []
                while cur and len(' '.join([cur[-1]] + tail)) <= overlap:
                    tail.insert(0, cur.pop())
                cur = tail
            cur.append(ln)
        if cur:
            out.append((n, ' '.join(cur)))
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
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


def ini(s):
    """Initials, e.g. 'natural language processing' -> 'nlp'."""
    return ''.join(w[0] for w in re.findall(r'[a-z0-9]+', s)
                   if w not in ('and', 'of'))


def squash(s):
    """Letters and digits only, without a plural s."""
    return re.sub(r'[^a-z0-9]', '', s).rstrip('s')


def same(t, a, ta, aa):
    """Keep an alias that is initials, a spelling variant or very close."""
    x, y = squash(t), squash(a)
    return (ini(t) == y or ini(a) == x or x.startswith(y)
            or y.startswith(x) or cos(ta, aa) >= ALIAS_COS)


def gemini(e, system, prompt, tokens=3000):
    """One Gemini call; returns the answer text."""
    url = ('https://generativelanguage.googleapis.com/v1beta/models/'
           f"{e['GEMINI_MODEL']}:generateContent")
    body = {'systemInstruction': {'parts': [{'text': system}]},
            'contents': [{'role': 'user', 'parts': [{'text': prompt}]}],
            'generationConfig': {'maxOutputTokens': tokens,
                                 'temperature': 0.3}}
    r = requests.post(url, json=body, timeout=120,
                      headers={'x-goog-api-key': e['GEMINI_API_KEY']})
    r.raise_for_status()
    parts = r.json()['candidates'][0]['content']['parts']
    return ''.join(p.get('text', '') for p in parts)


def aliases(e, sb, words):
    """Short forms and synonyms that job ads use for each skill."""
    system = ('For each skill or term, list the abbreviations and common '
              'synonyms that job postings use for it. Reply with one JSON '
              'object only: {"term": ["alias", ...]}. Use [] when none.')
    out = {}
    for i in range(0, len(words), 50):
        r = gemini(e, system, json.dumps(words[i:i + 50]))
        m = re.search(r'\{.*\}', r, re.S)
        try:
            out.update(json.loads(m.group(0)) if m else {})
        except ValueError:
            print('  alias batch skipped (bad JSON)')
    pairs = [(t.lower(), a.lower()) for t, al in out.items() for a in al
             if isinstance(a, str) and len(a) > 1 and a.lower() != t.lower()]
    uniq = sorted({x for p in pairs for x in p})
    vs = dict(zip(uniq, sb.embed(uniq)))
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
    """Sentence text -> float vector, from an existing sents.json.

    Vectors from another model, or a damaged file, are not reused.
    """
    if not sv or sv.get('model') != MODEL:
        return {}
    raw = base64.b64decode(sv['v'])
    n, k = sv['n'], sv['k']
    if n != DIM or len(raw) != n * len(sv['s']):
        return {}
    return {x: [b / k for b in struct.unpack(f'{n}b', raw[i * n:(i + 1) * n])]
            for i, (_, x) in enumerate(sv['s'])}


def vectors(sb, sents, known):
    """Sentence embeddings as base64 int8; only new sentences are embedded."""
    new = [x for _, x in sents if x not in known]
    got = dict(zip(new, sb.embed(new))) if new else {}
    vs = [known.get(x) or got[x] for _, x in sents]
    k = 127 / max(abs(v) for row in vs for v in row)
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


def gen_ts():
    """Write the prompts and languages the Edge Functions import."""
    sys_p = (AI / 'prompt.txt').read_text()
    fit_p = (AI / 'fit.txt').read_text()
    langs = (ROOT / 'src' / 'data' / 'langs.ts').read_text()
    codes = re.search(r"LANGS = '([a-z ]+)'", langs).group(1).split()
    text = ('// Generated by fitanalyser/build.py. Do not edit.\n'
            f'export const SYS = {json.dumps(sys_p)};\n'
            f'export const FIT = {json.dumps(fit_p)};\n'
            f'export const LANGS = {json.dumps(codes)};\n')
    GEN.parent.mkdir(parents=True, exist_ok=True)
    GEN.write_text(text)


class SB:
    """Minimal Supabase client: PostgREST and the embed function."""

    def __init__(self, e):
        self.url = e['SUPABASE_URL'].rstrip('/')
        self.key = e['SUPABASE_SERVICE_KEY']
        self.s = requests.Session()
        self.s.headers['apikey'] = self.key
        if self.key.startswith('eyJ'):  # legacy JWT key
            self.s.headers['Authorization'] = f'Bearer {self.key}'

    def rest(self, method, path, **kw):
        r = self.s.request(method, f'{self.url}/rest/v1/{path}',
                           timeout=60, **kw)
        r.raise_for_status()
        return r

    def embed(self, texts):
        """Vectors from gte-small, four texts per call (CPU limit)."""
        out = []
        for i in range(0, len(texts), 4):
            r = self.s.post(f'{self.url}/functions/v1/embed', timeout=120,
                            headers={'Authorization': f'Bearer {self.key}'},
                            json={'texts': texts[i:i + 4]})
            r.raise_for_status()
            out += r.json()['data']
        return out

    def ids(self):
        rows = self.rest('GET', 'docs?select=id&limit=10000').json()
        return {r['id'] for r in rows}

    def drop(self, ids):
        if ids:
            self.rest('DELETE', 'docs?id=in.(' + ','.join(ids) + ')')

    def upsert(self, rows):
        self.rest('POST', 'docs?on_conflict=id', json=rows,
                  headers={'Prefer': 'resolution=merge-duplicates'})

    def put(self, k, v):
        self.rest('POST', 'meta?on_conflict=k', json=[{'k': k, 'v': v}],
                  headers={'Prefer': 'resolution=merge-duplicates'})

    def reset_cache(self):
        self.rest('DELETE', 'qcache?id=neq.')


def fallback(e, sb, c, docs, ver, meta):
    """Offline index and sentence vectors for the browser."""
    idx, sv = load('index.json'), load('sents.json')
    words = terms(c)
    todo = [w for w in words if w not in set(idx.get('asked', []))]
    low = {w.lower() for w in words}
    groups = [g for g in idx.get('alias', []) if g[0] in low]
    asked = set(words)
    if todo:
        known = {g[0] for g in groups}
        try:
            groups += [g for g in aliases(e, sb, todo) if g[0] not in known]
        except (requests.RequestException, KeyError, IndexError) as err:
            print(f'  aliases skipped ({type(err).__name__}); retry later.')
            asked -= set(todo)
    vs = vectors(sb, sentences(docs), unpack(sv))
    vs.update(model=MODEL, pool='mean')
    save('sents.json', vs)
    save('index.json', {'ver': ver, 'docs': meta, 'terms': words,
                        'alias': groups,
                        'asked': sorted(asked)})
    print(f'{len(todo)} new terms, {len(groups)} alias groups.')


def main():
    gen_ts()
    if '--gen' in sys.argv:
        return
    e, force = env(), '--force' in sys.argv
    c = content()
    docs = chunks(c)
    ver = hashlib.sha256(json.dumps(docs, sort_keys=True).encode()).hexdigest()[:12]
    meta = [{k: d[k] for k in 'tsux'} for d in docs]
    sb = SB(e)
    have = set() if force else sb.ids()
    ids = [d['id'] for d in docs]
    new = [d for d in docs if d['id'] not in have]
    gone = [i for i in sb.ids() if i not in ids]
    vecs = sb.embed([f"{d['t']}: {d['x']}" for d in new])
    sb.upsert([{'id': d['id'], 't': d['t'], 's': d['s'], 'u': d['u'],
                'x': d['x'], 'emb': json.dumps(v)}
               for d, v in zip(new, vecs)])
    sb.drop(gone)
    print(f'{len(docs)} chunks: {len(new)} embedded, {len(gone)} removed.')
    if new or gone or force:
        sb.reset_cache()
        sb.put('ver', ver)
        print('Version', ver, ': cached answers start fresh.')
    if '--fallback' in sys.argv:
        OUT.mkdir(parents=True, exist_ok=True)
        fallback(e, sb, c, docs, ver, meta)


if __name__ == '__main__':
    main()
