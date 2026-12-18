import { Landmark } from "lucide-react";

// Accepted payment methods shown as logo chips.
// Logo sources are listed in public/payments/README.md.
// - "light" (My care, light background): full-colour logos with no tile.
// - "dark" (footer, navy background): subtle translucent chips with monochrome white logos.
const VARIANTS = {
  light: {
    chip: "flex h-10 items-center justify-center px-1",
    img: "",
    bank: "text-text-primary",
    icon: "text-accent",
  },
  dark: {
    chip: "flex h-11 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] px-3.5 transition-colors hover:bg-white/10",
    img: "opacity-90 brightness-0 invert transition-opacity hover:opacity-100",
    bank: "text-white/90 transition-colors hover:text-white",
    icon: "text-white/90",
  },
} as const;

export function PaymentLogos({
  className = "",
  align = "start",
  variant = "light",
}: {
  className?: string;
  align?: "start" | "end";
  variant?: "light" | "dark";
}) {
  const v = VARIANTS[variant];
  // The JazzCash logo is stacked (symbol over wordmark), so it is drawn taller than Easypaisa
  // to make the wordmarks look the same size.
  const jazz = variant === "dark" ? "h-9 w-auto" : "h-8 w-auto";
  const easy = variant === "dark" ? "h-[22px] w-auto" : "h-[26px] w-auto";
  return (
    <ul
      className={`flex flex-wrap items-center gap-2 ${align === "end" ? "sm:justify-end" : ""} ${className}`}
      aria-label="Accepted payment methods: Easypaisa, JazzCash and bank transfer"
    >
      <li className={v.chip}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/payments/easypaisa.webp" alt="Easypaisa" width={93} height={26} className={`${easy} ${v.img}`} loading="lazy" decoding="async" />
      </li>
      <li className={v.chip}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/payments/jazzcash.svg" alt="JazzCash" width={41} height={32} className={`${jazz} ${v.img}`} loading="lazy" decoding="async" />
      </li>
      <li className={`${v.chip} gap-1.5 text-sm font-medium ${v.bank}`}>
        <Landmark className={`h-5 w-5 ${v.icon}`} aria-hidden />
        <span>Bank transfer</span>
      </li>
    </ul>
  );
}
