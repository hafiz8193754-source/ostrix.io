"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { LogOut, Menu, X } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabaseClient";
import { useAuthSession } from "@/lib/useAuthSession";
import { Logo } from "@/components/brand/Logo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";

type NavItem = { href: string; label: string };
type Role = "guest" | "patient" | "doctor" | "admin";

export const PUBLIC_NAV: NavItem[] = [
  { href: "/doctors", label: "Find a Doctor" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#for-doctors", label: "For Doctors" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const ACCOUNT_NAV: Record<Exclude<Role, "guest">, NavItem[]> = {
  patient: [{ href: "/my-care", label: "My Care" }],
  doctor: [{ href: "/doctor/dashboard", label: "Doctor Dashboard" }],
  admin: [{ href: "/admin", label: "Admin" }],
};

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface";

function useViewerRole(status: string, userId: string | undefined): Role {
  const [role, setRole] = useState<Role>("guest");
  useEffect(() => {
    if (status !== "authenticated" || !userId) {
      setRole("guest");
      return;
    }
    let alive = true;
    // Own-row reads under RLS. Admins can read their own platform_admins row.
    Promise.all([
      supabase.from("doctors").select("id").eq("user_id", userId).limit(1),
      supabase.from("platform_admins").select("user_id").eq("user_id", userId).maybeSingle(),
    ])
      .then(([doctor, admin]) => {
        if (!alive) return;
        if (admin.data) setRole("admin");
        else if (doctor.data?.length) setRole("doctor");
        else setRole("patient");
      })
      .catch(() => {
        if (alive) setRole("patient");
      });
    return () => {
      alive = false;
    };
  }, [status, userId]);
  return role;
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const { status, session } = useAuthSession();
  const role = useViewerRole(status, session?.user.id);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  // Close the mobile menu if the viewport grows to desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return pathname === "/" && hash === href.slice(1);
    if (href === "/doctors") return pathname === "/doctors" || pathname.startsWith("/doctors/");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const signedIn = status === "authenticated";
  const accountItems = signedIn && role !== "guest" ? ACCOUNT_NAV[role] : [];
  const navItems = [...PUBLIC_NAV, ...accountItems];

  async function signOut() {
    setOpen(false);
    await supabase.auth.signOut();
    window.location.assign("/");
  }

  const primaryCta = signedIn
    ? null
    : { href: "/triage", label: "Book a Visit" };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-bg-surface backdrop-blur-md transition-shadow duration-200",
        scrolled ? "border-border-subtle shadow-[var(--header-shadow,0_4px_16px_rgba(11,31,29,0.08))]" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 lg:h-[72px] lg:px-8">
        <Link href="/" aria-label={`${BRAND.name} home`} className={cn("inline-flex shrink-0 rounded-md", FOCUS)}>
          <Logo size="sm" withWordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => item.href.startsWith("/#") && setHash(item.href.slice(1))}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2 text-[15px] font-medium transition-colors",
                  FOCUS,
                  active
                    ? "text-accent after:absolute after:inset-x-3 after:-bottom-[2px] after:h-0.5 after:rounded-full after:bg-accent"
                    : "text-text-primary/80 hover:text-accent"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <InstallAppButton variant="header" className="mr-1" />
          {status === "loading" ? (
            <div className="h-10 w-40" aria-hidden />
          ) : signedIn ? (
            <button
              type="button"
              onClick={signOut}
              className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent", FOCUS)}
            >
              <LogOut className="h-4 w-4" aria-hidden /> Log out
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className={cn("inline-flex h-10 items-center rounded-full border border-accent/40 px-5 text-[15px] font-semibold text-accent transition-colors hover:border-accent hover:bg-accent-soft", FOCUS)}
              >
                Log in
              </Link>
              {primaryCta && (
                <Link
                  href={primaryCta.href}
                  className={cn("inline-flex h-10 items-center rounded-full bg-cta px-5 text-[15px] font-semibold text-cta-fg shadow-sm transition-colors hover:bg-cta-hover", FOCUS)}
                >
                  {primaryCta.label}
                </Link>
              )}
            </>
          )}
        </div>

        {/* Mobile / tablet: one primary action + hamburger */}
        <div className="flex items-center gap-1 sm:gap-2 lg:hidden">
          {!signedIn && status !== "loading" && (
            <Link
              href="/triage"
              className={cn("inline-flex h-10 items-center whitespace-nowrap rounded-full bg-cta px-3 max-[349px]:hidden text-[13px] min-[400px]:px-3.5 min-[400px]:text-sm font-semibold text-cta-fg", FOCUS)}
            >
              Book a Visit
            </Link>
          )}
          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            <DialogPrimitive.Trigger
              className={cn("inline-flex h-10 w-10 items-center justify-center rounded-md text-text-primary transition-colors hover:bg-accent-soft", FOCUS)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" aria-hidden />
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
              <DialogPrimitive.Content
                className="fixed inset-y-0 right-0 z-50 flex w-[min(340px,88vw)] flex-col bg-bg-surface shadow-2xl outline-none"
                aria-describedby={undefined}
              >
                <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
                  <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
                  <Logo size="sm" withWordmark />
                  <DialogPrimitive.Close
                    className={cn("inline-flex h-11 w-11 items-center justify-center rounded-md text-text-primary hover:bg-accent-soft", FOCUS)}
                    aria-label="Close menu"
                  >
                    <X className="h-6 w-6" aria-hidden />
                  </DialogPrimitive.Close>
                </div>
                <nav aria-label="Mobile" className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
                  <ul className="flex flex-col gap-1">
                    {navItems.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => {
                              if (item.href.startsWith("/#")) setHash(item.href.slice(1));
                              setOpen(false);
                            }}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "flex min-h-12 items-center rounded-lg px-3 text-base font-medium",
                              FOCUS,
                              active ? "bg-accent-soft text-accent" : "text-text-primary hover:bg-accent-soft/60"
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div data-install-cta="" className="mt-3 border-t border-border-subtle px-0 pt-3">
                    <InstallAppButton variant="menu" onNavigate={() => setOpen(false)} />
                  </div>
                </nav>
                <div className="flex flex-col gap-3 border-t border-border-subtle px-5 py-5">
                  {signedIn ? (
                    <button
                      type="button"
                      onClick={signOut}
                      className={cn("inline-flex h-12 items-center justify-center gap-2 rounded-full border border-accent/40 text-base font-semibold text-accent", FOCUS)}
                    >
                      <LogOut className="h-4 w-4" aria-hidden /> Log out
                    </button>
                  ) : (
                    <>
                      <Link
                        href="/triage"
                        onClick={() => setOpen(false)}
                        className={cn("inline-flex h-12 items-center justify-center rounded-full bg-cta text-base font-semibold text-cta-fg", FOCUS)}
                      >
                        Book a Visit
                      </Link>
                      <Link
                        href="/login"
                        onClick={() => setOpen(false)}
                        className={cn("inline-flex h-12 items-center justify-center rounded-full border border-accent/40 text-base font-semibold text-accent", FOCUS)}
                      >
                        Log in
                      </Link>
                    </>
                  )}
                </div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}
