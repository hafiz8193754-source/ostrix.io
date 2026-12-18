import { describe, expect, it } from "vitest";
import { CONDITION_TILES, SPECIALTY_TILES, doctorMatchesQuery, doctorsHref, isSpecialtyKey, parseSpecialtyParam } from "./discovery";

describe("homepage discovery", () => {
  it("every tile maps to a supported specialty", () => {
    for (const t of [...SPECIALTY_TILES, ...CONDITION_TILES]) expect(isSpecialtyKey(t.specialty)).toBe(true);
  });
  it("builds filter links", () => {
    expect(doctorsHref("ent")).toBe("/doctors?specialty=ent");
  });
  it("parses specialty params and ignores unknown values", () => {
    expect(parseSpecialtyParam({ specialty: "dermatologist" })).toBe("dermatologist");
    expect(parseSpecialtyParam({ specialization: "ent" })).toBe("ent");
    expect(parseSpecialtyParam({ specialty: "nutritionist" })).toBe("");
    expect(parseSpecialtyParam(undefined)).toBe("");
  });
  it("search matches name, specialty and city", () => {
    const d = { full_name: "Dr. Ifrah Ashraf", city: "Lahore", clinic_name: null, specialization: "general_physician" };
    expect(doctorMatchesQuery(d, "ifrah")).toBe(true);
    expect(doctorMatchesQuery(d, "general physician")).toBe(true);
    expect(doctorMatchesQuery(d, "lahore")).toBe(true);
    expect(doctorMatchesQuery(d, "karachi")).toBe(false);
    expect(doctorMatchesQuery(d, "")).toBe(true);
  });
});
