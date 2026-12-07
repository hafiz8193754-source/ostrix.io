-- Hide test and placeholder doctors from the public directory.
-- Does not delete or update any doctor row. Apply by hand before relying on
-- the database filter; the app also filters these out.

create or replace view public.public_doctors
with (security_invoker = false, security_barrier = true) as
select
  id,
  full_name,
  specialization,
  sub_specialization,
  qualifications,
  experience_years,
  clinic_name,
  city,
  country,
  consultation_fee_pkr,
  accepts_online,
  accepts_walk_in,
  bio,
  avatar_url,
  profile_photo_url,
  pmdc_number,
  languages,
  rating,
  is_active,
  pmdc_verified,
  registration_status,
  accepting_new_patients,
  last_seen_at,
  manual_status_override,
  override_expires_at,
  availability_status,
  is_online
from public.doctors
where pmdc_verified = true
  and is_active = true
  and registration_status = 'verified'
  and full_name !~* '(\mtest\M|\msample\M|\mplaceholder\M|\mfake\M|ostrix qa)'
  and coalesce(bio, '') !~* '(not a real doctor|let me in|test doctor|sample bio|placeholder)'
  and lower(replace(pmdc_number, ' ', '')) not in ('12345-p', '99999-t');

revoke all on table public.public_doctors from public, anon, authenticated;
grant select on table public.public_doctors to anon, authenticated;
