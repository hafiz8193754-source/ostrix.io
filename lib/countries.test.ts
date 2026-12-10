import { describe, expect, it } from "vitest";

import { COUNTRIES } from "@/lib/countryData";
import {
  canonicalCountryName,
  cnicError,
  filterCountries,
  licenseError,
  normalizeCountry,
  storedPhone,
} from "@/lib/countries";
import { doctorRegisterSchema } from "@/lib/schemas";

describe("ISO country list", () => {
  it("lists every assigned ISO 3166-1 country once, in English alphabetical order", () => {
    expect(COUNTRIES).toHaveLength(249);
    expect(new Set(COUNTRIES.map((country) => country.code)).size).toBe(249);
    const folded = COUNTRIES.map((country) =>
      country.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    );
    expect([...folded].sort((a, b) => a.localeCompare(b))).toEqual(folded);
    expect(COUNTRIES.some((country) => country.name === "Pakistan")).toBe(true);
    expect(COUNTRIES.some((country) => country.name === "United Kingdom")).toBe(true);
    expect(COUNTRIES.some((country) => country.name === "Zimbabwe")).toBe(true);
  });

  it("maps saved names and ISO codes onto the same country, and keeps an unknown saved value", () => {
    expect(normalizeCountry("PK")?.name).toBe("Pakistan");
    expect(normalizeCountry("pak")?.name).toBe("Pakistan");
    expect(normalizeCountry("pakistan")?.name).toBe("Pakistan");
    expect(normalizeCountry("GB")?.name).toBe("United Kingdom");
    expect(normalizeCountry("UK")?.name).toBe("United Kingdom");
    expect(normalizeCountry("United Kingdom of Great Britain and Northern Ireland")?.name).toBe("United Kingdom");
    expect(normalizeCountry("USA")?.name).toBe("United States");
    expect(normalizeCountry("UAE")?.name).toBe("United Arab Emirates");
    expect(normalizeCountry("South Korea")?.name).toBe("South Korea");
    expect(normalizeCountry("Lahore")).toBeNull();
    expect(canonicalCountryName("pk")).toBe("Pakistan");
    expect(canonicalCountryName("A saved place we do not recognise")).toBe("A saved place we do not recognise");
  });

  it("filters by typing a name, code, or calling code", () => {
    expect(filterCountries("")).toHaveLength(249);
    expect(filterCountries("united").map((country) => country.name)).toEqual(
      expect.arrayContaining(["United Kingdom", "United States", "United Arab Emirates"])
    );
    expect(filterCountries("jp").map((country) => country.code)).toContain("JP");
    expect(filterCountries("+92").map((country) => country.code)).toEqual(["PK"]);
  });
});

describe("country-specific phone and license", () => {
  it("keeps Pakistani mobiles and accepts a number for every other country", () => {
    expect(storedPhone("Pakistan", "0300-1234567")).toBe("+923001234567");
    expect(storedPhone("PK", "+92 300 1234567")).toBe("+923001234567");
    expect(storedPhone("United Kingdom", "07123 456789")).toBe("+447123456789");
    expect(storedPhone("GB", "+44 7123 456789")).toBe("+447123456789");
    expect(storedPhone("Japan", "09012345678")).toBe("+819012345678");
    expect(storedPhone("Pakistan", "07123")).toBeNull();
  });

  it("requires a PMDC number only in Pakistan", () => {
    expect(licenseError("Pakistan", "12345-P")).toBeNull();
    expect(licenseError("PK", "ABC-99")).toMatch(/Registration number/);
    expect(licenseError("United Kingdom", "GMC-1234567")).toBeNull();
    expect(cnicError("Pakistan", "12345-1234567-1")).toBeNull();
    expect(cnicError("Pakistan", "")).toMatch(/CNIC/);
    expect(cnicError("Kenya", "")).toBeNull();
  });

  it("accepts a short doctor registration and rejects a payout account that is too short", () => {
    const parsed = doctorRegisterSchema.safeParse({
      pmdc_number: "12345-P",
      qualifications: "MBBS",
      specialization: "general_physician",
      account_holder_name: "Amelia Khan",
      bank_name: "Example Bank",
      account_number: "GB29 NWBK 6016 1331 9268 19",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.account_number).toBe("GB29NWBK60161331926819");
    expect(doctorRegisterSchema.safeParse({
      pmdc_number: "12345-P",
      qualifications: "MBBS",
      specialization: "general_physician",
      account_holder_name: "Amelia Khan",
      bank_name: "Example Bank",
      account_number: "12",
    }).success).toBe(false);
  });
});
