"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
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

const MOTES = [
  { left: "6%", bottom: "20%", size: 4, duration: 12, delay: 0, drift: 30, opacity: 0.6 },
  { left: "13%", bottom: "52%", size: 2.5, duration: 16, delay: 4, drift: -24, opacity: 0.5 },
  { left: "21%", bottom: "30%", size: 3.5, duration: 14, delay: 7, drift: 22, opacity: 0.55 },
  { left: "31%", bottom: "66%", size: 2.5, duration: 18, delay: 2, drift: -28, opacity: 0.45 },
  { left: "40%", bottom: "14%", size: 4, duration: 13, delay: 9, drift: 26, opacity: 0.58 },
  { left: "48%", bottom: "46%", size: 3, duration: 16, delay: 5, drift: -22, opacity: 0.5 },
  { left: "57%", bottom: "24%", size: 3.5, duration: 15, delay: 11, drift: 28, opacity: 0.55 },
  { left: "66%", bottom: "60%", size: 2.5, duration: 17, delay: 3, drift: -24, opacity: 0.45 },
  { left: "74%", bottom: "34%", size: 4, duration: 13, delay: 8, drift: 26, opacity: 0.6 },
  { left: "84%", bottom: "56%", size: 3, duration: 18, delay: 1, drift: -28, opacity: 0.5 },
  { left: "92%", bottom: "22%", size: 3.5, duration: 12, delay: 10, drift: 24, opacity: 0.55 },
];

function MoteLayer() {
  return (
    <div className="ambient-layer" aria-hidden="true">
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />
      <div className="ambient-orb ambient-orb-c" />
      {MOTES.map((mote, index) => (
        <span
          key={index}
          className="mote"
          style={
            {
              insetInlineStart: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDuration: `${mote.duration}s`,
              animationDelay: `${mote.delay}s`,
              "--mote-drift": `${mote.drift}px`,
              "--mote-opacity": mote.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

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
  // data is being shown instead.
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
      <MoteLayer />

      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteNav />

        <div
          key={pathname}
          className="page-enter flex-1 flex flex-col pb-20 xl:pb-0"
        >
          {children}
        </div>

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
