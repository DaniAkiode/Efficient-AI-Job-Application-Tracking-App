-- Stage 5: the hiring pipeline.

-- The six columns of the board, in order.
create domain public.pipeline_stage as text check (
  value in ('applied', 'screening', 'interview', 'offer', 'hired', 'rejected')
);

-- Where each application is now, and when it got there. Everyone starts at Applied.
alter table public.applications
  add column stage public.pipeline_stage not null default 'applied',
  add column stage_changed_at timestamptz not null default now();

update public.applications set stage_changed_at = created_at;

-- Every move, for the candidate's history. Deleting an application deletes its moves.
create table public.stage_changes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  from_stage public.pipeline_stage not null,
  to_stage public.pipeline_stage not null,
  created_at timestamptz not null default now()
);

create index stage_changes_application_id_idx on public.stage_changes (application_id);

-- Only the app's server can use this table, as in Stage 2.
alter table public.stage_changes enable row level security;

revoke all on public.stage_changes from anon, authenticated;
grant select, insert, update, delete on public.stage_changes to service_role;

-- Moves an application to another stage and records the move, together, if it
-- belongs to the company given. Returns 'moved', 'unchanged' or 'not_found'.
create function public.move_application(
  p_company_id uuid,
  p_application_id uuid,
  p_stage public.pipeline_stage
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_from public.pipeline_stage;
begin
  -- The lock makes two moves at once happen one after the other, so the history
  -- always matches.
  select application.stage into v_from
  from public.applications application
  join public.applicants applicant on applicant.id = application.applicant_id
  where application.id = p_application_id and applicant.company_id = p_company_id
  for update of application;

  if not found then
    return 'not_found';
  end if;

  if v_from = p_stage then
    return 'unchanged';
  end if;

  update public.applications
  set stage = p_stage, stage_changed_at = now()
  where id = p_application_id;

  insert into public.stage_changes (application_id, from_stage, to_stage)
  values (p_application_id, v_from, p_stage);

  return 'moved';
end;
$$;

revoke execute on function public.move_application from public, anon, authenticated;
grant execute on function public.move_application to service_role;
