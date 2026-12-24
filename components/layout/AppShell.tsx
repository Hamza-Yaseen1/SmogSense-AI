"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Check,
  ExternalLink,
  FlaskConical,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { ATMOSPHERES, resolveRouteAtmosphere } from "../../lib/atmospheres";
import { getCommon } from "../../lib/copy";
import { AtmosphereBackground } from "../ui/AtmosphereBackground";
import { SiteNav } from "./SiteNav";
import { MobileTabBar } from "./MobileTabBar";

const HOME_VIGNETTE =
  "radial-gradient(circle at 50% 34%, rgba(12, 54, 108, 0.08) 0%, rgba(10, 44, 92, 0.02) 55%, rgba(8, 34, 72, 0.16) 100%)";
const FEATURE_VIGNETTE =
  "radial-gradient(circle at 50% 34%, rgba(12, 54, 108, 0.08) 0%, rgba(8, 34, 72, 0.22) 100%)";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const { lang, atmosphere, isLoading, apiError, toast, showToast } = useApp();
  const c = getCommon(lang);
  const isHome = pathname === "/";
  const { state, backgroundOverride } = resolveRouteAtmosphere(
    pathname,
    atmosphere
  );
  const cfg = ATMOSPHERES[state];

  // Let the user know when the live backend is unavailable and synthetic sample
  // data is being shown instead. The persistent amber banner always stays visible.
  useEffect(() => {
    if (!isLoading && apiError) {
      showToast(c.demoNotice);
    }
  }, [apiError, isLoading, showToast, c.demoNotice]);

  const style = {
    "--glass-nav": cfg.glassNav,
    "--glass-card": cfg.glassCard,
    "--glass-soft": cfg.glassSoft,
    "--pill-bg": cfg.pillBg,
    "--pill-hover": cfg.pillHover,
    "--orb-bg": cfg.orb,
    "--orb-shadow": cfg.orbShadow,
    "--accent-text": isHome ? "#B5F5DA" : "#C8FAE5",
    "--vignette": isHome ? HOME_VIGNETTE : FEATURE_VIGNETTE,
  } as CSSProperties;

  const bannerSub = isHome ? c.bannerSubHome : c.bannerSubFeature;

  return (
    <div
      className="relative min-h-screen"
      style={style}
      dir={lang === "ur" ? "rtl" : "ltr"}
      lang={lang}
      data-atmosphere={state}
    >
      <AtmosphereBackground
        state={state}
        backgroundOverride={backgroundOverride}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Persistent prototype banner */}
        <div
          role="status"
          className="w-full bg-[#FFF2DC] text-[#75450D] border-b border-[#D6E3DF] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1"
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm">{c.banner}</span>
          </div>
          <span className="hidden sm:inline font-body text-body-sm text-[#75450D]">
            {bannerSub}
          </span>
        </div>

        <SiteNav />

        <div className="flex-1 flex flex-col pb-20 xl:pb-0">{children}</div>

        {/* Compact translucent disclaimer footer */}
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-8 pb-24 xl:pb-6">
          <footer className="sky-glass-soft rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-4">
            <p className="font-body text-body-sm sky-muted-text max-w-[820px]">
              {c.disclaimer}
            </p>
            {isHome ? (
              <Link
                href="/data"
                className="font-label text-label-sm sky-accent-text hover:underline inline-flex items-center gap-1"
              >
                <span>{c.footerData}</span>
                <ExternalLink className="h-[15px] w-[15px]" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/"
                className="font-label text-label-sm sky-accent-text hover:underline inline-flex items-center gap-1"
              >
                <span>{c.footerReturn}</span>
                <ArrowRight
                  className="rtl-flip h-[15px] w-[15px]"
                  aria-hidden="true"
                />
              </Link>
            )}
          </footer>
        </div>
      </div>

      <MobileTabBar />

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-pill fixed bottom-6 left-1/2 z-[70] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full border border-white/25 bg-[#0B2024]/90 px-4 py-2.5 text-white shadow-xl backdrop-blur-xl flex items-center gap-2"
        >
          <Check className="h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
          <span className="font-body text-body-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
