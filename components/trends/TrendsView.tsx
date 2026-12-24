"use client";

import { useState } from "react";
import { useApp } from "../providers/AppProvider";
import { createDemoCityById } from "../../lib/demo-data";
import { formatPm } from "../../lib/format";
import type { CityData } from "../../types/app";
import { CompareTrendsChart } from "./CompareTrendsChart";

type RangeKey = "7d" | "14d" | "30d";

const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: "7d", label: "7 Days (Sample)", days: 7 },
  { key: "14d", label: "14 Days", days: 14 },
  { key: "30d", label: "30 Days", days: 30 },
];

export function TrendsView() {
  const { cities } = useApp();
  const [range, setRange] = useState<RangeKey>("7d");
  const activeRange = RANGES.find((item) => item.key === range) ?? RANGES[0];

  const lahore =
    cities.find((city) => city.id === "lahore") ??
    createDemoCityById("lahore");
  const islamabad =
    cities.find((city) => city.id === "islamabad") ??
    createDemoCityById("islamabad");

  const bothSynthetic = lahore.isSynthetic && islamabad.isSynthetic;
  const rangeNote = `Showing ${activeRange.days}-day ${
    bothSynthetic ? "illustrative" : "latest available"
  } daily mean (µg/m³) with Day -3 missing-observation gap.`;

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-display-md text-white">
            <span className="sm:hidden">Trends &amp; City Comparison</span>
            <span className="hidden sm:inline">
              Historical Trends &amp; City Comparison
            </span>
          </h1>
          <p className="font-body text-body-md sky-muted-text">
            Synthetic daily mean PM2.5 observations vs next-day forecast.
            Illustrative prototype cities only.
          </p>
        </div>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Trend range"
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
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-8 min-w-0 sky-glass-card rounded-2xl p-4 sm:p-6 flex flex-col gap-4 anim-rise delay-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-white">
                Lahore vs Islamabad{" "}
                <span className="hidden sm:inline">
                  {bothSynthetic ? "(Synthetic Sample)" : "(Illustrative)"}
                </span>
              </h2>
              <p id="range-note" className="hidden sm:block font-body text-body-sm sky-muted-text">
                {rangeNote}
              </p>
            </div>
            <div className="hidden sm:flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0.5 bg-mint inline-block" />
                Lahore Obs
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0.5 bg-[#94B8B4] inline-block" />
                Islamabad Obs
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                <span className="w-4 h-0 border-t-2 border-dashed border-[#E5A34B] inline-block" />
                Forecast
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-0 sm:min-w-[560px]">
              <CompareTrendsChart
                key={`${range}-${lahore.id}-${islamabad.id}-${lahore.reading.value}-${islamabad.reading.value}`}
                days={activeRange.days}
                lahore={lahore}
                islamabad={islamabad}
              />
            </div>
          </div>
        </article>

        <aside className="col-span-12 lg:col-span-4 grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:gap-4">
          <CityTrendCard city={lahore} className="anim-rise delay-2" />
          <CityTrendCard city={islamabad} className="anim-rise delay-3" />
          <div className="hidden lg:flex sky-glass-card rounded-2xl p-5 flex-col gap-1.5 anim-rise delay-3">
            <h3 className="font-headline text-title-md text-white">
              Missing-data policy
            </h3>
            <p className="font-body text-body-sm sky-muted-text">
              Gaps are shown explicitly rather than interpolated so station
              outages remain transparent.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function CityTrendCard({
  city,
  className = "",
}: {
  city: CityData;
  className?: string;
}) {
  const forecast = city.forecast.predictedMean;
  const latest = city.reading.value;
  return (
    <div className={`sky-glass-card rounded-2xl p-4 lg:p-5 flex flex-col gap-2 min-w-0 ${className}`}>
      <span className="font-body text-body-sm sky-muted-text">
        {city.name}
        <span className="hidden lg:inline"> {city.isSynthetic ? "(Illustrative)" : ""}</span>
      </span>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="font-headline text-[28px] leading-[32px] lg:text-display-md text-white tabular-nums">
          {forecast === null ? "—" : formatPm(forecast)}
        </span>
        <span className="font-headline text-[14px] leading-[18px] lg:text-title-md sky-accent-text">
          µg/m³<span className="hidden lg:inline"> tomorrow</span>
        </span>
      </div>
      <span className="hidden lg:block font-body text-body-sm sky-muted-text">
        Latest observation:{" "}
        {latest === null ? "Not available in prototype" : `${formatPm(latest)} µg/m³`}
      </span>
    </div>
  );
}
