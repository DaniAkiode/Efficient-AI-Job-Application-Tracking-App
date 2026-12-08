-- Stage 2: companies and vacancies.

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.vacancies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  location text not null check (char_length(location) between 1 and 100),
  job_type text not null check (
    job_type in ('full_time', 'part_time', 'temporary', 'contract', 'apprenticeship')
  ),
  salary text check (char_length(salary) between 1 and 100),
  description text not null check (char_length(description) between 1 and 10000),
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  -- The last part of the public web address. Set the first time a vacancy is published.
  slug text unique,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  constraint published_vacancies_have_a_public_page check (
    status = 'draft' or (slug is not null and published_at is not null)
  )
);

create index vacancies_company_id_idx on public.vacancies (company_id);

-- Only the app's server can use these tables. Row level security with no
-- policies, and no access for Supabase's public roles, blocks everyone else.
alter table public.companies enable row level security;
alter table public.vacancies enable row level security;

revoke all on public.companies, public.vacancies from anon, authenticated;
grant select, insert, update, delete on public.companies, public.vacancies to service_role;

-- The one company everything belongs to until accounts are built in Stage 8.
insert into public.companies (id, name)
values ('00000000-0000-4000-8000-000000000001', 'Test Company');
