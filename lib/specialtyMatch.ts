// Pure helpers for matching a patient's message to doctors: specialty
// normalisation (label / alias / key -> key) and doctor-name search that is
// case-, accent- and spelling-tolerant. No database access here, so it is easy to test.
import { SPECIALIZATIONS } from "@/components/doctor/registration/types";

export type SpecialtyKeyString = (typeof SPECIALIZATIONS)[number][0];

function squash(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
    .trim();
}

const ALIASES: Record<string, SpecialtyKeyString> = {
  gp: "general_physician",
  "general practitioner": "general_physician",
  "general doctor": "general_physician",
  physician: "general_physician",
  "family doctor": "general_physician",
  "orthopedic surgeon": "orthopedic",
  orthopaedic: "orthopedic",
  ortho: "orthopedic",
  "eye specialist": "ophthalmologist",
  eye: "ophthalmologist",
  "child specialist": "pediatrician",
  paediatrician: "pediatrician",
  "skin specialist": "dermatologist",
  skin: "dermatologist",
  "ent specialist": "ent",
  gynaecologist: "gynecologist",
  "heart specialist": "cardiologist",
};

const LOOKUP = new Map<string, SpecialtyKeyString>();
for (const [key, label] of SPECIALIZATIONS) {
  LOOKUP.set(squash(key), key);
  LOOKUP.set(squash(label), key);
}
for (const [alias, key] of Object.entries(ALIASES)) LOOKUP.set(squash(alias), key);

/** "General Physician", "general_physician", "GP" -> "general_physician". Unknown input -> null. */
export function normalizeSpecialization(input: unknown): SpecialtyKeyString | null {
  if (typeof input !== "string") return null;
  return LOOKUP.get(squash(input)) ?? null;
}

export function specialtyLabel(key: string): string {
  return SPECIALIZATIONS.find(([k]) => k === key)?.[1] ?? "General Physician";
}

// ---------- Name search ----------

const TITLES = new Set(["dr", "doctor", "doc", "prof", "professor", "mr", "mrs", "ms", "miss"]);

// Words that carry no name information in a "find a doctor" message (English + Roman Urdu).
const FILLER = new Set(
  (
    "find show search look looking get see book appointment appoint consult consultation visit need want please plz pls " +
    "me my i a an the for with to of in at on is are am can could would like some any one doctor doctors doc dr " +
    "mujhe mjhe muje hai hain ho ka ki ke ko se mein me main par pe wali wala walay wale chahiye chahiye chahye " +
    "dhundo dhoondo dhoondh dhundna dikhao dikha batao bata do dena karo kar kijiye krdo milna milao milay " +
    "online lahore karachi islamabad rawalpindi faisalabad multan peshawar pakistan general physician specialist"
  ).split(" ")
);

function tokens(s: string): string[] {
  return squash(s).split(" ").filter(Boolean);
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length === b.length) {
      i++;
      j++;
    } else if (a.length > b.length) i++;
    else j++;
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function tokenMatches(nameToken: string, textToken: string): boolean {
  if (nameToken === textToken) return true;
  // Tolerate one typo (e.g. "ifra" / "ifrah", "ashraf" / "asharaf") only on longer tokens.
  return nameToken.length >= 5 && textToken.length >= 4 && editDistanceAtMostOne(nameToken, textToken);
}

export interface NameCandidate {
  id: string;
  full_name: string;
}

export interface NameSearch {
  /** Doctors whose name appears in the message, best match first. */
  matches: NameCandidate[];
  /** True when the message is only a name search ("Dr Ifrah Ashraf", "find doctor ifrah"), with no symptoms. */
  nameOnly: boolean;
}

/** Finds doctors named in a free-text message. "Dr Ifrah", "ifra ashraf", "Ifrah Ashraf se appointment" all match. */
export function findNamedDoctors(text: string, doctors: NameCandidate[]): NameSearch {
  const textTokens = tokens(text);
  const scored: { doc: NameCandidate; score: number; used: Set<number> }[] = [];
  for (const doc of doctors) {
    const nameTokens = tokens(doc.full_name).filter((t) => !TITLES.has(t));
    const used = new Set<number>();
    let score = 0;
    for (const nt of nameTokens) {
      const idx = textTokens.findIndex((tt, i) => !used.has(i) && !TITLES.has(tt) && tokenMatches(nt, tt) && (nt.length >= 4 || tt === nt));
      if (idx >= 0) {
        used.add(idx);
        score += 1;
      }
    }
    // A full name, or one distinctive name token (4+ letters), is enough.
    const matchedDistinctive = [...used].some((i) => textTokens[i].length >= 4);
    if (score > 0 && (score === nameTokens.length || matchedDistinctive)) scored.push({ doc, score, used });
  }
  scored.sort((a, b) => b.score - a.score);
  if (!scored.length) return { matches: [], nameOnly: false };
  const usedAll = new Set<number>();
  for (const s of scored) s.used.forEach((i) => usedAll.add(i));
  const leftover = textTokens.filter((t, i) => !usedAll.has(i) && !TITLES.has(t) && !FILLER.has(t));
  return { matches: scored.map((s) => s.doc), nameOnly: leftover.length === 0 };
}
