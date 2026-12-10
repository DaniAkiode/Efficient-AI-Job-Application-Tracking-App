-- Stage 9: limits on how often the public forms can be sent.

-- One row for each thing being limited, such as logins from one internet
-- address. Keys are scrambled by the app first, so no address or email is stored.
create table public.rate_limits (
  key text primary key check (char_length(key) between 1 and 200),
  hits integer not null,
  resets_at timestamptz not null
);

-- Only the app's server can use this table, as in Stage 2.
alter table public.rate_limits enable row level security;

revoke all on public.rate_limits from anon, authenticated;
grant select, insert, update, delete on public.rate_limits to service_role;

-- Counts one more try against a limit, and returns whether it's still allowed.
-- `p_limit` tries are allowed in each `p_seconds`, counted from the first try.
create function public.hit_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as rate_limit (key, hits, resets_at)
  values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits = case when rate_limit.resets_at <= now() then 1 else rate_limit.hits + 1 end,
    resets_at = case
      when rate_limit.resets_at <= now() then excluded.resets_at
      else rate_limit.resets_at
    end
  returning hits into v_hits;

  -- Now and then, clear out limits that have run out, so the table stays small.
  if random() < 0.01 then
    delete from public.rate_limits where resets_at < now();
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke execute on function public.hit_rate_limit from public, anon, authenticated;
grant execute on function public.hit_rate_limit to service_role;
