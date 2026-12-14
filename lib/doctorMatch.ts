import type { SupabaseClient } from "@supabase/supabase-js";

import { searchDoctors } from "@/lib/clinical";
import { findNamedDoctors, normalizeSpecialization } from "@/lib/specialtyMatch";
import type { DoctorWithPresence } from "@/types";

export const GENERAL_PHYSICIAN_KEY = "general_physician";
const MAX_RESULTS = 5;

export interface DoctorMatch {
  doctors: DoctorWithPresence[];
  /** The specialty key the doctors were actually found under (may be the general_physician fallback). */
  matched_specialty: string;
  /** Doctors named in the patient's message, shown first. */
  named: DoctorWithPresence[];
  /** The message was only a doctor's name, with no symptoms. */
  name_only: boolean;
}

/** Verified public doctors whose name appears in the message. Reads the same public_doctors view as /doctors. */
export async function findDoctorsNamedIn(db: SupabaseClient, text: string): Promise<{ ids: string[]; nameOnly: boolean }> {
  const { data, error } = await db.from("public_doctors").select("id, full_name").limit(200);
  if (error || !data) return { ids: [], nameOnly: false };
  const { matches, nameOnly } = findNamedDoctors(text, data as { id: string; full_name: string }[]);
  return { ids: matches.map((m) => m.id), nameOnly };
}

/**
 * Doctors for a patient message: anyone named in it first, then verified doctors of the
 * recommended specialty (label or key both accepted), then General Physicians as the fallback.
 * Everything comes from public_doctors, so unverified doctors can never appear.
 */
export async function matchDoctorsForMessage(
  db: SupabaseClient,
  opts: { text: string; specialization: string; city?: string; nameSearch?: { ids: string[]; nameOnly: boolean } }
): Promise<DoctorMatch> {
  const specialty = normalizeSpecialization(opts.specialization) ?? GENERAL_PHYSICIAN_KEY;
  const { ids, nameOnly } = opts.nameSearch ?? (await findDoctorsNamedIn(db, opts.text));
  const named = ids.length ? await searchDoctors(db, { ids }) : [];

  let matched = specialty;
  let found = await searchDoctors(db, { specialization: specialty, city: opts.city });
  if (!found.length && opts.city) found = await searchDoctors(db, { specialization: specialty });
  if (!found.length && specialty !== GENERAL_PHYSICIAN_KEY) {
    matched = GENERAL_PHYSICIAN_KEY;
    found = await searchDoctors(db, { specialization: GENERAL_PHYSICIAN_KEY, city: opts.city });
    if (!found.length && opts.city) found = await searchDoctors(db, { specialization: GENERAL_PHYSICIAN_KEY });
  }

  const seen = new Set<string>();
  const doctors = [...named, ...found].filter((d) => (seen.has(d.id) ? false : (seen.add(d.id), true))).slice(0, MAX_RESULTS);
  return { doctors, matched_specialty: matched, named, name_only: nameOnly && named.length > 0 };
}
