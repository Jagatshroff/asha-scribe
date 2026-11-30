-- Shared attempt counters (finding F-02). The previous limiter lived in each
-- server process's memory, so N app instances allowed N times the attempts.
-- Counters now live here: one atomic upsert per hit, shared by every
-- instance. Keys are stored as SHA-256 hashes, so no email or IP address is
-- kept in this table. asha_app has no table access, only the two functions.
set search_path = public, extensions, pg_temp;

create table rate_limits (
  key_hash     bytea primary key,
  window_start timestamptz not null,
  hits         integer not null check (hits > 0)
);
alter table rate_limits enable row level security;
alter table rate_limits force row level security;

-- Records one hit for p_key. Returns 0 when allowed, otherwise the seconds
-- until the window ends.
create function rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer) returns integer
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_hash bytea := digest(p_key, 'sha256');
  v_window interval := make_interval(secs => p_window_seconds);
  v_hits integer;
  v_start timestamptz;
begin
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'invalid_limit' using errcode = '22023';
  end if;
  insert into rate_limits as r (key_hash, window_start, hits)
  values (v_hash, now(), 1)
  on conflict (key_hash) do update set
    hits = case when r.window_start <= now() - v_window then 1 else r.hits + 1 end,
    window_start = case when r.window_start <= now() - v_window then now() else r.window_start end
  returning hits, window_start into v_hits, v_start;

  -- Occasional cleanup of long-expired rows.
  if random() < 0.01 then
    delete from rate_limits where window_start < now() - interval '1 day';
  end if;

  if v_hits > p_limit then
    return greatest(1, ceil(extract(epoch from (v_start + v_window - now())))::integer);
  end if;
  return 0;
end
$$;

create function rate_limit_reset(p_key text) returns void
language sql volatile security definer set search_path = public, extensions, pg_temp as $$
  delete from rate_limits where key_hash = digest(p_key, 'sha256')
$$;

revoke all on table rate_limits from public;
revoke all on function rate_limit_hit(text, integer, integer), rate_limit_reset(text) from public;
grant execute on function rate_limit_hit(text, integer, integer), rate_limit_reset(text) to asha_app;

-- Defence in depth: pin search_path on the one function that lacked it.
alter function touch_updated_at() set search_path = public, extensions, pg_temp;
