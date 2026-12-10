import { describe, expect, it } from "vitest";

import { doctorPhoto, isPubliclyListable, PUBLIC_DOCTOR_COLUMNS, type PublicDoctor } from "@/lib/publicDoctors";

function doctor(patch: Partial<PublicDoctor>): PublicDoctor {
  return {
    id: "1",
    full_name: "Dr. Sana Khan",
    specialization: "general_physician",
    sub_specialization: null,
    qualifications: "MBBS",
    experience_years: 8,
    clinic_name: "City Clinic",
    city: "Lahore",
    country: "Pakistan",
    consultation_fee_pkr: 2000,
    accepts_online: true,
    accepts_walk_in: false,
    bio: "General physician.",
    avatar_url: null,
    profile_photo_url: "https://example.com/photo.jpg",
    pmdc_number: "12345-A",
    languages: ["English"],
    ...patch,
  };
}

describe("public doctor listing", () => {
  it("hides test and placeholder doctors without deleting them", () => {
    expect(isPubliclyListable(doctor({}))).toBe(true);
    expect(isPubliclyListable(doctor({ full_name: "Dr. Test (Ostrix QA)", bio: "Not a real doctor" }))).toBe(false);
    expect(isPubliclyListable(doctor({ full_name: "Dr.Ahmad Raza", bio: "let me in", pmdc_number: "12345-p" }))).toBe(false);
    expect(isPubliclyListable(doctor({ pmdc_number: "99999-T" }))).toBe(false);
  });

  it("does not select payout bank details", () => {
    expect(PUBLIC_DOCTOR_COLUMNS).not.toMatch(/account_number|bank_name|account_holder/);
  });

  it("ignores PDF and non-URL photos so the avatar placeholder is used", () => {
    expect(doctorPhoto(doctor({ avatar_url: null, profile_photo_url: "abc/profile_photo.pdf" }))).toBeNull();
    expect(doctorPhoto(doctor({ avatar_url: "https://cdn.example/profile_photo.pdf" }))).toBeNull();
    expect(doctorPhoto(doctor({ avatar_url: "https://cdn.example/photo.webp" }))).toBe("https://cdn.example/photo.webp");
  });
});
