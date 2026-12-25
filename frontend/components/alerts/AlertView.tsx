"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { getCommon, localizeDataText } from "../../lib/copy";
import { formatMae, formatPm } from "../../lib/format";
import { exportAlertCardPng } from "../../lib/alert-canvas";
import { Modal } from "../ui/Modal";

type CardFormat = "square" | "portrait";

const COPY = {
  en: {
    heading: "Shareable Smog Alert Card",
    intro:
      "Ready for WhatsApp, school notices, and community sharing. Includes provenance & source-linked guidance.",
    aspectAria: "Card aspect ratio",
    square: "Square (1:1)",
    portrait: "Portrait (9:16)",
    syntheticBadge: "Synthetic Sample",
    predictedLabel: "Predicted next-day daily mean PM2.5",
    observedTimestamp: "Observed timestamp",
    dataSource: "Data source",
    validationMae: "Validation MAE",
    guidanceLabel: "Guidance",
    guidance: "WHO / Pak-EPA linked",
    previewShare: "Preview Share",
    exportCanvas: "Export via Canvas",
    modalTitle: "Preview Share",
    modalDesc:
      "This is the text summary that will be shared with your alert card.",
    shareSummary: "Share summary",
    copySummary: "Copy summary",
    copyText: "Copy text",
    exported: "Alert card exported as PNG via Canvas.",
    shareCompleted: "Share sheet completed.",
    shareCopied: "Alert summary copied to clipboard.",
    shareCancelled: "Share cancelled.",
    shareFailed: "Could not share this card.",
    copyFailed: "Could not copy automatically — select the preview text.",
    shareTitle: (city: string) => `SmogSense AI Alert — ${city}`,
    shareLines: {
      heading: "SmogSense AI — Smog Alert Card",
      forecast: (value: string) =>
        `Predicted next-day daily mean PM2.5: ${value} µg/m³`,
      observed: (value: string) => `Latest observed PM2.5: ${value} µg/m³`,
      observedAt: (value: string) => `Observed timestamp: ${value}`,
      source: (value: string) => `Data source: ${value}`,
      mae: (value: string) => `Validation MAE: ${value}`,
      guidance: (value: string) => `Guidance: ${value}`,
      disclaimer:
        "Forecasts and general health-awareness information only. Not a medical service.",
    },
  },
  ur: {
    heading: "شیئر کے قابل سموگ الرٹ کارڈ",
    intro:
      "واٹس ایپ، اسکول نوٹسز اور کمیونٹی شیئرنگ کے لیے تیار۔ اس میں ماخذ اور ماخذ سے منسلک رہنمائی شامل ہے۔",
    aspectAria: "کارڈ کا تناسب",
    square: "مربع (1:1)",
    portrait: "پورٹریٹ (9:16)",
    syntheticBadge: "مصنوعی نمونہ",
    predictedLabel: "اگلے دن کا متوقع یومیہ اوسط PM2.5",
    observedTimestamp: "مشاہدے کا وقت",
    dataSource: "ڈیٹا ماخذ",
    validationMae: "توثیق MAE",
    guidanceLabel: "رہنمائی",
    guidance: "WHO / Pak-EPA سے منسلک",
    previewShare: "شیئر کا پیش نظارہ",
    exportCanvas: "Canvas کے ذریعے ایکسپورٹ",
    modalTitle: "شیئر کا پیش نظارہ",
    modalDesc:
      "یہ وہ متنی خلاصہ ہے جو آپ کے الرٹ کارڈ کے ساتھ شیئر ہوگا۔",
    shareSummary: "خلاصہ شیئر کریں",
    copySummary: "خلاصہ کاپی کریں",
    copyText: "متن کاپی کریں",
    exported: "الرٹ کارڈ Canvas کے ذریعے PNG میں ایکسپورٹ ہو گیا۔",
    shareCompleted: "شیئر شیٹ مکمل ہو گئی۔",
    shareCopied: "الرٹ کا خلاصہ کلپ بورڈ پر کاپی ہو گیا۔",
    shareCancelled: "شیئر منسوخ کر دیا گیا۔",
    shareFailed: "یہ کارڈ شیئر نہیں ہو سکا۔",
    copyFailed: "خودکار کاپی نہیں ہو سکی — پیش نظارہ متن منتخب کریں۔",
    shareTitle: (city: string) => `SmogSense AI الرٹ — ${city}`,
    shareLines: {
      heading: "SmogSense AI — سموگ الرٹ کارڈ",
      forecast: (value: string) =>
        `اگلے دن کا متوقع یومیہ اوسط PM2.5: ${value} µg/m³`,
      observed: (value: string) => `تازہ ترین مشاہدہ شدہ PM2.5: ${value} µg/m³`,
      observedAt: (value: string) => `مشاہدے کا وقت: ${value}`,
      source: (value: string) => `ڈیٹا ماخذ: ${value}`,
      mae: (value: string) => `توثیق MAE: ${value}`,
      guidance: (value: string) => `رہنمائی: ${value}`,
      disclaimer:
        "پیش گوئیاں اور عمومی صحت کی آگاہی صرف معلومات کے لیے ہیں۔ یہ طبی سروس نہیں۔",
    },
  },
} as const;

function canUseWebShare(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof (navigator as Navigator & { share?: unknown }).share === "function"
  );
}

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to the legacy selection-based copy path.
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) {
    throw new Error("Copy command was rejected");
  }
}

export function AlertView() {
  const { activeCity, showToast, lang } = useApp();
  const c = getCommon(lang);
  const t = COPY[lang];
  const [format, setFormat] = useState<CardFormat>("square");
  const [shareOpen, setShareOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const cityName = lang === "ur" ? activeCity.nameUr : activeCity.name;
  const forecast = activeCity.forecast.predictedMean;
  const observed = activeCity.reading.value;
  const forecastText = forecast === null ? "—" : formatPm(forecast);
  const observedText = observed === null ? "—" : formatPm(observed);
  const dateLabel = activeCity.forecast.targetDate
    ? localizeDataText(lang, activeCity.forecast.targetDate)
    : c.notAvailable;
  const mae = formatMae(activeCity.modelInfo.mae);
  const maeText = mae ? `${mae} ${activeCity.modelInfo.unit}` : c.notAvailable;
  const observedTimestamp = activeCity.reading.recordedAt
    ? localizeDataText(lang, activeCity.reading.recordedAt)
    : c.notAvailable;
  const dataSource =
    activeCity.reading.source && activeCity.reading.source !== "Not available"
      ? localizeDataText(lang, activeCity.reading.source)
      : c.notAvailable;
  const guidance = t.guidance;

  const shareText = [
    t.shareLines.heading,
    `${cityName} · ${dateLabel}`,
    t.shareLines.forecast(forecastText),
    t.shareLines.observed(observedText),
    t.shareLines.observedAt(observedTimestamp),
    t.shareLines.source(dataSource),
    t.shareLines.mae(maeText),
    t.shareLines.guidance(guidance),
    t.shareLines.disclaimer,
  ].join("\n");

  const handleExport = () => {
    exportAlertCardPng({
      city: cityName,
      dateLabel,
      forecastText: forecastText === "—" ? c.notAvailable : forecastText,
      forecastUnit: "µg/m³",
      observedTimestamp,
      dataSource,
      maeText,
      guidance,
      format,
      lang,
      syntheticBadge: t.syntheticBadge,
      predictedLabel: t.predictedLabel,
      observedLabel: t.observedTimestamp,
      dataSourceLabel: t.dataSource,
      maeLabel: t.validationMae,
      guidanceLabel: t.guidanceLabel,
      disclaimer: t.shareLines.disclaimer,
    });
    const message = t.exported;
    setFeedback(message);
    showToast(message);
  };

  const handlePreviewShare = () => {
    setShareOpen(true);
  };

  const handleShareOrCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: t.shareTitle(cityName),
          text: shareText,
        });
        const message = t.shareCompleted;
        setFeedback(message);
        showToast(message);
      } else {
        await copyText(shareText);
        const message = t.shareCopied;
        setFeedback(message);
        showToast(message);
      }
      setShareOpen(false);
    } catch (error) {
      const aborted =
        error instanceof DOMException && error.name === "AbortError";
      setFeedback(aborted ? t.shareCancelled : t.shareFailed);
    }
  };

  const handleCopyOnly = async () => {
    try {
      await copyText(shareText);
      setFeedback(t.shareCopied);
      showToast(t.shareCopied);
    } catch {
      setFeedback(t.copyFailed);
    }
  };

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card no-hover-lift relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="header-visual" aria-hidden="true">
          <img
            src="/images/alert-fog-cyclist.webp"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: "center 52%" }}
          />
        </div>
        <div className="relative z-10 flex flex-col gap-1 max-w-[720px]">
          <h1 className="font-headline text-display-md text-white">
            {t.heading}
          </h1>
          <p className="font-body text-body-md sky-muted-text">{t.intro}</p>
        </div>
        <div
          className="relative z-10 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.aspectAria}
        >
          <button
            type="button"
            aria-pressed={format === "square"}
            onClick={() => setFormat("square")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              format === "square" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            {t.square}
          </button>
          <button
            type="button"
            aria-pressed={format === "portrait"}
            onClick={() => setFormat("portrait")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              format === "portrait" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            {t.portrait}
          </button>
        </div>
      </section>

      <section className="reveal-up flex flex-wrap items-start justify-center gap-8">
        <article
          id="alert-card-preview"
          className={`sky-glass-card no-hover-lift rounded-3xl p-5 sm:p-7 w-full flex flex-col justify-between gap-5 transition-[max-width] duration-300 anim-rise delay-1 ${
            format === "portrait" ? "min-h-[560px]" : ""
          }`}
          style={{ maxWidth: format === "square" ? 460 : 360 }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-mint text-on-mint flex items-center justify-center shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 8h12a3 3 0 1 0-3-3" />
                  <path d="M3 12h15a3 3 0 1 1-3 3" />
                  <path d="M3 16h8" />
                </svg>
              </div>
              <span className="font-headline text-title-md text-white">
                SmogSense AI
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FFF2DC] text-[#75450D] font-label text-label-sm whitespace-nowrap">
              {t.syntheticBadge}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm sky-accent-text">
              {cityName} · {dateLabel}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-display-lg text-white tabular-nums">
                {forecastText}
              </span>
              <span className="font-headline text-headline-md sky-accent-text">
                µg/m³
              </span>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              {t.predictedLabel}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-3 pt-3 border-t sky-divider">
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                {t.observedTimestamp}
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {observedTimestamp}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                {t.dataSource}
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {dataSource}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                {t.validationMae}
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {maeText}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                {t.guidanceLabel}
              </dt>
              <dd className="font-label text-label-sm text-white">
                {guidance}
              </dd>
            </div>
          </dl>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handlePreviewShare}
              className="cta-shine flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm hover:opacity-95 transition"
            >
              {t.previewShare}
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl sky-pill font-label text-label-sm"
            >
              {t.exportCanvas}
            </button>
          </div>

          {feedback && (
            <p
              id="card-feedback"
              className="font-body text-body-sm sky-accent-text text-center"
              role="status"
            >
              {feedback}
            </p>
          )}
        </article>
      </section>

      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={t.modalTitle}
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <p className="font-body text-body-sm sky-muted-text">{t.modalDesc}</p>
          <pre className="whitespace-pre-wrap rounded-2xl border border-white/15 bg-black/20 p-4 font-body text-body-sm leading-relaxed text-white">
            {shareText}
          </pre>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleShareOrCopy()}
              className="cta-shine flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {canUseWebShare() ? t.shareSummary : t.copySummary}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyOnly()}
              className="min-h-[44px] px-4 py-2 rounded-xl sky-pill font-label text-label-sm"
            >
              {t.copyText}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
