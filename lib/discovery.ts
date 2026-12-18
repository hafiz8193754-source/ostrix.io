import { SPECIALIZATIONS } from "@/components/doctor/registration/types";

// Discovery entry points on the homepage. Every `specialty` is a value the
// database and registration form already support (SPECIALIZATIONS), so a tile
// can never link to a filter that does not exist.

export type SpecialtyKey = (typeof SPECIALIZATIONS)[number][0];

export const SPECIALTY_KEYS: readonly string[] = SPECIALIZATIONS.map(([key]) => key);

export function isSpecialtyKey(value: unknown): value is SpecialtyKey {
  return typeof value === "string" && SPECIALTY_KEYS.includes(value);
}

export type SpecialtyTile = { specialty: SpecialtyKey; title: string; hint: string; icon: string };

export const SPECIALTY_TILES: SpecialtyTile[] = [
  { specialty: "general_physician", title: "General Physician", hint: "Everyday illness", icon: "stethoscope" },
  { specialty: "dermatologist", title: "Skin Specialist", hint: "Skin, hair and nails", icon: "sparkles" },
  { specialty: "gynecologist", title: "Gynecologist", hint: "Women's health", icon: "flower" },
  { specialty: "pediatrician", title: "Child Specialist", hint: "Babies and children", icon: "baby" },
  { specialty: "psychiatrist", title: "Psychiatrist", hint: "Mental health", icon: "brain" },
  { specialty: "ent", title: "ENT Specialist", hint: "Ear, nose and throat", icon: "ear" },
  { specialty: "endocrinologist", title: "Diabetes and Hormones", hint: "Endocrinologist", icon: "droplet" },
  { specialty: "gastroenterologist", title: "Stomach and Digestion", hint: "Gastroenterologist", icon: "pill" },
];

export type ConditionTile = { title: string; specialty: SpecialtyKey; icon: string };

export const CONDITION_TILES: ConditionTile[] = [
  { title: "Fever and flu", specialty: "general_physician", icon: "thermometer" },
  { title: "Cough and cold", specialty: "general_physician", icon: "wind" },
  { title: "Stomach problems", specialty: "gastroenterologist", icon: "pill" },
  { title: "Skin and allergy", specialty: "dermatologist", icon: "sparkles" },
  { title: "Blood pressure", specialty: "general_physician", icon: "heartpulse" },
  { title: "Diabetes", specialty: "endocrinologist", icon: "droplet" },
  { title: "Women's health", specialty: "gynecologist", icon: "flower" },
  { title: "Anxiety and stress", specialty: "psychiatrist", icon: "brain" },
];

export function doctorsHref(specialty: SpecialtyKey): string {
  return `/doctors?specialty=${encodeURIComponent(specialty)}`;
}

// Accepts the new ?specialty= and the older ?specialization= parameter.
export function parseSpecialtyParam(params: { specialty?: unknown; specialization?: unknown } | undefined): SpecialtyKey | "" {
  for (const v of [params?.specialty, params?.specialization]) {
    const value = Array.isArray(v) ? v[0] : v;
    if (isSpecialtyKey(value)) return value;
  }
  return "";
}

export function parseQueryParam(value: unknown): string {
  const v = Array.isArray(value) ? value[0] : value;
  return typeof v === "string" ? v.trim().slice(0, 80) : "";
}

type SearchableDoctor = { full_name: string; city: string; clinic_name?: string | null; specialization: string; sub_specialization?: string | null };

// One search box: matches name, specialty (label or key), city, clinic.
export function doctorMatchesQuery(d: SearchableDoctor, query: string): boolean {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  const label = SPECIALIZATIONS.find(([key]) => key === d.specialization)?.[1] ?? "";
  const haystack = [d.full_name, d.city, d.clinic_name, d.specialization.replace(/_/g, " "), label, d.sub_specialization]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return term.split(/\s+/).every((word) => haystack.includes(word));
}
