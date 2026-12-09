-- Stage 6: the dashboard.

-- How many applications each of a company's vacancies has at each stage. The
-- database does the counting, so the numbers stay right however many there are.
create function public.count_applications(p_company_id uuid)
returns table (vacancy_id uuid, stage public.pipeline_stage, total integer)
language sql
stable
set search_path = ''
as $$
  select application.vacancy_id, application.stage, count(*)::integer
  from public.applications application
  join public.vacancies vacancy on vacancy.id = application.vacancy_id
  where vacancy.company_id = p_company_id
  group by application.vacancy_id, application.stage;
$$;

revoke execute on function public.count_applications from public, anon, authenticated;
grant execute on function public.count_applications to service_role;
