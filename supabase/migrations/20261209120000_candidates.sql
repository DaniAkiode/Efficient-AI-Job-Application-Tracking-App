-- Stage 4: candidates added by employers, and deleting candidates.

-- How each application arrived: through the public job page, or added by the employer.
alter table public.applications
  add column source text not null default 'online' check (source in ('online', 'employer'));

-- Deleting an applicant deletes all of their applications with them.
alter table public.applications
  drop constraint applications_applicant_id_fkey,
  add constraint applications_applicant_id_fkey
    foreign key (applicant_id) references public.applicants (id) on delete cascade;

-- Saves an application and its applicant together, for the two functions below.
-- Returns 'saved', or 'duplicate' if this person has already applied for the job.
create function public.save_application(
  p_vacancy public.vacancies,
  p_source text,
  p_id uuid,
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
  v_applicant_id uuid;
begin
  insert into public.applicants (company_id, email)
  values (p_vacancy.company_id, p_email)
  on conflict (company_id, email) do update set email = excluded.email
  returning id into v_applicant_id;

  insert into public.applications (id, vacancy_id, applicant_id, name, phone, cv_name, cv_type, source)
  values (p_id, p_vacancy.id, v_applicant_id, p_name, p_phone, p_cv_name, p_cv_type, p_source)
  on conflict (vacancy_id, applicant_id) do nothing;

  if not found then
    return 'duplicate';
  end if;

  return 'saved';
end;
$$;

-- Applying through a public job page. Returns 'saved', 'duplicate' or 'closed'.
create or replace function public.submit_application(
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
begin
  -- The lock stops the vacancy being closed part-way through.
  select * into v_vacancy
  from public.vacancies
  where slug = p_slug and status = 'published'
  for share;

  if not found then
    return 'closed';
  end if;

  return public.save_application(v_vacancy, 'online', p_id, p_email, p_name, p_phone, p_cv_name, p_cv_type);
end;
$$;

-- An employer adding someone to one of their own vacancies, open or closed.
-- Returns 'saved', 'duplicate' or 'not_found'.
create function public.add_candidate(
  p_company_id uuid,
  p_vacancy_id uuid,
  p_id uuid,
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
begin
  select * into v_vacancy
  from public.vacancies
  where id = p_vacancy_id and company_id = p_company_id and status <> 'draft'
  for share;

  if not found then
    return 'not_found';
  end if;

  return public.save_application(v_vacancy, 'employer', p_id, p_email, p_name, p_phone, p_cv_name, p_cv_type);
end;
$$;

revoke execute on function public.save_application, public.submit_application, public.add_candidate
  from public, anon, authenticated;
grant execute on function public.save_application, public.submit_application, public.add_candidate
  to service_role;
