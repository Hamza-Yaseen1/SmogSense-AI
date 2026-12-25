"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleHelp,
  Clock3,
  CloudRain,
  Droplets,
  Info,
  RadioTower,
  Share2,
  Sparkles,
  Thermometer,
  Wind,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { ATMOSPHERES } from "../../lib/atmospheres";
import { getCommon, localizeDataText } from "../../lib/copy";
import { formatDateTime, formatMae, formatPm } from "../../lib/format";
import { TrendSparkChart } from "../dashboard/TrendSparkChart";

const NOT_AVAILABLE = "Not available in prototype";

const COPY = {
  en: {
    badge: "Next-day daily mean PM2.5",
    forecastUnavailable:
      "Next-day forecast unavailable — review the latest observation and historical trend instead.",
    planner: "Open School & Family Planner",
    alertShort: "Alert Card",
    alert: "Shareable Smog Alert Card",
    why: "Why this forecast?",
    latestObserved: "Latest observed PM2.5",
    freshness: {
      fresh: "Fresh",
      delayed: "Delayed",
      unavailable: "Unavailable",
    },
    refresh: "Refresh latest observation",
    modelLabel: "Model",
    previousDataLabel: "Previous data used",
    previousDataValue: "Last 7 days of daily observations",
    upTo: (date: string) => `up to ${date}`,
    maeCardLabel: "Mean Absolute Error (MAE)",
    metrics: ["Temperature", "Humidity", "Wind speed", "Precipitation"],
    trendTitleShort: "Historical PM2.5 trend",
    trendTitleLong: "Historical PM2.5 trend (synthetic sample)",
    trendDesc:
      "Daily mean (µg/m³). Dashed forecast shown where aggregation matches.",
    synthetic: "Synthetic",
    observed: "Observed",
    forecast: "Forecast",
    whyTitle: "Why This Forecast?",
    whyDesc:
      "General feature importance and model limitations without invented accuracy or causal claims.",
    explore: "Explore model factors",
    forecastDate: "Forecast date",
    maeLabel: "Model error (MAE)",
    sourceTimestamp: "Source timestamp",
    visualTag: "Visual note",
    visualTitle: "Clearer mornings begin with everyday choices",
    visualDesc:
      "From green spaces to daily routines — a visual companion to the planner.",
    visualCta: "Open School & Family Planner",
    visualAlt: "Minar-e-Pakistan rising above a green park in Lahore",
  },
  ur: {
    badge: "اگلے دن کا یومیہ اوسط PM2.5",
    forecastUnavailable:
      "اگلے دن کی پیش گوئی دستیاب نہیں — حالیہ مشاہدہ اور تاریخی رجحان دیکھیں۔",
    planner: "اسکول اور فیملی پلانر کھولیں",
    alertShort: "الرٹ کارڈ",
    alert: "شیئر کے قابل سموگ الرٹ کارڈ",
    why: "یہ پیش گوئی کیوں؟",
    latestObserved: "تازہ ترین مشاہدہ شدہ PM2.5",
    freshness: {
      fresh: "تازہ",
      delayed: "تاخیر شدہ",
      unavailable: "دستیاب نہیں",
    },
    refresh: "تازہ ترین مشاہدہ اپ ڈیٹ کریں",
    modelLabel: "ماڈل",
    previousDataLabel: "استعمال شدہ پچھلا ڈیٹا",
    previousDataValue: "گزشتہ 7 دن کے یومیہ مشاہدات",
    upTo: (date: string) => `${date} تک`,
    maeCardLabel: "اوسط مطلق غلطی (MAE)",
    metrics: ["درجہ حرارت", "نمی", "ہوا کی رفتار", "بارش"],
    trendTitleShort: "تاریخی PM2.5 رجحان",
    trendTitleLong: "تاریخی PM2.5 رجحان (مصنوعی نمونہ)",
    trendDesc:
      "یومیہ اوسط (µg/m³)۔ ڈیش والی پیش گوئی وہاں دکھائی گئی ہے جہاں جمع بندی مطابقت رکھتی ہے۔",
    synthetic: "مصنوعی",
    observed: "مشاہدہ",
    forecast: "پیش گوئی",
    whyTitle: "یہ پیش گوئی کیوں؟",
    whyDesc:
      "عمومی خصوصیات کی اہمیت اور ماڈل کی حدود، بغیر من گھڑت درستگی یا وجہ کے دعووں کے۔",
    explore: "ماڈل عوامل دیکھیں",
    forecastDate: "پیش گوئی کی تاریخ",
    maeLabel: "ماڈل غلطی (MAE)",
    sourceTimestamp: "ماخذ کا وقت",
    visualTag: "بصری نوٹ",
    visualTitle: "صاف صبحیں روزمرہ کے انتخاب سے شروع ہوتی ہیں",
    visualDesc:
      "سرسبز مقامات سے روزمرہ معمولات تک — پلانر کا بصری ساتھی۔",
    visualCta: "اسکول اور فیملی پلانر کھولیں",
    visualAlt: "لاہور کے سرسبز پارک میں مینار پاکستان",
  },
} as const;

const WEATHER_ICONS = [Thermometer, Droplets, Wind, CloudRain];

const STATUS_STYLES = {
  fresh: "bg-mint text-on-mint",
  delayed: "bg-[#FFF2DC] text-[#75450D]",
  unavailable: "bg-white/15 text-white border border-white/15",
} as const;

export function AtmosphericHome() {
  const { activeCity, atmosphere, isRefreshing, refreshLatest, lang } = useApp();
  const cfg = ATMOSPHERES[atmosphere];
  const t = COPY[lang];
  const c = getCommon(lang);

  const forecastValue = activeCity.forecast.predictedMean;
  const observedValue = activeCity.reading.value;
  const forecastText = formatPm(forecastValue);
  const observedText = formatPm(observedValue);
  const mae = formatMae(activeCity.modelInfo.mae);
  const baseDateRaw =
    activeCity.forecast.basedOnDataUpTo ?? activeCity.reading.recordedAtIso;
  const baseDateText = baseDateRaw
    ? (formatDateTime(baseDateRaw, lang)?.date ??
      localizeDataText(lang, baseDateRaw))
    : null;
  const sourceTimestamp =
    activeCity.forecast.basedOnDataUpTo ??
    (activeCity.reading.recordedAt !== NOT_AVAILABLE
      ? activeCity.reading.recordedAt
      : null);
  const sourceText =
    activeCity.reading.source && activeCity.reading.source !== "Not available"
      ? localizeDataText(lang, activeCity.reading.source)
      : c.notAvailable;

  const aqNote = forecastValue === null ? t.forecastUnavailable : cfg[lang === "ur" ? "aqUr" : "aqEn"];
  const conditionRaw = cfg[lang === "ur" ? "conditionUr" : "conditionEn"];
  const conditionMarker = lang === "ur" ? " · درجہ حرارت:" : " · Temp:";
  const conditionBase = conditionRaw.split(conditionMarker)[0];
  const conditionSuffix = conditionRaw.slice(conditionBase.length);
  const cityName = lang === "ur" ? activeCity.nameUr : activeCity.name;
  const stationName = localizeDataText(lang, activeCity.station);
  const stationLine =
    stationName && stationName !== cityName
      ? `${cityName} · ${stationName}`
      : cityName;
  const freshness = activeCity.reading.status;
  const statusStyle = STATUS_STYLES[freshness] ?? STATUS_STYLES.unavailable;
  const formattedWeatherTime = formatDateTime(
    activeCity.reading.recordedAtIso ?? activeCity.reading.recordedAt,
    lang
  );
  const weatherDateTime = formattedWeatherTime
    ? `${formattedWeatherTime.numericDate} • ${formattedWeatherTime.time}`
    : c.notAvailable;
  const weatherTexts = [
    activeCity.weather?.temperatureC === null ||
    activeCity.weather?.temperatureC === undefined
      ? c.notAvailable
      : `${activeCity.weather.temperatureC.toFixed(1)} °C`,
    activeCity.weather?.humidityPercent === null ||
    activeCity.weather?.humidityPercent === undefined
      ? c.notAvailable
      : `${activeCity.weather.humidityPercent.toFixed(1)} %`,
    activeCity.weather?.windSpeedKmh === null ||
    activeCity.weather?.windSpeedKmh === undefined
      ? c.notAvailable
      : `${activeCity.weather.windSpeedKmh.toFixed(1)} km/h`,
    activeCity.weather?.precipitationMm === null ||
    activeCity.weather?.precipitationMm === undefined
      ? c.notAvailable
      : `${activeCity.weather.precipitationMm.toFixed(1)} mm`,
  ];

  return (
    <>
      <main className="px-4 sm:px-8 pt-6 sm:pt-8 pb-8 max-w-[1320px] w-full mx-auto flex flex-col gap-8 sm:gap-10 flex-1">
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
                    {cityName}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-on-mint font-label text-label-sm">
                    {t.badge}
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
              <span className="stat-pop font-headline text-display-lg text-white tabular-nums">
                {forecastValue === null ? "—" : forecastText}
              </span>
              <span className="font-headline text-headline-md sky-accent-text">
                µg/m³
              </span>
            </div>

            <span className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-on-mint font-label text-label-sm self-start">
              {t.badge}
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="sky-glass-soft rounded-xl px-3.5 py-2.5 flex flex-col gap-0.5 min-w-0">
                <span className="font-body text-[11px] leading-[16px] sky-muted-text">
                  {t.previousDataLabel}
                </span>
                <span className="font-label text-label-sm text-white">
                  {t.previousDataValue}
                  {baseDateText ? (
                    <span className="sky-muted-text">
                      {" · "}
                      {t.upTo(baseDateText)}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="sky-glass-soft rounded-xl px-3.5 py-2.5 flex flex-col gap-0.5 min-w-0">
                <span className="font-body text-[11px] leading-[16px] sky-muted-text">
                  {t.maeCardLabel}
                </span>
                <span className="font-label text-label-sm text-white tabular-nums">
                  {mae
                    ? `${mae} ${activeCity.modelInfo.unit}`
                    : c.notAvailable}
                </span>
              </div>
            </div>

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
                className="cta-shine inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-mint text-on-mint font-label text-label-lg hover:opacity-95 transition"
              >
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>{t.planner}</span>
              </Link>
              <div className="grid grid-cols-2 gap-3 w-full sm:contents">
                <Link
                  href="/alert"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 sm:px-4 py-2.5 rounded-xl sky-pill font-label text-label-lg text-center"
                >
                  <Share2 className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">{t.alertShort}</span>
                  <span className="hidden sm:inline">{t.alert}</span>
                </Link>
                <Link
                  href="/explain"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 sm:px-4 py-2.5 rounded-xl sky-pill font-label text-label-lg text-center"
                >
                  <CircleHelp className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span>{t.why}</span>
                </Link>
              </div>
            </div>
          </div>

          <aside className="w-full max-w-[440px] flex flex-col gap-3.5 lg:ms-auto">
            <article className="sky-glass-card rounded-2xl p-5 flex flex-col gap-3 anim-rise delay-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-title-md text-white">
                      {t.latestObserved}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap ${statusStyle}`}
                    >
                      <span
                        className="pulse-dot h-1.5 w-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      {t.freshness[freshness]}
                    </span>
                  </div>
                  <p className="font-body text-body-sm sky-muted-text">
                    {stationLine}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshLatest(activeCity.id)}
                  disabled={isRefreshing}
                  aria-label={t.refresh}
                  title={t.refresh}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-mint transition hover:bg-white/10 disabled:opacity-70"
                >
                  <RadioTower
                    className={`h-5 w-5 ${isRefreshing ? "animate-pulse" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <div key={activeCity.id} className="flex items-baseline gap-2">
                <span className="stat-pop font-headline text-display-md text-white tabular-nums">
                  {observedValue === null ? "—" : observedText}
                </span>
                <span className="font-headline text-title-md sky-accent-text">
                  µg/m³
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5 border-t sky-divider">
                <span className="font-body text-body-sm sky-muted-text">
                  {t.modelLabel}
                </span>
                <span className="font-label text-label-sm text-white text-end">
                  {sourceText}
                </span>
              </div>
            </article>

            <div className="grid grid-cols-2 gap-3">
              {t.metrics.map((label, index) => {
                const Icon = WEATHER_ICONS[index];
                return (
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
                    <span
                      dir="ltr"
                      className={`font-label text-label-sm text-white tabular-nums ${
                        lang === "ur" ? "text-end" : "text-start"
                      }`}
                    >
                      {weatherTexts[index]}
                    </span>
                    <span
                      dir="ltr"
                      className="inline-flex w-fit items-center gap-1.5 self-start rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-body text-[11px] leading-none sky-muted-text tabular-nums"
                    >
                      <Clock3
                        className="h-3 w-3 shrink-0 sky-accent-text"
                        aria-hidden="true"
                      />
                      <span>{weatherDateTime}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </aside>
        </section>

        {/* Historical chart + action / provenance column */}
        <section className="grid grid-cols-12 gap-6 items-stretch pt-0 sm:pt-2">
          <article className="col-span-12 lg:col-span-8 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 anim-rise delay-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-headline-md text-white">
                  <span className="sm:hidden">{t.trendTitleShort}</span>
                  <span className="hidden sm:inline">{t.trendTitleLong}</span>
                </h2>
                <p className="hidden sm:block font-body text-body-sm sky-muted-text">
                  {t.trendDesc}
                </p>
              </div>
              <span className="sm:hidden font-label text-label-sm sky-accent-text">
                {t.synthetic}
              </span>
              <div className="hidden sm:flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                  <span className="w-4 h-0.5 bg-mint inline-block" />
                  <span>{t.observed}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-white">
                  <span className="w-4 h-0 border-t-2 border-dashed border-[#E5A34B] inline-block" />
                  <span>{t.forecast}</span>
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-0 sm:min-w-[560px]">
                <TrendSparkChart
                  key={`${activeCity.id}-${forecastValue}-${activeCity.homeHistory.map((p) => p.value).join(",")}-${lang}`}
                  history={activeCity.homeHistory}
                  forecastValue={forecastValue}
                  lang={lang}
                />
              </div>
            </div>
          </article>

          <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
            <article className="hidden lg:flex sky-glass-card rounded-2xl p-5 flex-col gap-2.5 flex-1 justify-between anim-rise delay-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-md text-white">
                  {t.whyTitle}
                </h3>
                <BrainIcon />
              </div>
              <p className="font-body text-body-sm sky-muted-text">
                {t.whyDesc}
              </p>
              <Link
                href="/explain"
                className="font-label text-label-sm sky-accent-text hover:underline inline-flex items-center gap-1 w-fit"
              >
                <span>{t.explore}</span>
                <ArrowRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </Link>
            </article>

            <article className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2.5 anim-rise delay-3">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-body-sm sky-muted-text">
                    {t.forecastDate}
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {activeCity.forecast.targetDate
                      ? localizeDataText(lang, activeCity.forecast.targetDate)
                      : c.notAvailable}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-body-sm sky-muted-text">
                    {t.maeLabel}
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {mae
                      ? `${mae} ${activeCity.modelInfo.unit}`
                      : c.notAvailable}
                  </dd>
                </div>
                <div className="sm:col-span-2 flex flex-col gap-0.5 pt-2 sm:border-t sky-divider">
                  <dt className="font-body text-body-sm sky-muted-text">
                    {t.sourceTimestamp}
                  </dt>
                  <dd className="font-label text-label-sm text-white break-words">
                    {sourceTimestamp
                      ? localizeDataText(lang, sourceTimestamp)
                      : c.notAvailable}
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </section>

        {/* Editorial visual note linking air awareness to everyday planning */}
        <section className="visual-card reveal-scale grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl">
          <div className="relative min-h-[230px] sm:min-h-[270px] md:min-h-[330px] md:col-span-5 overflow-hidden">
            <img
              src="/images/home-lahore-park.webp"
              alt={t.visualAlt}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: "center 52%" }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="relative z-10 md:col-span-7 p-5 sm:p-8 flex flex-col items-start justify-center gap-3">
            <span className="visual-tag inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 font-label text-label-sm text-white">
              <Sparkles
                className="h-3.5 w-3.5 sky-accent-text"
                aria-hidden="true"
              />
              {t.visualTag}
            </span>
            <h2 className="font-headline text-headline-lg text-white">
              {t.visualTitle}
            </h2>
            <p className="font-body text-body-md sky-muted-text">
              {t.visualDesc}
            </p>
            <Link
              href="/planner"
              className="cta-shine inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-mint text-on-mint font-label text-label-lg hover:opacity-95 transition"
            >
              <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>{t.visualCta}</span>
            </Link>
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
