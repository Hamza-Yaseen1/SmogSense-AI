"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Footprints,
  Languages,
  School,
  Share2,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { formatPm } from "../../lib/format";

type PlannerMode = "family" | "school";

interface PlannerCard {
  Icon: LucideIcon;
  title: string;
  body: string;
  rtl?: boolean;
}

const CARD_ICONS: LucideIcon[] = [Footprints, ShieldCheck, Languages];

function buildCards(mode: PlannerMode, forecastText: string): PlannerCard[] {
  if (mode === "school") {
    return [
      {
        Icon: School,
        title: "School Recess & PE Planning",
        body: `Consider moving morning assembly and physical education indoors when forecast PM2.5 is elevated (${forecastText}). Decisions remain with school leadership.`,
      },
      {
        Icon: ShieldCheck,
        title: "Campus & Commute Protection",
        body: "Keep classroom windows closed during heavy morning traffic, stagger pick-up queues where possible, and refer to WHO / Pak-EPA public guidance on well-fitting particulate masks.",
      },
      {
        Icon: Languages,
        title: "اسکول رہنمائی (Urdu Summary)",
        body: "زیادہ PM2.5 کی پیش گوئی کے دوران اسکول کی بیرونی اسمبلی اور کھیل کے اوقات کم کرنے یا اندر منتقل کرنے پر غور کریں۔",
        rtl: true,
      },
    ];
  }

  return [
    {
      Icon: Footprints,
      title: "Outdoor Play & Exercise",
      body: `When daily mean PM2.5 is elevated (${forecastText}), consider shorter or indoor play sessions, especially for children and sensitive individuals.`,
    },
    {
      Icon: ShieldCheck,
      title: "Commute & Protection",
      body: "Keep windows closed during heavy morning traffic and refer to WHO / Pak-EPA public guidance on well-fitting particulate masks.",
    },
    {
      Icon: Languages,
      title: "اردو رہنمائی (Urdu Summary)",
      body: "زیادہ PM2.5 کی پیش گوئی کے دوران بچوں اور بزرگوں کے لیے بیرونی سرگرمیوں کا دورانیہ کم رکھنے پر غور کریں۔",
      rtl: true,
    },
  ];
}

export function PlannerView() {
  const { activeCity } = useApp();
  const [mode, setMode] = useState<PlannerMode>("family");
  const forecast = activeCity.forecast.predictedMean;
  const forecastText =
    forecast === null
      ? "forecast not available in prototype"
      : `${formatPm(forecast)} µg/m³ illustrative`;
  const cards = buildCards(mode, forecastText);

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-1.5 max-w-[680px]">
          <h1 className="font-headline text-display-md text-white">
            School &amp; Family Smog Planner
          </h1>
          <p className="font-body text-body-md sky-muted-text">
            Source-linked general health-awareness guidance for outdoor plans.
            Not medical advice or a school-closure mandate.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={mode === "family"}
            onClick={() => setMode("family")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              mode === "family" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            Family Mode
          </button>
          <button
            type="button"
            aria-pressed={mode === "school"}
            onClick={() => setMode("school")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              mode === "school" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            School Administrator
          </button>
          <Link
            href="/alert"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm inline-flex items-center gap-1.5 hover:opacity-95 transition"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Create Smog Alert Card</span>
          </Link>
        </div>
      </section>

      <section
        key={mode}
        id="planner-cards"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {cards.map((card, index) => {
          const Icon = card.Icon ?? CARD_ICONS[index];
          return (
            <article
              key={card.title}
              className="sky-glass-card rounded-2xl p-6 flex flex-col gap-3 anim-rise"
              style={{ animationDelay: `${index * 0.07}s` }}
            >
              <Icon className="h-6 w-6 sky-accent-text" aria-hidden="true" />
              <h2
                className="font-headline text-title-md text-white"
                dir={card.rtl ? "rtl" : undefined}
              >
                {card.title}
              </h2>
              <p
                className="font-body text-body-sm sky-muted-text"
                dir={card.rtl ? "rtl" : undefined}
              >
                {card.body}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
