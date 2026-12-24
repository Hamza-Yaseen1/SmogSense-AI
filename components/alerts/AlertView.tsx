"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { formatMae, formatPm } from "../../lib/format";
import { exportAlertCardPng } from "../../lib/alert-canvas";
import { Modal } from "../ui/Modal";

const NOT_AVAILABLE = "Not available in prototype";

type CardFormat = "square" | "portrait";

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
  const { activeCity, showToast } = useApp();
  const [format, setFormat] = useState<CardFormat>("square");
  const [shareOpen, setShareOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const forecast = activeCity.forecast.predictedMean;
  const observed = activeCity.reading.value;
  const forecastText = forecast === null ? "—" : formatPm(forecast);
  const observedText = observed === null ? "—" : formatPm(observed);
  const dateLabel = activeCity.forecast.targetDate || NOT_AVAILABLE;
  const mae = formatMae(activeCity.modelInfo.mae);
  const maeText = mae
    ? `${mae} ${activeCity.modelInfo.unit}`
    : NOT_AVAILABLE;
  const observedTimestamp =
    activeCity.reading.recordedAt || NOT_AVAILABLE;
  const dataSource =
    activeCity.reading.source &&
    activeCity.reading.source !== "Not available"
      ? activeCity.reading.source
      : NOT_AVAILABLE;
  const guidance = "WHO / Pak-EPA linked";

  const shareText = [
    "SmogSense AI — Smog Alert Card",
    `${activeCity.name} · ${dateLabel}`,
    `Predicted next-day daily mean PM2.5: ${forecastText} µg/m³`,
    `Latest observed PM2.5: ${observedText} µg/m³`,
    `Observed timestamp: ${observedTimestamp}`,
    `Data source: ${dataSource}`,
    `Validation MAE: ${maeText}`,
    `Guidance: ${guidance}`,
    "Illustrative prototype · Synthetic sample data. Not a medical service.",
  ].join("\n");

  const handleExport = () => {
    exportAlertCardPng({
      city: activeCity.name,
      dateLabel,
      forecastText: forecastText === "—" ? NOT_AVAILABLE : forecastText,
      forecastUnit: "µg/m³",
      observedTimestamp,
      dataSource,
      maeText,
      guidance,
      format,
    });
    const message = "Alert card exported as PNG via Canvas.";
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
          title: `SmogSense AI Alert — ${activeCity.name}`,
          text: shareText,
        });
        const message = "Share sheet completed.";
        setFeedback(message);
        showToast(message);
      } else {
        await copyText(shareText);
        const message = "Alert summary copied to clipboard.";
        setFeedback(message);
        showToast(message);
      }
      setShareOpen(false);
    } catch (error) {
      const aborted =
        error instanceof DOMException && error.name === "AbortError";
      setFeedback(aborted ? "Share cancelled." : "Could not share this card.");
    }
  };

  const handleCopyOnly = async () => {
    try {
      await copyText(shareText);
      setFeedback("Alert summary copied to clipboard.");
      showToast("Alert summary copied to clipboard.");
    } catch {
      setFeedback("Could not copy automatically — select the preview text.");
    }
  };

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-md text-white">
            Shareable Smog Alert Card
          </h1>
          <p className="font-body text-body-md sky-muted-text">
            Ready for WhatsApp, school notices, and community sharing. Includes
            provenance &amp; source-linked guidance.
          </p>
        </div>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Card aspect ratio"
        >
          <button
            type="button"
            aria-pressed={format === "square"}
            onClick={() => setFormat("square")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              format === "square" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            Square (1:1)
          </button>
          <button
            type="button"
            aria-pressed={format === "portrait"}
            onClick={() => setFormat("portrait")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              format === "portrait" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            Portrait (9:16)
          </button>
        </div>
      </section>

      <section className="flex flex-wrap items-start justify-center gap-8">
        <article
          id="alert-card-preview"
          className={`sky-glass-card rounded-3xl p-5 sm:p-7 w-full flex flex-col justify-between gap-5 transition-[max-width] duration-300 anim-rise delay-1 ${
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
              Synthetic Sample
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm sky-accent-text">
              {activeCity.name} · {dateLabel}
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
              Predicted next-day daily mean PM2.5
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-3 pt-3 border-t sky-divider">
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                Observed timestamp
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {observedTimestamp}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                Data source
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {dataSource}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                Validation MAE
              </dt>
              <dd className="font-label text-label-sm text-white break-words">
                {maeText}
              </dd>
            </div>
            <div>
              <dt className="font-body text-body-sm sky-muted-text">
                Guidance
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
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm hover:opacity-95 transition"
            >
              Preview Share
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl sky-pill font-label text-label-sm"
            >
              Export via Canvas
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
        title="Preview Share"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <p className="font-body text-body-sm sky-muted-text">
            This is the text summary that will be shared with your alert card.
          </p>
          <pre className="whitespace-pre-wrap rounded-2xl border border-white/15 bg-black/20 p-4 font-body text-body-sm leading-relaxed text-white">
            {shareText}
          </pre>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleShareOrCopy()}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {canUseWebShare() ? "Share summary" : "Copy summary"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyOnly()}
              className="min-h-[44px] px-4 py-2 rounded-xl sky-pill font-label text-label-sm"
            >
              Copy text
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
