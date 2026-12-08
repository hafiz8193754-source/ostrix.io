"use client";

import type { Profile } from "@/types";
import type { ProfilePatch } from "./SettingsModal";

interface LanguageSectionProps {
  profile: Profile | null;
  onSave: (patch: ProfilePatch) => Promise<boolean>;
}

export function LanguageSection({ profile }: LanguageSectionProps) {
  const saved = profile?.settings.language;
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-text-primary">Language</h3>
      <p className="text-sm leading-relaxed text-text-secondary">
        Doctiva is in English. Describe your symptoms in your own words. Pages, buttons, and messages from Doctiva stay in English.
      </p>
      {saved && saved !== "en" ? (
        <p className="mt-2 text-xs text-text-muted">A previous language preference is saved on your account. The site still displays in English.</p>
      ) : null}
    </div>
  );
}
