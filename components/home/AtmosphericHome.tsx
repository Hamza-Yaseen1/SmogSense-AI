"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleHelp,
  CloudRain,
  Droplets,
  Info,
  RadioTower,
  Share2,
  Thermometer,
  Wind,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { ATMOSPHERES } from "../../lib/atmospheres";
import { formatMae, formatPm } from "../../lib/format";
import { StateSwitcher } from "../ui/StateSwitcher";
import { TrendSparkChart } from "../dashboard/TrendSparkChart";

const NOT_AVAILABLE = "Not available in prototype";

const WEATHER_METRICS = [
  { label: "Temperature", Icon: Thermometer },
  { label: "Humidity", Icon: Droplets },
  { label: "Wind speed", Icon: Wind },
  { label: "Precipitation", Icon: CloudRain },
];

export function AtmosphericHome() {
  const {
    activeCity,
    atmosphere,
    setAtmosphere,
    isRefreshing,
    refreshLatest,
  } = useApp();
  const cfg = ATMOSPHERES[atmosphere];

  const forecastValue = activeCity.forecast.predictedMean;
  const observedValue = activeCity.reading.value;
  const forecastText = formatPm(forecastValue);
  const observedText = formatPm(observedValue);
  const mae = formatMae(activeCity.modelInfo.mae);
  const sourceTimestamp =
    activeCity.forecast.basedOnDataUpTo ??
    (activeCity.reading.recordedAt !== NOT_AVAILABLE
      ? activeCity.reading.recordedAt
      : null);
  const sourceText =
    activeCity.reading.source && activeCity.reading.source !== "Not available"
      ? activeCity.reading.source
      : NOT_AVAILABLE;

  const aqNote =
    forecastValue === null
      ? "Next-day forecast unavailable — review the latest observation and historical trend instead."
      : cfg.aqEn;
  const conditionBase = cfg.conditionEn.split(" · Temp:")[0];
  const conditionSuffix = cfg.conditionEn.slice(conditionBase.length);

  return (
    <>
      <StateSwitcher active={atmosphere} onChange={setAtmosphere} />

      <main className="px-4 sm:px-8 pt-8 sm:pt-10 pb-8 max-w-[1320px] w-full mx-auto flex flex-col gap-8 sm:gap-10 flex-1">
        {/* Open-sky hero + floating frosted-glass cluster */}
        <section className="flex flex-wrap items-center justify-between gap-8 py-2 sm:py-4">
          <div className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-col gap-4 w-full max-w-[600px] anim-rise">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-full sun-orb-glow shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-headline text-display-md text-white tracking-tight">
                    {activeCity.name}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-on-mint font-label text-label-sm">
                    Next-day daily mean PM2.5
                  </span>
                </div>
                <p className="font-body text-body-md sky-muted-text mt-0.5">
                  {conditionBase}
                  <span className="hidden sm:inline">{conditionSuffix}</span>
                </p>
              </div>
            </div>

            <div
              key={activeCity.id}
              className="flex items-baseline gap-3 pt-1 anim-rise"
            >
              <span className="font-headline text-display-lg text-white tabular-nums">
                {forecastValue === null ? "—" : forecastText}
              </span>
              <span className="font-headline text-headline-md sky-accent-text">
                µg/m³
              </span>
            </div>

            <span className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-on-mint font-label text-label-sm self-start">
              Next-day daily mean PM2.5
            </span>

            <div className="sky-glass-soft rounded-xl px-4 py-2.5 inline-flex items-start sm:items-center gap-2.5 w-fit max-w-full">
              <Info
                className="h-[18px] w-[18px] shrink-0 sky-accent-text mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="font-body text-body-sm text-white">{aqNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/planner"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-mint text-on-mint font-label text-label-lg hover:opacity-95 transition"
              >
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>Open School &amp; Family Planner</span>
              </Link>
              <div className="grid grid-cols-2 gap-3 w-full sm:contents">
                <Link
                  href="/alert"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 sm:px-4 py-2.5 rounded-xl sky-pill font-label text-label-lg text-center"
                >
                  <Share2 className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Alert Card</span>
                  <span className="hidden sm:inline">Shareable Smog Alert Card</span>
                </Link>
                <Link
                  href="/explain"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 sm:px-4 py-2.5 rounded-xl sky-pill font-label text-label-lg text-center"
                >
                  <CircleHelp className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span>Why this forecast?</span>
                </Link>
              </div>
            </div>
          </div>

          <aside className="w-full max-w-[440px] flex flex-col gap-3.5 lg:ms-auto">
            <article className="sky-glass-card rounded-2xl p-5 flex flex-col gap-3 anim-rise delay-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-title-md text-white">
                    Latest observed PM2.5
                  </h2>
                  <p className="font-body text-body-sm sky-muted-text">
                    Illustrative station reading
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshLatest(activeCity.id)}
                  disabled={isRefreshing}
                  aria-label="Refresh latest observation"
                  title="Refresh latest observation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-mint transition hover:bg-white/10 disabled:opacity-70"
                >
                  <RadioTower
                    className={`h-5 w-5 ${isRefreshing ? "animate-pulse" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-display-md text-white tabular-nums">
                  {observedValue === null ? "—" : observedText}
                </span>
                <span className="font-headline text-title-md sky-accent-text">
                  µg/m³
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5 border-t sky-divider">
                <span className="font-body text-body-sm sky-muted-text">
                  Source
                </span>
                <span className="font-label text-label-sm text-white text-end">
                  {sourceText}
                </span>
              </div>
            </article>

            <div className="grid grid-cols-2 gap-3">
              {WEATHER_METRICS.map(({ label, Icon }, index) => (
                <div
                  key={label}
                  className={`sky-glass-card rounded-2xl p-4 flex flex-col gap-1.5 anim-rise delay-${
                    Math.min(index + 1, 3)
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm sky-muted-text">
                      {label}
                    </span>
                    <Icon
                      className="h-[18px] w-[18px] shrink-0 sky-accent-text"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-label text-label-sm text-white">
                    {NOT_AVAILABLE}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </section>

        {/* Historical chart + action / provenance column */}
        <section className="grid grid-cols-12 gap-6 items-stretch pt-0 sm:pt-2">
          <article className="col-span-12 lg:col-span-8 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 anim-rise delay-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-headline-md text-white">
                  <span className="sm:hidden">Historical PM2.5 trend</span>
                  <span className="hidden sm:inline">
                    Historical PM2.5 trend (synthetic sample)
                  </span>
                </h2>
                <p className="hidden sm:block font-body text-body-sm sky-muted-text">
                  Daily mean (µg/m³). Dashed forecast shown where aggregation
                  matches.
                </p>
              </div>
              <span className="sm:hidden font-label text-label-sm sky-accent-text">
                Synthetic
              </span>
              <div className="hidden sm:flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                  <span className="w-4 h-0.5 bg-mint inline-block" />
                  <span>Observed</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                  <span className="w-4 h-0 border-t-2 border-dashed border-[#E5A34B] inline-block" />
                  <span>Forecast</span>
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-0 sm:min-w-[560px]">
                <TrendSparkChart
                  key={`${activeCity.id}-${forecastValue}-${activeCity.homeHistory.map((p) => p.value).join(",")}`}
                  history={activeCity.homeHistory}
                  forecastValue={forecastValue}
                />
              </div>
            </div>
          </article>

          <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
            <article className="hidden lg:flex sky-glass-card rounded-2xl p-5 flex-col gap-2.5 flex-1 justify-between anim-rise delay-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-md text-white">
                  Why This Forecast?
                </h3>
                <BrainIcon />
              </div>
              <p className="font-body text-body-sm sky-muted-text">
                General feature importance and model limitations without
                invented accuracy or causal claims.
              </p>
              <Link
                href="/explain"
                className="font-label text-label-sm sky-accent-text hover:underline inline-flex items-center gap-1 w-fit"
              >
                <span>Explore model factors</span>
                <ArrowRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </Link>
            </article>

            <article className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2.5 anim-rise delay-3">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-body-sm sky-muted-text">
                    Forecast date
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {activeCity.forecast.targetDate || NOT_AVAILABLE}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-body-sm sky-muted-text">
                    Model error (MAE)
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {mae
                      ? `${mae} ${activeCity.modelInfo.unit}`
                      : NOT_AVAILABLE}
                  </dd>
                </div>
                <div className="sm:col-span-2 flex flex-col gap-0.5 pt-2 sm:border-t sky-divider">
                  <dt className="font-body text-body-sm sky-muted-text">
                    Source timestamp
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {sourceTimestamp || NOT_AVAILABLE}
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}

function BrainIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="sky-accent-text shrink-0"
      aria-hidden="true"
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      <path d="M12 5v13" />
      <path d="M9 13a2 2 0 0 1 1.5-1.5" />
      <path d="M15 13a2 2 0 0 0-1.5-1.5" />
    </svg>
  );
}
