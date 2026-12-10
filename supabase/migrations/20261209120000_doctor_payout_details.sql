-- Payout bank details for doctor registration. Kept off public.doctors and
-- public.public_doctors so the public doctor API cannot return them.
-- Apply this in the Supabase SQL editor before the short registration form
-- is deployed. Do not run it from the app.

create table if not exists public.doctor_payout_details (
  doctor_id uuid primary key references public.doctors(id) on delete cascade,
  account_holder_name text not null,
  bank_name text not null,
  account_number text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.doctor_payout_details enable row level security;

revoke all on table public.doctor_payout_details from public, anon;
grant select, insert, update on table public.doctor_payout_details to authenticated;
grant all on table public.doctor_payout_details to service_role;

drop policy if exists "Doctors read own payout details" on public.doctor_payout_details;
create policy "Doctors read own payout details"
  on public.doctor_payout_details
  for select
  to authenticated
  using (
    doctor_id in (
      select id from public.doctors where user_id = (select auth.uid())
    )
  );

drop policy if exists "Doctors insert own payout details" on public.doctor_payout_details;
create policy "Doctors insert own payout details"
  on public.doctor_payout_details
  for insert
  to authenticated
  with check (
    doctor_id in (
      select id from public.doctors where user_id = (select auth.uid())
    )
  );

drop policy if exists "Doctors update own payout details" on public.doctor_payout_details;
create policy "Doctors update own payout details"
  on public.doctor_payout_details
  for update
  to authenticated
  using (
    doctor_id in (
      select id from public.doctors where user_id = (select auth.uid())
    )
  )
  with check (
    doctor_id in (
      select id from public.doctors where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins read payout details" on public.doctor_payout_details;
create policy "Admins read payout details"
  on public.doctor_payout_details
  for select
  to authenticated
  using ((select auth.uid()) in (select user_id from public.platform_admins));
