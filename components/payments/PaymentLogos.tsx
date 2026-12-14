import { Landmark } from "lucide-react";

// Accepted payment methods shown as logo chips on white rounded tiles.
// Logo sources are listed in public/payments/README.md.
const chip = "flex h-11 items-center justify-center rounded-lg border border-black/5 bg-white px-3 shadow-sm";

export function PaymentLogos({ className = "", align = "start" }: { className?: string; align?: "start" | "end" }) {
  return (
    <ul
      className={`flex flex-wrap items-center gap-2 ${align === "end" ? "sm:justify-end" : ""} ${className}`}
      aria-label="Accepted payment methods: Easypaisa, JazzCash and bank transfer"
    >
      <li className={chip}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/payments/easypaisa.webp" alt="Easypaisa" width={93} height={26} className="h-[26px] w-auto" loading="lazy" decoding="async" />
      </li>
      <li className={chip}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/payments/jazzcash.svg" alt="JazzCash" width={41} height={32} className="h-8 w-auto" loading="lazy" decoding="async" />
      </li>
      <li className={`${chip} gap-1.5 text-sm font-semibold text-[#0B1F3A]`}>
        <Landmark className="h-5 w-5 text-[#0E7490]" aria-hidden />
        <span>Bank transfer</span>
      </li>
    </ul>
  );
}
