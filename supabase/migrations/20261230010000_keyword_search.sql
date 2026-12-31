-- Keyword search for exact terms (skill names) that vector search misses.
alter table docs add column fts tsvector generated always as (to_tsvector('english', t || ' ' || x)) stored;
create index docs_fts on docs using gin (fts);

-- Chunks that hold the question's rare words (words found in at most 3 chunks), best match first.
create function match_kw(q text, n int)
returns table (id text, t text, s text, u text, x text)
language sql stable
set search_path = public, extensions
as $$
  with w as (select lexeme from unnest(to_tsvector('english', q))),
  rare as (
    select s.word from ts_stat('select fts from docs') s
    join w on w.lexeme = s.word
    where s.ndoc <= 3
  ),
  tq as (select to_tsquery('simple', string_agg(quote_literal(word), ' | ')) as v from rare)
  select d.id, d.t, d.s, d.u, d.x
  from docs d, tq
  where tq.v is not null and d.fts @@ tq.v
  order by ts_rank_cd(d.fts, tq.v) desc
  limit n;
$$;

revoke execute on function match_kw from public, anon, authenticated;
