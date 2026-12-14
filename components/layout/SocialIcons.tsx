import { SOCIAL, type SocialNetwork } from "@/lib/company";

const LABELS: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  x: "X",
  tiktok: "TikTok",
};

// Simple single-colour glyphs drawn for Doctiva; no third-party logo files.
const PATHS: Record<SocialNetwork, string> = {
  facebook: "M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5v7h3z",
  instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm4 2.8a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4zm0 2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM17.3 6.2a1 1 0 1 1 0 2 1 1 0 0 1 0-2z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z",
  linkedin: "M6.5 9H4v11h2.5V9zM5.2 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM20 13.6c0-2.8-1.5-4.8-4-4.8-1.3 0-2.2.6-2.7 1.4V9H10.8v11h2.5v-5.8c0-1.5.7-2.4 1.9-2.4s1.8.9 1.8 2.4V20H20v-6.4z",
  x: "M17.5 3h3l-6.6 7.6L21.7 21h-6.1l-4.8-6.3L5.3 21h-3l7.1-8.1L2 3h6.3l4.3 5.7L17.5 3zm-1.1 16.2h1.7L7.3 4.7H5.5l10.9 14.5z",
  tiktok: "M14 3h2.6c.2 1.9 1.4 3.3 3.4 3.6v2.7c-1.3 0-2.5-.4-3.5-1.1v6.3A5.5 5.5 0 1 1 11 9v2.8a2.8 2.8 0 1 0 3 2.8V3z",
};

// All six icons are always shown. When a URL is set in SOCIAL the icon is a real
// link; while it is empty the icon is a non-clickable span (no href, no "#").
export function SocialIcons({ urls = SOCIAL }: { urls?: Partial<Record<SocialNetwork, string>> }) {
  const base = "flex h-10 w-10 items-center justify-center rounded-full border border-footer-line bg-white/5 text-footer-text";
  return (
    <div className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading">Follow Doctiva</p>
      <ul className="mt-3 flex flex-wrap gap-2.5" aria-label="Doctiva on social media">
        {(Object.keys(LABELS) as SocialNetwork[]).map((key) => {
          const url = (urls[key] || "").trim();
          const icon = (
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden focusable="false">
              <path d={PATHS[key]} />
            </svg>
          );
          return (
            <li key={key}>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Doctiva on ${LABELS[key]}`}
                  className={`${base} transition-colors hover:border-footer-accent hover:bg-footer-accent hover:text-footer-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg`}
                >
                  {icon}
                </a>
              ) : (
                <span role="img" aria-label={`Doctiva on ${LABELS[key]} (link coming soon)`} className={`${base} cursor-default`}>
                  {icon}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
