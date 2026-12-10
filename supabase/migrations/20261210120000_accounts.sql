-- Stage 7: employer accounts.

-- Each person who can log in, and the company they work for. Supabase keeps
-- their email address and password in its own auth.users table. One company can
-- have several users, so teams can be added later.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index users_company_id_idx on public.users (company_id);

-- Only the app's server can use this table, as in Stage 2.
alter table public.users enable row level security;

revoke all on public.users from anon, authenticated;
grant select, insert, update, delete on public.users to service_role;

-- Gives everyone who signs up a new company of their own, named in the sign-up
-- form. This runs in the same step as the sign-up, so there is never a user
-- without a company.
create function public.create_company_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_company_id uuid;
begin
  v_name := left(trim(coalesce(new.raw_user_meta_data ->> 'company_name', '')), 100);
  if v_name = '' then
    v_name := 'My company';
  end if;

  insert into public.companies (name)
  values (v_name)
  returning id into v_company_id;

  insert into public.users (id, company_id)
  values (new.id, v_company_id);

  return new;
end;
$$;

revoke execute on function public.create_company_for_new_user from public, anon, authenticated;

create trigger create_company_for_new_user
  after insert on auth.users
  for each row execute function public.create_company_for_new_user();
