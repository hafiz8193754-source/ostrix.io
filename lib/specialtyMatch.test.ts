import { describe, expect, it } from "vitest";

import { findNamedDoctors, normalizeSpecialization, specialtyLabel } from "./specialtyMatch";

describe("normalizeSpecialization", () => {
  it.each([
    ["general_physician", "general_physician"],
    ["General Physician", "general_physician"],
    ["  general physician ", "general_physician"],
    ["GP", "general_physician"],
    ["Eye Specialist", "ophthalmologist"],
    ["Orthopedic Surgeon", "orthopedic"],
    ["ENT Specialist", "ent"],
    ["Skin Specialist", "dermatologist"],
  ])("%s -> %s", (input, key) => {
    expect(normalizeSpecialization(input)).toBe(key);
  });

  it("returns null for unknown or non-string input", () => {
    expect(normalizeSpecialization("wizard")).toBeNull();
    expect(normalizeSpecialization(undefined)).toBeNull();
    expect(normalizeSpecialization("")).toBeNull();
  });

  it("labels keys for display", () => {
    expect(specialtyLabel("general_physician")).toBe("General Physician");
    expect(specialtyLabel("unknown")).toBe("General Physician");
  });
});

const doctors = [
  { id: "ifrah", full_name: "Ifrah Ashraf" },
  { id: "sana", full_name: "Dr. Sana Khan" },
  { id: "omar", full_name: "Omar Chaudhry" },
];

describe("findNamedDoctors", () => {
  it.each(["Dr Ifrah Ashraf", "dr ifrah", "IFRAH ASHRAF", "ifrah", "find doctor Ifrah Ashraf", "Ifrah Ashraf se appointment chahiye", "Ifrah Ashraf ko dikhao", "ifra ashraf", "Dr. Ifrah"])(
    "finds Ifrah for %j",
    (text) => {
      expect(findNamedDoctors(text, doctors).matches.map((d) => d.id)).toEqual(["ifrah"]);
    }
  );

  it("flags a message that is only a name", () => {
    expect(findNamedDoctors("Dr Ifrah Ashraf", doctors).nameOnly).toBe(true);
    expect(findNamedDoctors("find doctor ifrah", doctors).nameOnly).toBe(true);
    expect(findNamedDoctors("mujhe Ifrah ashraf ko dikhao", doctors).nameOnly).toBe(true);
  });

  it("is not name-only when the message also describes symptoms", () => {
    const r = findNamedDoctors("mujhe bukhar hai, Dr Ifrah ko dikhana hai", doctors);
    expect(r.matches.map((d) => d.id)).toEqual(["ifrah"]);
    expect(r.nameOnly).toBe(false);
  });

  it("does not match symptom or generic requests", () => {
    for (const text of ["mujhe bukhar hai, doctor dhundo", "I have fever and cough, find me a doctor", "find a general physician in Lahore"]) {
      expect(findNamedDoctors(text, doctors).matches).toEqual([]);
    }
  });

  it("ignores accents and punctuation", () => {
    expect(findNamedDoctors("Dr. Ífráh-Ashraf!", doctors).matches.map((d) => d.id)).toEqual(["ifrah"]);
  });

  it("does not confuse different doctors", () => {
    expect(findNamedDoctors("Ifrah Chaudhry", doctors).matches.map((d) => d.id).sort()).toEqual(["ifrah", "omar"]);
    expect(findNamedDoctors("sana khan", doctors).matches.map((d) => d.id)).toEqual(["sana"]);
  });
});
