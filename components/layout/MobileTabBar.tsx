"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { getCommon } from "../../lib/copy";

export function MobileTabBar() {
  const pathname = usePathname() || "/";
  const { lang } = useApp();
  const c = getCommon(lang);
  const isHome = pathname === "/" && lang === "en";

  const links = [
    {
      href: "/",
      label: lang === "ur" ? "جائزہ" : isHome ? "Overview" : c.navHome,
      Icon: LayoutDashboard,
      active: pathname === "/" || pathname === "/urdu",
    },
    {
      href: "/trends",
      label: c.navTrends,
      Icon: TrendingUp,
      active: pathname.startsWith("/trends"),
    },
    {
      href: "/explain",
      label: lang === "ur" ? "کیوں؟" : "Why?",
      Icon: Brain,
      active: pathname.startsWith("/explain"),
    },
    {
      href: "/planner",
      label: c.navPlanner,
      Icon: CalendarDays,
      active: pathname.startsWith("/planner"),
    },
    {
      href: "/data",
      label: lang === "ur" ? "ڈیٹا" : "Data",
      Icon: ClipboardCheck,
      active: pathname.startsWith("/data") || pathname.startsWith("/states"),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="mobile-tabbar xl:hidden fixed bottom-3 inset-x-3 z-50 mx-auto max-w-[430px] sky-glass-nav rounded-2xl px-2 py-2 flex items-center justify-between"
    >
      {links.map(({ href, label, Icon, active }) => (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[52px] px-1.5 py-1.5 rounded-xl font-label text-[11px] leading-[14px] text-center transition ${
            active ? "bg-mint text-on-mint" : "text-white/90 hover:bg-white/10"
          }`}
        >
          <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
