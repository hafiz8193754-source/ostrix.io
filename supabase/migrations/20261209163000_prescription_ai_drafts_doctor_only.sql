-- The raw AI prescription draft is for the assigned doctor ONLY.
-- * Drafts were already doctor-only (patients can read a prescription row
--   only once it is approved). But an approved row still carried the raw AI
--   JSON in ai_generated_prescription / warnings / drug_interactions, which a
--   patient could read through the API.
-- * On approval the AI draft now moves to prescription_ai_drafts, readable
--   only by the doctor who owns the prescription (no patient, no admin), and
--   the approved row keeps only the doctor-signed content.

create table if not exists public.prescription_ai_drafts (
  prescription_id uuid primary key references public.prescriptions(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  ai_generated_prescription jsonb not null default '{}'::jsonb,
  warnings text[] not null default '{}',
  drug_interactions text[] not null default '{}',
  archived_at timestamptz not null default now()
);

alter table public.prescription_ai_drafts enable row level security;
revoke all on public.prescription_ai_drafts from anon;

drop policy if exists "Assigned doctor reads own AI drafts" on public.prescription_ai_drafts;
create policy "Assigned doctor reads own AI drafts" on public.prescription_ai_drafts for select to authenticated
  using (public.is_own_doctor(doctor_id));
-- No insert/update/delete policies: only the trigger below (security definer) writes here.

create or replace function public.prescriptions_archive_ai_draft()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    if new.ai_generated_prescription is not null and new.ai_generated_prescription <> '{}'::jsonb then
      insert into public.prescription_ai_drafts (prescription_id, doctor_id, ai_generated_prescription, warnings, drug_interactions)
      values (new.id, new.doctor_id, new.ai_generated_prescription, coalesce(new.warnings, '{}'), coalesce(new.drug_interactions, '{}'))
      on conflict (prescription_id) do update
        set ai_generated_prescription = excluded.ai_generated_prescription,
            warnings = excluded.warnings,
            drug_interactions = excluded.drug_interactions,
            archived_at = now();
    end if;
    new.ai_generated_prescription := '{}'::jsonb;
    new.warnings := '{}';
    new.drug_interactions := '{}';
  end if;
  return new;
end;
$$;
revoke all on function public.prescriptions_archive_ai_draft() from public, anon, authenticated;

-- Runs before prescriptions_lock_signed (alphabetical: "a" < "l").
drop trigger if exists prescriptions_archive_ai_draft on public.prescriptions;
create trigger prescriptions_archive_ai_draft
  before update on public.prescriptions
  for each row execute function public.prescriptions_archive_ai_draft();

-- Backfill: already signed/superseded rows move their AI draft to the doctor-only table.
insert into public.prescription_ai_drafts (prescription_id, doctor_id, ai_generated_prescription, warnings, drug_interactions)
select id, doctor_id, ai_generated_prescription, coalesce(warnings, '{}'), coalesce(drug_interactions, '{}')
from public.prescriptions
where status in ('approved', 'superseded') and ai_generated_prescription <> '{}'::jsonb
on conflict (prescription_id) do nothing;

update public.prescriptions
set ai_generated_prescription = '{}'::jsonb, warnings = '{}', drug_interactions = '{}'
where status in ('approved', 'superseded')
  and (ai_generated_prescription <> '{}'::jsonb or warnings <> '{}' or drug_interactions <> '{}');

-- Intake form: the patient and the assigned doctor only (no admin read).
drop policy if exists "Intake parties read" on public.appointment_intakes;
create policy "Intake parties read" on public.appointment_intakes for select to authenticated
  using (public.is_own_patient(patient_id) or public.is_own_doctor(doctor_id));
drop function if exists public.is_platform_admin();
