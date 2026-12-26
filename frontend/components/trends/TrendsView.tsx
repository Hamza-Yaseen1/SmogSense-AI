"use client";

import { useState } from "react";
import { useApp } from "../providers/AppProvider";
import { getCommon } from "../../lib/copy";
import { createDemoCityById } from "../../lib/demo-data";
import { formatPm } from "../../lib/format";
import type { CityData, Lang } from "../../types/app";
import { CompareTrendsChart } from "./CompareTrendsChart";

type RangeKey = "7d" | "14d" | "30d";

const RANGES: { key: RangeKey; days: number }[] = [
  { key: "7d", days: 7 },
  { key: "14d", days: 14 },
  { key: "30d", days: 30 },
];

const COPY = {
  en: {
    rangeLabels: {
      "7d": "7 Days (Sample)",
      "14d": "14 Days",
      "30d": "30 Days",
    },
    titleShort: "Trends & City Comparison",
    titleLong: "Historical Trends & City Comparison",
    subtitle:
      "Synthetic daily mean PM2.5 observations vs next-day forecast. Illustrative cities only.",
    rangeAria: "Trend range",
    rangeNote: (days: number, synthetic: boolean) =>
      `Showing ${days}-day ${
        synthetic ? "illustrative" : "latest available"
      } daily mean (µg/m³) with Day -3 missing-observation gap.`,
    compareTitle: "Lahore vs Islamabad",
    syntheticSample: "(Synthetic Sample)",
    illustrative: "(Illustrative)",
    lahoreObs: "Lahore Obs",
    islamabadObs: "Islamabad Obs",
    forecast: "Forecast",
    missingTitle: "Missing-data policy",
    missingBody:
      "Gaps are shown explicitly rather than interpolated so station outages remain transparent.",
    illustrativeInline: " (Illustrative)",
    tomorrow: "tomorrow",
    latestObservation: "Latest observation:",
  },
  ur: {
    rangeLabels: {
      "7d": "7 دن (نمونہ)",
      "14d": "14 دن",
      "30d": "30 دن",
    },
    titleShort: "رجحانات اور شہروں کا موازنہ",
    titleLong: "تاریخی رجحانات اور شہروں کا موازنہ",
    subtitle:
      "مصنوعی یومیہ اوسط PM2.5 مشاہدات بمقابلہ اگلے دن کی پیش گوئی۔ صرف مثالی شہر۔",
    rangeAria: "رجحان کی مدت",
    rangeNote: (days: number, synthetic: boolean) =>
      `${days} دن کا ${
        synthetic ? "مثالی" : "تازہ ترین دستیاب"
      } یومیہ اوسط (µg/m³) دکھایا جا رہا ہے، دن -3 کے غائب مشاہدے کے وقفے کے ساتھ۔`,
    compareTitle: "لاہور بمقابلہ اسلام آباد",
    syntheticSample: "(مصنوعی نمونہ)",
    illustrative: "(مثالی)",
    lahoreObs: "لاہور مشاہدہ",
    islamabadObs: "اسلام آباد مشاہدہ",
    forecast: "پیش گوئی",
    missingTitle: "غائب ڈیٹا کی پالیسی",
    missingBody:
      "وقفے واضح طور پر دکھائے جاتے ہیں، انٹرپولیٹ نہیں کیے جاتے تاکہ اسٹیشن بندش شفاف رہے۔",
    illustrativeInline: " (مثالی)",
    tomorrow: "کل",
    latestObservation: "تازہ ترین مشاہدہ:",
  },
} as const;

export function TrendsView() {
  const { cities, lang } = useApp();
  const c = getCommon(lang);
  const t = COPY[lang];
  const [range, setRange] = useState<RangeKey>("7d");
  const activeRange = RANGES.find((item) => item.key === range) ?? RANGES[0];

  const lahore =
    cities.find((city) => city.id === "lahore") ??
    createDemoCityById("lahore");
  const islamabad =
    cities.find((city) => city.id === "islamabad") ??
    createDemoCityById("islamabad");

  const bothSynthetic = lahore.isSynthetic && islamabad.isSynthetic;
  const rangeNote = t.rangeNote(activeRange.days, bothSynthetic);

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card no-hover-lift relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="header-visual" aria-hidden="true">
          <img
            src="/images/trends-smog-street.webp"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: "center 62%" }}
          />
        </div>
        <div className="relative z-10 flex flex-col gap-1.5 max-w-[720px]">
          <h1 className="font-headline text-display-md text-white">
            <span className="sm:hidden">{t.titleShort}</span>
            <span className="hidden sm:inline">{t.titleLong}</span>
          </h1>
          <p className="font-body text-body-md sky-muted-text">{t.subtitle}</p>
        </div>
        <div
          className="relative z-10 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.rangeAria}
        >
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={range === item.key}
              onClick={() => setRange(item.key)}
              className={`min-h-[40px] px-3 sm:px-4 py-2 rounded-full font-label text-label-sm ${
                range === item.key ? "sky-pill-active" : "sky-pill"
              }`}
            >
              {t.rangeLabels[item.key]}
            </button>
          ))}
        </div>
      </section>

      <section className="reveal-up grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-8 min-w-0 sky-glass-card rounded-2xl p-4 sm:p-6 flex flex-col gap-4 anim-rise delay-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-white">
                {t.compareTitle}{" "}
                <span className="hidden sm:inline">
                  {bothSynthetic ? t.syntheticSample : t.illustrative}
                </span>
              </h2>
              <p id="range-note" className="hidden sm:block font-body text-body-sm sky-muted-text">
                {rangeNote}
              </p>
            </div>
            <div className="hidden sm:flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0.5 bg-mint inline-block" />
                {t.lahoreObs}
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0.5 bg-[#94B8B4] inline-block" />
                {t.islamabadObs}
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0 border-t-2 border-dashed border-[#E5A34B] inline-block" />
                {t.forecast}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-0 sm:min-w-[560px]">
              <CompareTrendsChart
                key={`${range}-${lahore.id}-${islamabad.id}-${lahore.reading.value}-${islamabad.reading.value}-${lang}`}
                days={activeRange.days}
                lahore={lahore}
                islamabad={islamabad}
                lang={lang}
              />
            </div>
          </div>
        </article>

        <aside className="col-span-12 lg:col-span-4 grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:gap-4">
          <CityTrendCard city={lahore} lang={lang} className="anim-rise delay-2" />
          <CityTrendCard city={islamabad} lang={lang} className="anim-rise delay-3" />
          <div className="hidden lg:flex sky-glass-card rounded-2xl p-5 flex-col gap-1.5 anim-rise delay-3">
            <h3 className="font-headline text-title-md text-white">
              {t.missingTitle}
            </h3>
            <p className="font-body text-body-sm sky-muted-text">
              {t.missingBody}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function CityTrendCard({
  city,
  lang,
  className = "",
}: {
  city: CityData;
  lang: Lang;
  className?: string;
}) {
  const c = getCommon(lang);
  const t = COPY[lang];
  const forecast = city.forecast.predictedMean;
  const latest = city.reading.value;
  return (
    <div className={`sky-glass-card rounded-2xl p-4 lg:p-5 flex flex-col gap-2 min-w-0 ${className}`}>
      <span className="font-body text-body-sm sky-muted-text">
        {lang === "ur" ? city.nameUr : city.name}
        <span className="hidden lg:inline">
          {city.isSynthetic ? t.illustrativeInline : ""}
        </span>
      </span>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="font-headline text-[28px] leading-[32px] lg:text-display-md text-white tabular-nums">
          {forecast === null ? "—" : formatPm(forecast)}
        </span>
        <span className="font-headline text-[14px] leading-[18px] lg:text-title-md sky-accent-text">
          µg/m³<span className="hidden lg:inline"> {t.tomorrow}</span>
        </span>
      </div>
      <span className="hidden lg:block font-body text-body-sm sky-muted-text">
        {t.latestObservation}{" "}
        {latest === null
          ? c.notAvailable
          : `${formatPm(latest)} µg/m³`}
      </span>
    </div>
  );
}
