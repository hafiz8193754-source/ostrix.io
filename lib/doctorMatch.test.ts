import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { searchDoctors } from "./clinical";
import { matchDoctorsForMessage } from "./doctorMatch";

type Row = Record<string, unknown>;

// A tiny in-memory stand-in for the Supabase query builder. It records which tables were read
// and applies eq / ilike / in the way Postgres would (eq is exact and case-sensitive).
function fakeDb(rows: Record<string, Row[]>) {
  const tablesRead: string[] = [];
  const db = {
    from(table: string) {
      tablesRead.push(table);
      let data = [...(rows[table] ?? [])];
      const builder: Record<string, unknown> = {
        select: () => builder,
        eq: (col: string, val: unknown) => ((data = data.filter((r) => r[col] === val)), builder),
        ilike: (col: string, val: string) => ((data = data.filter((r) => String(r[col]).toLowerCase() === val.toLowerCase())), builder),
        in: (col: string, vals: unknown[]) => ((data = data.filter((r) => vals.includes(r[col]))), builder),
        gte: () => builder,
        order: () => builder,
        limit: () => builder,
        then: (resolve: (v: { data: Row[]; error: null }) => unknown) => resolve({ data, error: null }),
      };
      return builder;
    },
  };
  return { db: db as unknown as SupabaseClient, tablesRead };
}

function doc(patch: Row): Row {
  return {
    id: "x",
    full_name: "Dr. Someone",
    specialization: "general_physician",
    sub_specialization: null,
    qualifications: "MBBS",
    experience_years: 5,
    clinic_name: null,
    city: "Lahore",
    country: "Pakistan",
    consultation_fee_pkr: 1000,
    accepts_online: true,
    accepts_walk_in: false,
    bio: "Doctor.",
    avatar_url: null,
    profile_photo_url: null,
    pmdc_number: "94417-P",
    languages: ["English"],
    rating: 0,
    pmdc_verified: true,
    accepting_new_patients: true,
    last_seen_at: null,
    manual_status_override: null,
    override_expires_at: null,
    availability_status: "offline",
    is_online: false,
    ...patch,
  };
}

const ifrah = doc({ id: "ifrah", full_name: "Ifrah Ashraf" });
const cardio = doc({ id: "cardio", full_name: "Dr. Hamza Malik", specialization: "cardiologist", pmdc_number: "50111-P" });
const testDoc = doc({ id: "qa", full_name: "Dr. Test (Ostrix QA)", bio: "Not a real doctor", pmdc_number: "12345-P" });

describe("searchDoctors specialty filter", () => {
  it("finds the doctor when the AI triage passes the label (the bug: 'General Physician' matched nothing)", async () => {
    const { db } = fakeDb({ public_doctors: [ifrah], doctor_schedules: [], doctor_availability_exceptions: [] });
    for (const spec of ["General Physician", "general_physician", "GENERAL PHYSICIAN", "gp"]) {
      const r = await searchDoctors(db, { specialization: spec });
      expect(r.map((d) => d.full_name)).toEqual(["Ifrah Ashraf"]);
    }
  });

  it("only reads the verified public_doctors view and hides placeholder doctors", async () => {
    const { db, tablesRead } = fakeDb({ public_doctors: [ifrah, testDoc], doctor_schedules: [], doctor_availability_exceptions: [] });
    const r = await searchDoctors(db, { specialization: "General Physician" });
    expect(r.map((d) => d.id)).toEqual(["ifrah"]);
    expect(tablesRead).not.toContain("doctors");
  });

  it("matches the city case-insensitively", async () => {
    const { db } = fakeDb({ public_doctors: [ifrah], doctor_schedules: [], doctor_availability_exceptions: [] });
    expect((await searchDoctors(db, { specialization: "General Physician", city: "lahore" })).length).toBe(1);
  });
});

describe("matchDoctorsForMessage", () => {
  const rows = { public_doctors: [ifrah, cardio], doctor_schedules: [], doctor_availability_exceptions: [] };

  it("recommends the verified specialist when one exists", async () => {
    const { db } = fakeDb(rows);
    const m = await matchDoctorsForMessage(db, { text: "chest check", specialization: "Cardiologist" });
    expect(m.doctors.map((d) => d.id)).toEqual(["cardio"]);
    expect(m.matched_specialty).toBe("cardiologist");
  });

  it("falls back to General Physicians when there is no specialist", async () => {
    const { db } = fakeDb(rows);
    const m = await matchDoctorsForMessage(db, { text: "skin rash", specialization: "Dermatologist" });
    expect(m.doctors.map((d) => d.id)).toEqual(["ifrah"]);
    expect(m.matched_specialty).toBe("general_physician");
  });

  it("falls back to General Physician for common symptoms", async () => {
    const { db } = fakeDb(rows);
    const m = await matchDoctorsForMessage(db, { text: "mujhe bukhar hai, doctor dhundo", specialization: "General Physician" });
    expect(m.doctors.map((d) => d.full_name)).toEqual(["Ifrah Ashraf"]);
  });

  it("drops the city filter rather than returning nobody", async () => {
    const { db } = fakeDb(rows);
    const m = await matchDoctorsForMessage(db, { text: "fever", specialization: "General Physician", city: "Karachi" });
    expect(m.doctors.map((d) => d.id)).toEqual(["ifrah"]);
  });

  it("finds a doctor by name and shows them first", async () => {
    const { db } = fakeDb(rows);
    const m = await matchDoctorsForMessage(db, { text: "Dr Ifrah Ashraf", specialization: "Cardiologist" });
    expect(m.named.map((d) => d.id)).toEqual(["ifrah"]);
    expect(m.doctors[0].id).toBe("ifrah");
    expect(m.name_only).toBe(true);
  });

  it("never returns doctors that are not in the public (verified) view", async () => {
    const { db } = fakeDb({ public_doctors: [], doctor_schedules: [], doctor_availability_exceptions: [] });
    const m = await matchDoctorsForMessage(db, { text: "Dr Ifrah Ashraf", specialization: "General Physician" });
    expect(m.doctors).toEqual([]);
  });
});
