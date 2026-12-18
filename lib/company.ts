// Contact details shown in the footer, on /about, and on the legal pages.
// Email and phone live only here so they can be changed in one place.
// An empty field is hidden, so the company number stays off the page until
// there is a real registration number to show.
export const isPlaceholder = false;

export const COMPANY = {
  companyName: "Doctiva",
  registeredAddress: "",
  companyNumber: "",
  email: "hello@doctiva.health",
  phone: "+447878268504",
  whatsapp: "+447878268504",
};

// Official Doctiva social profiles shown as icons in the footer.
// Leave a URL empty until the real profile link is confirmed; an empty URL shows the icon as a non-clickable placeholder.
// Never add a guessed or placeholder URL here.
export const SOCIAL = {
  facebook: "",
  instagram: "",
  youtube: "",
  linkedin: "",
  x: "",
  tiktok: "",
} as const;

export type SocialNetwork = keyof typeof SOCIAL;

export const WHATSAPP_GREETING = "Hi Doctiva, I need help booking a doctor";

export function whatsappLink(text = WHATSAPP_GREETING): string {
  const digits = COMPANY.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const HIDDEN_WHATSAPP = ["/visit", "/doctor/dashboard", "/admin"];

export function showWhatsAppButton(pathname: string): boolean {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return !HIDDEN_WHATSAPP.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export type CompanyField = { label: string; value: string; href?: string };

export function companyFields(): CompanyField[] {
  const c = COMPANY;
  const f: CompanyField[] = [
    { label: "Company", value: c.companyName.trim() },
    { label: "Address", value: c.registeredAddress.trim() },
    { label: "Company number", value: c.companyNumber.trim() },
    { label: "Email", value: c.email.trim(), href: c.email.trim() ? `mailto:${c.email.trim()}` : undefined },
    { label: "Phone", value: c.phone.trim(), href: c.phone.trim() ? `tel:${c.phone.replace(/[^\d+]/g, "")}` : undefined },
  ];
  return f.filter((x) => x.value);
}

export const LICENSING_NOTE =
  "Doctors on Doctiva are registered with the Pakistan Medical and Dental Council (PMDC), and we verify every registration before a profile goes live. If you are outside Pakistan, check whether local rules allow online consultations and prescriptions from overseas doctors.";
