import { cn } from "@/lib/utils";

type LogoSize = "xs" | "sm" | "lg";
type MarkKind = "icon" | "lockup";

const HEIGHT: Record<LogoSize, number> = { xs: 28, sm: 36, lg: 72 };
const LOCKUP_RATIO = 280.15 / 120;

export interface LogoProps {
  size?: LogoSize;
  /** Full D + Pulse wordmark. Icon only when omitted (chat avatars and tight spots). */
  withWordmark?: boolean;
  /** Icon below the sm breakpoint, lockup from there up. For the mobile header. */
  compactOnMobile?: boolean;
  className?: string;
}

export function Logo({ size = "sm", withWordmark = false, compactOnMobile = false, className }: LogoProps) {
  if (compactOnMobile) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Mark kind="icon" size={size} className="sm:hidden" />
        <Mark kind="lockup" size={size} className="hidden sm:inline-flex" />
      </span>
    );
  }
  return <Mark kind={withWordmark ? "lockup" : "icon"} size={size} className={className} />;
}

function Mark({ kind, size, className }: { kind: MarkKind; size: LogoSize; className?: string }) {
  const light = kind === "icon" ? "/brand/icon.svg" : "/brand/lockup.svg";
  const dark = kind === "icon" ? "/brand/icon-dark.svg" : "/brand/lockup-dark.svg";
  if (kind === "icon") {
    const height = HEIGHT[size];
    return (
      <span role="img" aria-label="Doctiva" className={cn("relative inline-flex shrink-0", className)} style={{ width: height, height }}>
        <img src={light} alt="" width={height} height={height} className="h-full w-full [[data-theme=dark]_&]:hidden" />
        <img src={dark} alt="" width={height} height={height} className="hidden h-full w-full [[data-theme=dark]_&]:block" />
      </span>
    );
  }
  // The lockup viewBox has empty padding above and below the mark. Crop to the artwork so the word stays readable.
  const visible = size === "lg" ? 72 : size === "xs" ? 28 : 40;
  const cropTop = 0.26;
  const cropHeight = 0.5;
  const fullHeight = visible / cropHeight;
  const fullWidth = fullHeight * LOCKUP_RATIO;
  return (
    <span role="img" aria-label="Doctiva" className={cn("relative inline-flex shrink-0 overflow-hidden", className)} style={{ width: fullWidth, height: visible }}>
      <img src={light} alt="" className="absolute left-0 max-w-none [[data-theme=dark]_&]:hidden" style={{ width: fullWidth, height: fullHeight, top: -cropTop * fullHeight }} />
      <img src={dark} alt="" className="absolute left-0 hidden max-w-none [[data-theme=dark]_&]:block" style={{ width: fullWidth, height: fullHeight, top: -cropTop * fullHeight }} />
    </span>
  );
}
