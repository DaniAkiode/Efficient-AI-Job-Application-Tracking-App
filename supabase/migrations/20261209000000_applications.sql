-- Stage 3: applicants, applications and CV storage.

-- One row for each person who has applied to a company, however many jobs they
-- apply for.
create table public.applicants (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id),
  email text not null check (email = lower(email) and char_length(email) between 3 and 254),
  created_at timestamptz not null default now(),
  unique (company_id, email)
);

-- The name and phone number are kept here, as they were typed. Nobody has proved
-- they own the email address, so a new application must never change an old one.
create table public.applications (
  -- Also the name of the CV's file in storage.
  id uuid primary key,
  vacancy_id uuid not null references public.vacancies (id),
  applicant_id uuid not null references public.applicants (id),
  name text not null check (char_length(name) between 1 and 100),
  phone text check (char_length(phone) between 1 and 30),
  cv_name text not null check (char_length(cv_name) between 1 and 200),
  cv_type text not null check (cv_type in ('pdf', 'docx')),
  created_at timestamptz not null default now(),
  -- Each person can apply once for each job.
  unique (vacancy_id, applicant_id)
);

create index applications_applicant_id_idx on public.applications (applicant_id);

-- Only the app's server can use these tables, as in Stage 2.
alter table public.applicants enable row level security;
alter table public.applications enable row level security;

revoke all on public.applicants, public.applications from anon, authenticated;
grant select, insert, update, delete on public.applicants, public.applications to service_role;

-- Saves an application and its applicant together, so there is never one without
-- the other. Returns 'saved', 'duplicate' or 'closed'.
create function public.submit_application(
  p_id uuid,
  p_slug text,
  p_email text,
  p_name text,
  p_phone text,
  p_cv_name text,
  p_cv_type text
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_vacancy public.vacancies;
  v_applicant_id uuid;
begin
  -- The lock stops the vacancy being closed part-way through.
  select * into v_vacancy
  from public.vacancies
  where slug = p_slug and status = 'published'
  for share;

  if not found then
    return 'closed';
  end if;

  insert into public.applicants (company_id, email)
  values (v_vacancy.company_id, p_email)
  on conflict (company_id, email) do update set email = excluded.email
  returning id into v_applicant_id;

  insert into public.applications (id, vacancy_id, applicant_id, name, phone, cv_name, cv_type)
  values (p_id, v_vacancy.id, v_applicant_id, p_name, p_phone, p_cv_name, p_cv_type)
  on conflict (vacancy_id, applicant_id) do nothing;

  if not found then
    return 'duplicate';
  end if;

  return 'saved';
end;
$$;

revoke execute on function public.submit_application from public, anon, authenticated;
grant execute on function public.submit_application to service_role;

-- A private place for CVs: PDF or Word files of up to 4 MB. With no storage
-- policies, only the app's server can open them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cvs',
  'cvs',
  false,
  4194304,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
);
