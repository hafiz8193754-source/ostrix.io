-- Close the last gap: a patient must never read the AI's interaction /
-- contraindication notes (or any other doctor-only content) from the database.
--
-- Signed prescriptions are hash-locked, so their content is NOT rewritten
-- (no data is lost, /verify integrity checks stay valid). Instead patients lose
-- direct read access to public.prescriptions and read signed prescriptions only
-- through public.patient_prescriptions, which returns the doctor-signed content
-- with the AI-only keys removed. Doctors keep their own read policy.

create or replace view public.patient_prescriptions
with (security_invoker = false, security_barrier = true) as
select
  pr.id,
  pr.consultation_id,
  pr.doctor_id,
  pr.patient_id,
  pr.status,
  (pr.final_prescription - 'drug_interaction_warnings' - 'contraindication_flags' - 'information_to_ask') as final_prescription,
  pr.doctor_signed_at,
  pr.doctor_pmdc_number,
  pr.pdf_url,
  pr.created_at,
  pr.updated_at,
  pr.version,
  pr.verify_code,
  pr.signed_doctor_name,
  pr.signed_doctor_specialty,
  pr.signed_pmdc_number,
  pr.signature_path,
  pr.content_hash,
  pr.superseded_by
from public.prescriptions pr
where pr.status = 'approved'
  and pr.patient_id in (select p.id from public.patients p where p.user_id = (select auth.uid()));

revoke all on public.patient_prescriptions from public, anon;
grant select on public.patient_prescriptions to authenticated;

-- Patients no longer read the base table (it holds AI draft/notes columns).
drop policy if exists "Patients read signed prescriptions" on public.prescriptions;
