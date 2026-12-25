"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock3, RefreshCw, WifiOff } from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { getCommon, localizeDataText } from "../../lib/copy";
import { formatPm } from "../../lib/format";
import { Modal } from "../ui/Modal";

type StateId =
  | "loading"
  | "weather"
  | "air"
  | "delayed"
  | "missing-forecast"
  | "network";

const STATE_IDS: StateId[] = [
  "loading",
  "weather",
  "air",
  "delayed",
  "missing-forecast",
  "network",
];

const COPY = {
  en: {
    title: "System & Resilience States",
    desc: "Neutral atmospheric fallback when live weather or air-quality feeds are unavailable.",
    badge: "Neutral Atmospheric Fallback",
    previewTitle: "State preview",
    cards: {
      loading: {
        title: "1. Loading Skeleton",
        body: "",
      },
      weather: {
        title: "2. Weather API Unavailable",
        body: "Displays neutral misty-sky backdrop while keeping PM2.5 forecast independent.",
      },
      air: {
        title: "3. Air-Quality Data Unavailable",
        body: 'Shows explicit "Not available" state rather than guessing or interpolating values.',
      },
      delayed: {
        title: "4. Delayed Observations",
        body: "Flags stale station timestamps clearly alongside the latest valid reading.",
      },
      "missing-forecast": {
        title: "5. Missing Forecast",
        body: "Hides next-day PM2.5 hero number and directs users to historical observations.",
      },
      network: {
        title: "6. Network Error & Demo Mode",
        body: "Offers retry action or switch to clearly labelled synthetic historical demonstration mode.",
      },
    },
    retryToast: "Retrying backend API…",
    demoToast: "Synthetic demonstration mode is active.",
    loadingDesc: "Loading the latest observation and next-day forecast surface.",
    weatherPreviewTitle: "Neutral misty-sky backdrop",
    weatherPreviewBody:
      "Weather variables are unavailable in this preview, while the air-quality forecast stays independent.",
    forecastPmLabel: "Next-day forecast PM2.5",
    weatherNote:
      "Weather inputs show “Not available in prototype” instead of guessed values.",
    observedPmLabel: "Latest observed PM2.5",
    airBodyPrefix:
      "Station observations are shown explicitly as unavailable rather than guessed or interpolated. The next-day forecast remains: ",
    delayedBadge: "Delayed observation",
    latestValidPrefix: "Latest valid reading — ",
    recordedPrefix: "Recorded: ",
    delayedNote:
      "When a station feed is stale, the last valid measurement stays visible with a clear delayed flag.",
    missingLabel: "Next-day daily mean PM2.5",
    missingValue: "Not available",
    missingNote:
      "The hero forecast number is hidden when a forecast is missing.",
    latestHistorical: "Latest valid historical observation: ",
    viewHistory: "View historical observations",
    networkOffline: "Backend API unreachable",
    networkOnline: "Backend API connected",
    networkOfflineBody:
      "Live feed is offline; synthetic sample data is shown.",
    networkOnlineBody: "Live data loaded from the configured backend.",
    networkDesc:
      "Retry the live backend, or continue with the clearly labelled synthetic demonstration dataset.",
    retryApi: "Retry API",
    continueDemo: "Continue in Demo Mode",
  },
  ur: {
    title: "سسٹم اور لچکدار حالتیں",
    desc: "جب لائیو موسم یا فضائی معیار کی فیڈز دستیاب نہ ہوں تو غیر جانبدار ماحولیاتی متبادل۔",
    badge: "غیر جانبدار ماحولیاتی متبادل",
    previewTitle: "حالت کا پیش نظارہ",
    cards: {
      loading: {
        title: "1. لوڈنگ اسکیلیٹن",
        body: "",
      },
      weather: {
        title: "2. موسمی API دستیاب نہیں",
        body: "غیر جانبدار دھندلے آسمان کا پس منظر دکھاتا ہے جبکہ PM2.5 پیش گوئی آزاد رہتی ہے۔",
      },
      air: {
        title: "3. فضائی معیار کا ڈیٹا دستیاب نہیں",
        body: 'قیمتوں کا اندازہ یا انٹرپولیشن کرنے کے بجائے واضح "دستیاب نہیں" حالت دکھاتا ہے۔',
      },
      delayed: {
        title: "4. تاخیر شدہ مشاہدات",
        body: "تازہ ترین درست ریڈنگ کے ساتھ پرانے اسٹیشن اوقات کو واضح طور پر نشان زد کرتا ہے۔",
      },
      "missing-forecast": {
        title: "5. پیش گوئی غائب",
        body: "اگلے دن کا PM2.5 ہیرو نمبر چھپاتا ہے اور صارفین کو تاریخی مشاہدات کی طرف بھیجتا ہے۔",
      },
      network: {
        title: "6. نیٹ ورک خرابی اور ڈیمو موڈ",
        body: "دوبارہ کوشش کا آپشن یا واضح طور پر نشان زد مصنوعی تاریخی ڈیمو موڈ میں جانے کا اختیار دیتا ہے۔",
      },
    },
    retryToast: "بیک اینڈ API سے دوبارہ کوشش ہو رہی ہے…",
    demoToast: "مصنوعی ڈیمو موڈ فعال ہے۔",
    loadingDesc: "تازہ ترین مشاہدہ اور اگلے دن کی پیش گوئی لوڈ ہو رہی ہے۔",
    weatherPreviewTitle: "غیر جانبدار دھندلا آسمانی پس منظر",
    weatherPreviewBody:
      "اس پیش نظارے میں موسمی متغیرات دستیاب نہیں، جبکہ فضائی معیار کی پیش گوئی آزاد رہتی ہے۔",
    forecastPmLabel: "اگلے دن کی پیش گوئی PM2.5",
    weatherNote:
      "موسمی ان پٹس اندازے کے بجائے “پروٹوٹائپ میں دستیاب نہیں” دکھاتے ہیں۔",
    observedPmLabel: "تازہ ترین مشاہدہ شدہ PM2.5",
    airBodyPrefix:
      "اسٹیشن مشاہدات واضح طور پر دستیاب نہ ہونے کے طور پر دکھائے جاتے ہیں، اندازہ یا انٹرپولیشن نہیں کیا جاتا۔ اگلے دن کی پیش گوئی برقرار ہے: ",
    delayedBadge: "تاخیر شدہ مشاہدہ",
    latestValidPrefix: "تازہ ترین درست ریڈنگ — ",
    recordedPrefix: "ریکارڈ شدہ: ",
    delayedNote:
      "جب اسٹیشن فیڈ پرانی ہو تو آخری درست پیمائش واضح تاخیری نشان کے ساتھ نظر آتی رہتی ہے۔",
    missingLabel: "اگلے دن کا یومیہ اوسط PM2.5",
    missingValue: "دستیاب نہیں",
    missingNote:
      "پیش گوئی غائب ہونے پر ہیرو پیش گوئی نمبر چھپا دیا جاتا ہے۔",
    latestHistorical: "تازہ ترین درست تاریخی مشاہدہ: ",
    viewHistory: "تاریخی مشاہدات دیکھیں",
    networkOffline: "بیک اینڈ API دستیاب نہیں",
    networkOnline: "بیک اینڈ API منسلک ہے",
    networkOfflineBody:
      "لائیو فیڈ آف لائن ہے؛ مصنوعی نمونہ ڈیٹا دکھایا جا رہا ہے۔",
    networkOnlineBody: "لائیو ڈیٹا کنفیگرڈ بیک اینڈ سے لوڈ ہو گیا۔",
    networkDesc:
      "لائیو بیک اینڈ سے دوبارہ کوشش کریں، یا واضح طور پر نشان زد مصنوعی ڈیمو ڈیٹاسیٹ کے ساتھ جاری رکھیں۔",
    retryApi: "API دوبارہ کوشش",
    continueDemo: "ڈیمو موڈ میں جاری رکھیں",
  },
} as const;

export function StatesView() {
  const {
    activeCity,
    isDemo,
    apiError,
    retryApi,
    showToast,
    lang,
  } = useApp();
  const c = getCommon(lang);
  const t = COPY[lang];
  const [preview, setPreview] = useState<StateId | null>(null);

  const previewCard = preview
    ? { id: preview, ...t.cards[preview] }
    : null;
  const forecast = activeCity.forecast.predictedMean;
  const observed = activeCity.reading.value;
  const cityName = lang === "ur" ? activeCity.nameUr : activeCity.name;
  const forecastUnavailable =
    lang === "ur" ? "پروٹوٹائپ میں دستیاب نہیں" : "Not available in prototype";
  const recordedAt = activeCity.reading.recordedAt
    ? localizeDataText(lang, activeCity.reading.recordedAt)
    : forecastUnavailable;

  const handleRetry = () => {
    retryApi();
    setPreview(null);
    showToast(t.retryToast);
  };

  const handleDemoMode = () => {
    setPreview(null);
    showToast(t.demoToast);
  };

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card no-hover-lift relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4 anim-rise">
        <div className="header-visual" aria-hidden="true">
          <img
            src="/images/states-old-city.webp"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: "center 56%" }}
          />
        </div>
        <div className="relative z-10 max-w-[760px]">
          <h1 className="font-headline text-display-md text-white">{t.title}</h1>
          <p className="font-body text-body-md sky-muted-text">{t.desc}</p>
        </div>
        <span className="relative z-10 px-3 py-1 rounded-full bg-[#FFF2DC] text-[#75450D] font-label text-label-sm whitespace-nowrap">
          {t.badge}
        </span>
      </section>

      <section className="reveal-up grid grid-cols-1 md:grid-cols-3 gap-5">
        {STATE_IDS.map((id, index) => {
          const card = t.cards[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPreview(id)}
              aria-haspopup="dialog"
              className={`sky-glass-card rounded-2xl p-5 flex flex-col text-start w-full transition hover:-translate-y-0.5 hover:border-white/55 anim-rise ${
                id === "loading" ? "gap-3" : "gap-2"
              }`}
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              <h2 className="font-headline text-title-md text-white">
                {card.title}
              </h2>
              {id === "loading" ? (
                <>
                  <div className="h-8 w-2/3 rounded-lg bg-white/15 animate-pulse" />
                  <div className="h-4 w-full rounded bg-white/10 animate-pulse" />
                  <div className="h-4 w-4/5 rounded bg-white/10 animate-pulse" />
                </>
              ) : (
                <p className="font-body text-body-sm sky-muted-text">
                  {card.body}
                </p>
              )}
            </button>
          );
        })}
      </section>

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={previewCard?.title ?? t.previewTitle}
        maxWidthClass="max-w-lg"
      >
        {preview === "loading" && (
          <div className="space-y-4" aria-live="polite">
            <p className="font-body text-body-sm sky-muted-text">
              {t.loadingDesc}
            </p>
            <div className="space-y-3">
              <div className="h-8 w-2/3 rounded-lg bg-white/15 animate-pulse" />
              <div className="h-4 w-full rounded bg-white/10 animate-pulse" />
              <div className="h-4 w-4/5 rounded bg-white/10 animate-pulse" />
              <div className="h-28 w-full rounded-2xl bg-white/10 animate-pulse" />
            </div>
          </div>
        )}

        {preview === "weather" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#b4c5d8] to-[#edf0f3] p-5 text-[#102b2e]">
              <p className="font-headline text-title-md">
                {t.weatherPreviewTitle}
              </p>
              <p className="font-body text-body-sm mt-1 text-[#2d4548]">
                {t.weatherPreviewBody}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4 flex items-baseline justify-between gap-3">
              <span className="font-body text-body-sm sky-muted-text">
                {t.forecastPmLabel}
              </span>
              <span className="font-headline text-headline-md text-white tabular-nums">
                {forecast === null ? "—" : formatPm(forecast)}{" "}
                <span className="sky-accent-text text-title-md">µg/m³</span>
              </span>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.weatherNote}
            </p>
          </div>
        )}

        {preview === "air" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                {t.observedPmLabel}
              </p>
              <p className="font-headline text-headline-md text-white mt-1">
                {c.notAvailable}
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.airBodyPrefix}
              <span className="text-white font-semibold">
                {forecast === null
                  ? c.notAvailable
                  : `${formatPm(forecast)} µg/m³`}
              </span>
              .
            </p>
          </div>
        )}

        {preview === "delayed" && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5A34B]/60 bg-[#E5A34B]/15 px-3 py-1.5 font-label text-label-sm text-[#FFE4B8]">
              <Clock3 className="h-4 w-4" aria-hidden="true" />
              <span>{t.delayedBadge}</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                {t.latestValidPrefix}
                {cityName}
              </p>
              <p className="font-headline text-display-md text-white tabular-nums mt-1">
                {observed === null ? "—" : formatPm(observed)}{" "}
                <span className="sky-accent-text text-title-md">µg/m³</span>
              </p>
              <p className="font-body text-body-sm sky-muted-text mt-1">
                {t.recordedPrefix}
                {recordedAt}
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.delayedNote}
            </p>
          </div>
        )}

        {preview === "missing-forecast" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                {t.missingLabel}
              </p>
              <p className="font-headline text-display-md text-white mt-1">
                {t.missingValue}
              </p>
              <p className="font-body text-body-sm sky-muted-text mt-1">
                {t.missingNote}
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.latestHistorical}
              <span className="text-white font-semibold">
                {observed === null
                  ? c.notAvailable
                  : `${formatPm(observed)} µg/m³`}
              </span>
            </p>
            <Link
              href="/trends"
              onClick={() => setPreview(null)}
              className="cta-shine inline-flex min-h-[44px] items-center justify-center rounded-xl bg-mint px-4 py-2 font-label text-label-sm text-on-mint hover:opacity-95 transition"
            >
              {t.viewHistory}
            </Link>
          </div>
        )}

        {preview === "network" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-black/20 p-4">
              <WifiOff
                className="mt-0.5 h-5 w-5 shrink-0 text-[#FFE4B8]"
                aria-hidden="true"
              />
              <div>
                <p className="font-label text-label-sm text-white">
                  {isDemo ? t.networkOffline : t.networkOnline}
                </p>
                <p className="mt-1 font-body text-body-sm sky-muted-text break-words">
                  {lang === "ur"
                    ? isDemo
                      ? t.networkOfflineBody
                      : t.networkOnlineBody
                    : apiError ??
                      (isDemo ? t.networkOfflineBody : t.networkOnlineBody)}
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.networkDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="cta-shine inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-mint px-4 py-2 font-label text-label-sm text-on-mint hover:opacity-95 transition"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{t.retryApi}</span>
              </button>
              <button
                type="button"
                onClick={handleDemoMode}
                className="min-h-[44px] rounded-xl sky-pill px-4 py-2 font-label text-label-sm"
              >
                {t.continueDemo}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
