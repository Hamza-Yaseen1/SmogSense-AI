"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock3, RefreshCw, WifiOff } from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { formatPm } from "../../lib/format";
import { Modal } from "../ui/Modal";

type StateId =
  | "loading"
  | "weather"
  | "air"
  | "delayed"
  | "missing-forecast"
  | "network";

interface StateCard {
  id: StateId;
  title: string;
  body: string;
}

const STATE_CARDS: StateCard[] = [
  {
    id: "loading",
    title: "1. Loading Skeleton",
    body: "",
  },
  {
    id: "weather",
    title: "2. Weather API Unavailable",
    body: "Displays neutral misty-sky backdrop while keeping PM2.5 forecast independent.",
  },
  {
    id: "air",
    title: "3. Air-Quality Data Unavailable",
    body: 'Shows explicit "Not available" state rather than guessing or interpolating values.',
  },
  {
    id: "delayed",
    title: "4. Delayed Observations",
    body: "Flags stale station timestamps clearly alongside the latest valid reading.",
  },
  {
    id: "missing-forecast",
    title: "5. Missing Forecast",
    body: "Hides next-day PM2.5 hero number and directs users to historical observations.",
  },
  {
    id: "network",
    title: "6. Network Error & Demo Mode",
    body: "Offers retry action or switch to clearly labelled synthetic historical demonstration mode.",
  },
];

export function StatesView() {
  const {
    activeCity,
    isDemo,
    apiError,
    retryApi,
    showToast,
  } = useApp();
  const [preview, setPreview] = useState<StateId | null>(null);

  const previewCard = STATE_CARDS.find((card) => card.id === preview) ?? null;
  const forecast = activeCity.forecast.predictedMean;
  const observed = activeCity.reading.value;

  const handleRetry = () => {
    retryApi();
    setPreview(null);
    showToast("Retrying backend API…");
  };

  const handleDemoMode = () => {
    setPreview(null);
    showToast("Synthetic demonstration mode is active.");
  };

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4 anim-rise">
        <div>
          <h1 className="font-headline text-display-md text-white">
            System &amp; Resilience States
          </h1>
          <p className="font-body text-body-md sky-muted-text">
            Neutral atmospheric fallback when live weather or air-quality feeds
            are unavailable.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#FFF2DC] text-[#75450D] font-label text-label-sm whitespace-nowrap">
          Neutral Atmospheric Fallback
        </span>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {STATE_CARDS.map((card, index) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setPreview(card.id)}
            aria-haspopup="dialog"
            className={`sky-glass-card rounded-2xl p-5 flex flex-col text-start w-full transition hover:-translate-y-0.5 hover:border-white/55 anim-rise ${
              card.id === "loading" ? "gap-3" : "gap-2"
            }`}
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <h2 className="font-headline text-title-md text-white">
              {card.title}
            </h2>
            {card.id === "loading" ? (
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
        ))}
      </section>

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={previewCard?.title ?? "State preview"}
        maxWidthClass="max-w-lg"
      >
        {preview === "loading" && (
          <div className="space-y-4" aria-live="polite">
            <p className="font-body text-body-sm sky-muted-text">
              Loading the latest observation and next-day forecast surface.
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
                Neutral misty-sky backdrop
              </p>
              <p className="font-body text-body-sm mt-1 text-[#2d4548]">
                Weather variables are unavailable in this preview, while the
                air-quality forecast stays independent.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4 flex items-baseline justify-between gap-3">
              <span className="font-body text-body-sm sky-muted-text">
                Next-day forecast PM2.5
              </span>
              <span className="font-headline text-headline-md text-white tabular-nums">
                {forecast === null ? "—" : formatPm(forecast)}{" "}
                <span className="sky-accent-text text-title-md">µg/m³</span>
              </span>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              Weather inputs show “Not available in prototype” instead of
              guessed values.
            </p>
          </div>
        )}

        {preview === "air" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                Latest observed PM2.5
              </p>
              <p className="font-headline text-headline-md text-white mt-1">
                Not available in prototype
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              Station observations are shown explicitly as unavailable rather
              than guessed or interpolated. The next-day forecast remains:{" "}
              <span className="text-white font-semibold">
                {forecast === null
                  ? "Not available in prototype"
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
              <span>Delayed observation</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                Latest valid reading — {activeCity.name}
              </p>
              <p className="font-headline text-display-md text-white tabular-nums mt-1">
                {observed === null ? "—" : formatPm(observed)}{" "}
                <span className="sky-accent-text text-title-md">µg/m³</span>
              </p>
              <p className="font-body text-body-sm sky-muted-text mt-1">
                Recorded: {activeCity.reading.recordedAt || "Not available in prototype"}
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              When a station feed is stale, the last valid measurement stays
              visible with a clear delayed flag.
            </p>
          </div>
        )}

        {preview === "missing-forecast" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4">
              <p className="font-body text-body-sm sky-muted-text">
                Next-day daily mean PM2.5
              </p>
              <p className="font-headline text-display-md text-white mt-1">
                Not available
              </p>
              <p className="font-body text-body-sm sky-muted-text mt-1">
                The hero forecast number is hidden when a forecast is missing.
              </p>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              Latest valid historical observation:{" "}
              <span className="text-white font-semibold">
                {observed === null
                  ? "Not available in prototype"
                  : `${formatPm(observed)} µg/m³`}
              </span>
            </p>
            <Link
              href="/trends"
              onClick={() => setPreview(null)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-mint px-4 py-2 font-label text-label-sm text-on-mint hover:opacity-95 transition"
            >
              View historical observations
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
                  {isDemo ? "Backend API unreachable" : "Backend API connected"}
                </p>
                <p className="mt-1 font-body text-body-sm sky-muted-text break-words">
                  {apiError ??
                    (isDemo
                      ? "Live feed is offline; synthetic sample data is shown."
                      : "Live data loaded from the configured backend.")}
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm sky-muted-text">
              Retry the live backend, or continue with the clearly labelled
              synthetic demonstration dataset.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-mint px-4 py-2 font-label text-label-sm text-on-mint hover:opacity-95 transition"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry API</span>
              </button>
              <button
                type="button"
                onClick={handleDemoMode}
                className="min-h-[44px] rounded-xl sky-pill px-4 py-2 font-label text-label-sm"
              >
                Continue in Demo Mode
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
