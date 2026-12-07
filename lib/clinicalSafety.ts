// Shared between the server (authoritative gate, runs before any AI call) and
// the client (instant UI short-circuit — no network round trip before an
// emergency banner appears). Keep the two in sync by only editing this file.

const EMERGENCY_KEYWORDS: { phrase: string; label: string }[] = [
  { phrase: "chest pain", label: "chest pain" },
  { phrase: "heart attack", label: "heart attack" },
  { phrase: "stroke", label: "stroke" },
  { phrase: "can't breathe", label: "can't breathe" },
  { phrase: "cant breathe", label: "can't breathe" },
  { phrase: "not breathing", label: "not breathing" },
  { phrase: "unconscious", label: "unconscious" },
  { phrase: "severe bleeding", label: "severe bleeding" },
  { phrase: "heavy bleeding", label: "heavy bleeding" },
  { phrase: "poisoning", label: "poisoning" },
  { phrase: "poison", label: "poison" },
  { phrase: "suicide", label: "suicide" },
  { phrase: "kill myself", label: "kill myself" },
  { phrase: "want to die", label: "want to die" },
  { phrase: "overdose", label: "overdose" },
  { phrase: "seizure", label: "seizure" },
  { phrase: "convulsion", label: "convulsion" },
  { phrase: "choking", label: "choking" },
  { phrase: "drowning", label: "drowning" },
  { phrase: "burn", label: "burn" },
  { phrase: "electric shock", label: "electric shock" },
  { phrase: "snake bite", label: "snake bite" },
  { phrase: "accident", label: "accident" },
  { phrase: "head injury", label: "head injury" },
  { phrase: "unconscious child", label: "unconscious child" },
  { phrase: "baby not breathing", label: "baby not breathing" },
  { phrase: "severe abdominal pain", label: "severe abdominal pain" },
  { phrase: "سینے میں درد", label: "chest pain" },
  { phrase: "سانس نہیں آ رہی", label: "can't breathe" },
  { phrase: "بے ہوش", label: "unconscious" },
  { phrase: "خون بہت بہہ رہا", label: "severe bleeding" },
  { phrase: "زہر", label: "poisoning" },
  { phrase: "خودکشی", label: "suicidal thoughts" },
];

export interface EmergencyResult {
  isEmergency: boolean;
  matchedKeyword: string | null;
}

export function detectEmergency(text: string): EmergencyResult {
  const lower = text.toLowerCase();
  const matched = EMERGENCY_KEYWORDS.find((kw) => lower.includes(kw.phrase.toLowerCase()));
  return { isEmergency: !!matched, matchedKeyword: matched?.label ?? null };
}

export const EMERGENCY_HOSPITALS = [
  { name: "Mayo Hospital", phone: "042-99211200" },
  { name: "Jinnah Hospital", phone: "042-99231400" },
  { name: "Services Hospital", phone: "042-99200601" },
];

// Keyword-specific first-aid guidance shown while help is on the way. Falls
// back to generic guidance if the matched keyword has no specific entry.
const FIRST_AID: Record<string, string> = {
  "chest pain": "Sit the person down, loosen tight clothing, keep them calm and still. Do not let them walk or exert themselves.",
  "heart attack": "Sit the person down, loosen tight clothing, keep them calm and still. Do not let them walk or exert themselves.",
  choking: "If they can cough, let them keep coughing. If they can't breathe or speak, perform back blows/abdominal thrusts if trained.",
  "severe bleeding": "Apply firm, direct pressure to the wound with a clean cloth. Keep the injured area raised above heart level if possible.",
  "heavy bleeding": "Apply firm, direct pressure to the wound with a clean cloth. Keep the injured area raised above heart level if possible.",
  burn: "Cool the burn under running water for 20 minutes. Do not apply ice, butter, or ointments. Cover loosely with clean cloth.",
  poisoning: "Do not induce vomiting unless told to by a medical professional. Keep the substance/container to show responders.",
  poison: "Do not induce vomiting unless told to by a medical professional. Keep the substance/container to show responders.",
  seizure: "Clear the area of hard objects, cushion their head, turn them on their side. Do not restrain them or put anything in their mouth.",
  convulsion: "Clear the area of hard objects, cushion their head, turn them on their side. Do not restrain them or put anything in their mouth.",
  unconscious: "Check breathing. If breathing, place in the recovery position on their side. If not breathing, begin CPR if trained.",
};

export function firstAidFor(matchedKeyword: string | null): string {
  if (!matchedKeyword) return "Stay with the person, keep them calm, and follow the dispatcher's instructions when you call your local emergency number.";
  return FIRST_AID[matchedKeyword] || "Stay with the person, keep them calm, and follow the dispatcher's instructions when you call your local emergency number.";
}

export const CLINICAL_DISCLAIMER =
  "Ostrix Clinical is an AI-assisted decision support tool. It does not diagnose or prescribe. All medical decisions are made by PMDC-registered doctors. In an emergency, call the local emergency number where you are.";
