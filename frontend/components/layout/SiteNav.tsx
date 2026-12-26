"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  Menu,
  Share2,
  SlidersHorizontal,
  TrendingUp,
  X,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { getCommon } from "../../lib/copy";
import type { Lang } from "../../types/app";

interface NavLink {
  href: string;
  key: "home" | "trends" | "why" | "planner" | "alert" | "data";
  icon: typeof LayoutDashboard;
}

const FEATURE_LINKS: NavLink[] = [
  { href: "/", key: "home", icon: LayoutDashboard },
  { href: "/trends", key: "trends", icon: TrendingUp },
  { href: "/explain", key: "why", icon: Brain },
  { href: "/planner", key: "planner", icon: CalendarDays },
  { href: "/alert", key: "alert", icon: Share2 },
  { href: "/data", key: "data", icon: ClipboardCheck },
];

const HOME_LINKS: NavLink[] = FEATURE_LINKS.filter(
  (link) => link.key !== "alert"
);

function getActiveKey(pathname: string): NavLink["key"] | null {
  if (pathname === "/" || pathname === "/urdu") return "home";
  if (pathname.startsWith("/trends")) return "trends";
  if (pathname.startsWith("/explain")) return "why";
  if (pathname.startsWith("/planner")) return "planner";
  if (pathname.startsWith("/alert")) return "alert";
  if (pathname.startsWith("/data") || pathname.startsWith("/states"))
    return "data";
  return null;
}

function linkLabel(
  key: NavLink["key"],
  lang: Lang,
  isHome: boolean
): string {
  const c = getCommon(lang);
  switch (key) {
    case "home":
      return isHome ? c.navHome : c.navAtmosphericHome;
    case "trends":
      return c.navTrends;
    case "why":
      return c.navWhy;
    case "planner":
      return c.navPlanner;
    case "alert":
      return c.navAlert;
    case "data":
      return c.navData;
  }
}

function Brand() {
  const { lang } = useApp();
  const c = getCommon(lang);
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 sm:gap-3 shrink-0"
      aria-label="SmogSense AI home"
    >
      <span
        className="brand-mark w-10 h-10 rounded-xl bg-mint text-on-mint flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8h12a3 3 0 1 0-3-3" />
          <path d="M3 12h15a3 3 0 1 1-3 3" />
          <path d="M3 16h8" />
        </svg>
      </span>
      <span className="flex flex-col min-w-0">
        <span className="font-headline text-title-md text-white leading-tight">
          SmogSense AI
        </span>
        <span className="hidden sm:inline font-body text-body-sm sky-muted-text">
          {c.brandSub}
        </span>
      </span>
    </Link>
  );
}

function CitySelect({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { cities, cityId, setCityId, lang } = useApp();
  const c = getCommon(lang);
  return (
    <label
      className={`relative inline-flex items-center sky-pill rounded-xl min-h-[40px] ${
        compact ? "gap-0 px-1.5" : "gap-2 px-3"
      } ${className}`}
    >
      {!compact && (
        <MapPin className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
      )}
      <span className="sr-only">{c.selectCity}</span>
      <select
        aria-label={c.selectCity}
        value={cityId}
        onChange={(event) => setCityId(event.target.value)}
        className={`sky-select bg-transparent border-0 font-label text-label-sm py-1 min-w-0 ${
          compact ? "w-[70px] ps-0 pe-3" : "pe-6 flex-1"
        }`}
      >
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {compact
              ? lang === "ur"
                ? city.nameUr
                : city.name
              : lang === "ur"
                ? `${city.nameUr} (مثالی)`
                : `${city.name} (Illustrative)`}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-80 ${
          compact ? "end-1.5 h-3 w-3" : "end-2.5 h-4 w-4"
        }`}
        aria-hidden="true"
      />
    </label>
  );
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const { lang, toggleLang } = useApp();
  const c = getCommon(lang);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const links = isHome ? HOME_LINKS : FEATURE_LINKS;
  const activeKey = getActiveKey(pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const langLabel = c.navUrdu;

  return (
    <header className="px-4 sm:px-8 pt-5 relative z-30">
      <nav
        aria-label="Primary navigation"
        className="max-w-[1320px] mx-auto sky-glass-nav rounded-2xl px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3"
      >
        <Brand />

        {/* Desktop links */}
        <div className="hidden xl:flex flex-wrap items-center gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = activeKey === link.key;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`min-h-[40px] px-3 py-2 rounded-xl font-label text-label-sm inline-flex items-center gap-1.5 ${
                  active ? "sky-pill-active" : "sky-pill"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{linkLabel(link.key, lang, isHome)}</span>
              </Link>
            );
          })}
        </div>

        {/* Desktop right-side controls */}
        <div className="hidden xl:flex items-center gap-2.5">
          {isHome ? (
            <>
              <CitySelect />
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[40px] px-3.5 py-2 rounded-xl sky-pill font-label text-label-sm inline-flex items-center"
              >
                {langLabel}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[40px] px-3 py-2 rounded-xl sky-pill font-label text-label-sm inline-flex items-center gap-1.5"
              >
                {langLabel}
              </button>
              <Link
                href="/states"
                className="min-h-[40px] px-3 py-2 rounded-xl sky-pill font-label text-label-sm inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{c.navStates}</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex xl:hidden items-center gap-2">
          {isHome ? (
            <>
              <CitySelect compact />
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[40px] px-3 py-2 rounded-full sky-pill font-label text-label-sm inline-flex items-center"
              >
                {langLabel}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/alert"
                className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-full sky-pill font-label text-label-sm inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{lang === "ur" ? "الرٹ کارڈ" : "Alert Card"}</span>
              </Link>
              <button
                type="button"
                aria-label={
                  menuOpen
                    ? lang === "ur"
                      ? "مینو بند کریں"
                      : "Close menu"
                    : lang === "ur"
                      ? "مینو کھولیں"
                      : "Open menu"
                }
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-menu"
                onClick={() => setMenuOpen((open) => !open)}
                className="min-h-[40px] min-w-[40px] justify-center px-2 py-2 rounded-xl sky-pill inline-flex items-center"
              >
                {menuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </>
          )}
        </div>

        {menuOpen && (
          <div
            id="mobile-nav-menu"
            className="drawer-panel xl:hidden basis-full mt-1 pt-3 border-t border-white/20 flex flex-col gap-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {FEATURE_LINKS.map((link) => {
                const Icon = link.icon;
                const active = activeKey === link.key;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`min-h-[44px] px-3 py-2 rounded-xl font-label text-label-sm inline-flex items-center gap-2 ${
                      active ? "sky-pill-active" : "sky-pill"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{linkLabel(link.key, lang, isHome)}</span>
                  </Link>
                );
              })}
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-white/20">
              <CitySelect className="flex-1" />
              <Link
                href="/states"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 py-2 rounded-xl sky-pill font-label text-label-sm inline-flex items-center justify-center gap-1.5"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{c.navStates}</span>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
