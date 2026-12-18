-- Structured pre-visit intake the patient fills during/after booking.
-- One row per appointment. Readable ONLY by that patient and the assigned
-- doctor (no admin access). Only the patient writes it, and only while the visit is open.
-- It feeds the doctor's "Generate AI prescription draft" button.

create table if not exists public.appointment_intakes (
  appointment_id uuid primary key references public.appointments(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  age integer check (age between 0 and 120),
  gender text check (gender in ('male', 'female', 'other')),
  weight_kg numeric(5,1) check (weight_kg > 0 and weight_kg < 400),
  main_symptoms text not null check (char_length(main_symptoms) between 1 and 2000),
  duration text check (char_length(duration) <= 200),
  severity smallint check (severity between 1 and 10),
  existing_conditions text check (char_length(existing_conditions) <= 2000),
  allergies text check (char_length(allergies) <= 1000),
  current_medicines text check (char_length(current_medicines) <= 2000),
  additional_notes text check (char_length(additional_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointment_intakes_doctor on public.appointment_intakes (doctor_id);
create index if not exists idx_appointment_intakes_patient on public.appointment_intakes (patient_id);

-- patient_id / doctor_id always come from the appointment, never from the client.
create or replace function public.appointment_intakes_sync_parties()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  a record;
begin
  select patient_id, doctor_id into a from public.appointments where id = new.appointment_id;
  if not found then
    raise exception 'appointment not found';
  end if;
  new.patient_id := a.patient_id;
  new.doctor_id := a.doctor_id;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.appointment_intakes_sync_parties() from public, anon, authenticated;

drop trigger if exists appointment_intakes_sync_parties on public.appointment_intakes;
create trigger appointment_intakes_sync_parties
  before insert or update on public.appointment_intakes
  for each row execute function public.appointment_intakes_sync_parties();

-- The signed-in patient owns this appointment and it is still open.
create or replace function public.patient_can_edit_intake(appointment uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.appointments a
    join public.patients p on p.id = a.patient_id
    where a.id = appointment
      and p.user_id = (select auth.uid())
      and a.status in ('pending', 'confirmed', 'in_progress')
  );
$$;
revoke all on function public.patient_can_edit_intake(uuid) from public, anon;
grant execute on function public.patient_can_edit_intake(uuid) to authenticated;

alter table public.appointment_intakes enable row level security;
revoke all on public.appointment_intakes from anon;

drop policy if exists "Intake parties read" on public.appointment_intakes;
create policy "Intake parties read" on public.appointment_intakes for select to authenticated
  using (public.is_own_patient(patient_id) or public.is_own_doctor(doctor_id));

drop policy if exists "Patients add own intake" on public.appointment_intakes;
create policy "Patients add own intake" on public.appointment_intakes for insert to authenticated
  with check (public.patient_can_edit_intake(appointment_id));

drop policy if exists "Patients edit own intake" on public.appointment_intakes;
create policy "Patients edit own intake" on public.appointment_intakes for update to authenticated
  using (public.patient_can_edit_intake(appointment_id))
  with check (public.patient_can_edit_intake(appointment_id));
