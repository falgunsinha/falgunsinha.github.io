-- Assistant data: profile chunks, answer cache, translation cache, key/value meta, rate-limit hits.
-- Only the service role (Edge Functions, build script) touches these: RLS is on and no policy is added.
create extension if not exists vector with schema extensions;

create table docs (
  id text primary key,
  t text not null,
  s text not null,
  u text not null,
  x text not null,
  emb extensions.vector(384) not null
);
create index docs_emb on docs using hnsw (emb extensions.vector_cosine_ops);

create table qcache (
  ns text not null,
  id text not null,
  emb extensions.vector(384) not null,
  a text not null,
  src jsonb not null,
  at timestamptz not null default now(),
  primary key (ns, id)
);
create index qcache_emb on qcache using hnsw (emb extensions.vector_cosine_ops);

create table meta (
  k text primary key,
  v text not null
);

create table tr (
  lang text not null,
  k text not null,
  v text not null,
  primary key (lang, k)
);

create table hits (
  vh text not null,
  at timestamptz not null default now()
);
create index hits_vh on hits (vh, at);

alter table docs enable row level security;
alter table qcache enable row level security;
alter table meta enable row level security;
alter table tr enable row level security;
alter table hits enable row level security;

-- Nearest profile chunks to a question vector.
create function match_docs(q extensions.vector(384), n int)
returns table (id text, t text, s text, u text, x text)
language sql stable
set search_path = public, extensions
as $$
  select id, t, s, u, x from docs order by emb <=> q limit n;
$$;

-- Closest cached answer in a namespace (cosine similarity at least `minscore`, younger than `maxage`).
create function match_cache(q extensions.vector(384), nsp text, minscore float, maxage interval default '30 days')
returns table (id text, a text, src jsonb)
language sql stable
set search_path = public, extensions
as $$
  select id, a, src from qcache
  where ns = nsp and at > now() - maxage and 1 - (emb <=> q) >= minscore
  order by emb <=> q limit 1;
$$;

revoke execute on function match_docs, match_cache from public, anon, authenticated;
