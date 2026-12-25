"use client";

import { useState } from "react";
import { Download, Share2, Wind, Check, AlertTriangle } from "lucide-react";
import type { ForecastView, LatestReadingView, ModelInfoView } from "../../types";

interface SmogAlertCardProps {
  lang: "en" | "ur";
  city?: string;
  reading: LatestReadingView;
  forecast: ForecastView;
  modelInfo: ModelInfoView;
}

export function SmogAlertCard({
  lang,
  city = "Lahore",
  reading,
  forecast,
  modelInfo,
}: SmogAlertCardProps) {
  const isUrdu = lang === "ur";
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const predictedText =
    forecast.predictedMean !== null ? `${forecast.predictedMean.toFixed(1)}` : "—";
  const latestText =
    reading.value !== null ? `${reading.value.toFixed(1)} ${reading.unit}` : "—";
  const maeText =
    modelInfo.mae !== null ? `${modelInfo.mae.toFixed(2)} ${modelInfo.unit}` : null;

  const showTempMessage = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  // Download PNG directly using HTML5 Canvas (no extra package needed)
  const handleDownload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Light sky-blue gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#7db9e8");
    grad.addColorStop(0.5, "#a8d4f2");
    grad.addColorStop(1, "#cfe7f8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Glass card panel
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(48, 48, 804, 464, 28);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = "#0f2942";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("SmogSense AI", 86, 108);

    ctx.fillStyle = "rgba(15, 41, 66, 0.65)";
    ctx.font = "18px sans-serif";
    ctx.fillText("Tomorrow's PM2.5 Forecast", 600, 106);

    // City & Forecast Date
    ctx.fillStyle = "#0f2942";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(city, 86, 180);

    ctx.fillStyle = "rgba(15, 41, 66, 0.72)";
    ctx.font = "20px sans-serif";
    ctx.fillText(`Forecast date: ${forecast.targetDate}`, 86, 218);

    // Highlight Box
    ctx.fillStyle = "rgba(15, 41, 66, 0.06)";
    ctx.beginPath();
    ctx.roundRect(86, 252, 728, 128, 20);
    ctx.fill();

    ctx.fillStyle = "rgba(15, 41, 66, 0.7)";
    ctx.font = "18px sans-serif";
    ctx.fillText("Predicted daily mean PM2.5", 116, 294);

    ctx.fillStyle = "#0f2942";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText(`${predictedText} ${forecast.unit}`, 116, 354);

    // Metadata footer
    ctx.fillStyle = "rgba(15, 41, 66, 0.8)";
    ctx.font = "18px sans-serif";
    ctx.fillText(`Latest observation: ${latestText} (${reading.station})`, 86, 424);
    ctx.fillText(`Updated: ${reading.recordedAt}`, 86, 454);
    ctx.fillText(
      `Source: ${modelInfo.sourceLabel}${maeText ? `  ·  Model MAE: ${maeText}` : ""}`,
      86,
      484
    );

    const link = document.createElement("a");
    link.download = `smogsense-alert-${city.toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    showTempMessage(isUrdu ? "کارڈ ڈاؤن لوڈ ہو گیا!" : "Alert card downloaded!");
  };

  // Share via Web Share API or clipboard fallback
  const handleShare = async () => {
    const shareText = [
      `SmogSense AI — ${city} (${reading.station})`,
      `Forecast Date: ${forecast.targetDate}`,
      `Tomorrow's Predicted PM2.5: ${predictedText} ${forecast.unit}`,
      `Latest Observation: ${latestText} (${reading.recordedAt})`,
      `Source: ${modelInfo.sourceLabel}`,
      maeText ? `Model MAE: ${maeText}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: `SmogSense AI Alert — ${city}`,
          text: shareText,
        });
        showTempMessage(isUrdu ? "شیئر کر دیا گیا!" : "Shared!");
      } else {
        await navigator.clipboard.writeText(shareText);
        showTempMessage(
          isUrdu ? "تفصیل کاپی ہو گئی!" : "Copied alert summary to clipboard!"
        );
      }
    } catch {
      showTempMessage(isUrdu ? "شیئر منسوخ کر دیا گیا۔" : "Share cancelled.");
    }
  };

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0f2942]">
            {isUrdu ? "اپنا سموگ الرٹ کارڈ بنائیں" : "Create Your Smog Alert Card"}
          </h2>
          <p className="mt-1 text-sm text-[#0f2942]/75">
            {isUrdu
              ? "لاہور کے لیے کل کی PM2.5 پیشگوئی خاندان اور اسکولوں کے ساتھ شیئر کریں۔"
              : "Share tomorrow's PM2.5 forecast with your family and community."}
          </p>
        </div>

        <span className="glass-pill rounded-full px-4 py-1.5 text-xs font-semibold text-[#0f2942]">
          {city} · Model Town
        </span>
      </div>

      {/* Preview Card */}
      <div className="mx-auto max-w-xl">
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/75 text-[#0f2942]">
                <Wind className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-[#0f2942]">SmogSense AI</span>
            </div>
            <span className="rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-[#0f2942]">
              {isUrdu ? "کل کی پیشگوئی" : "Tomorrow's Forecast"}
            </span>
          </div>

          {/* City + Warning Icon */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-3xl font-extrabold text-[#0f2942]">{city}</h3>
              <p className="mt-1 text-xs text-[#0f2942]/70">
                {isUrdu ? "پیشگوئی کی تاریخ: " : "Forecast date: "}
                {forecast.targetDate}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/90 text-[#0f2942] shadow-sm">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>

          {/* Predicted Value Box */}
          <div className="rounded-2xl border border-white/70 bg-white/50 p-5">
            <p className="text-xs font-medium text-[#0f2942]/70">
              {isUrdu ? "کل کی متوقع PM2.5 اوسط" : "Tomorrow's predicted PM2.5"}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-5xl font-bold tracking-tight text-[#0f2942]">
                {predictedText}
              </span>
              <span className="text-base font-medium text-[#0f2942]/70">
                {forecast.unit}
              </span>
            </div>
          </div>

          {/* Metadata Details */}
          <div className="space-y-1.5 text-xs text-[#0f2942]/80">
            <p>
              <span className="font-semibold">
                {isUrdu ? "تازہ ریڈنگ:" : "Latest observation:"}
              </span>{" "}
              {latestText}
            </p>
            <p>
              <span className="font-semibold">
                {isUrdu ? "ڈیٹا سورس:" : "Data source:"}
              </span>{" "}
              {modelInfo.sourceLabel}
            </p>
            <p>
              <span className="font-semibold">
                {isUrdu ? "آخری اپڈیٹ:" : "Updated:"}
              </span>{" "}
              {reading.recordedAt}
            </p>
            {maeText && (
              <p>
                <span className="font-semibold">Model MAE:</span> {maeText}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f2942] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a5c]"
          >
            <Download className="h-4 w-4" />
            {isUrdu ? "کارڈ ڈاؤن لوڈ کریں" : "Download Card"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-[#0f2942] transition hover:bg-white/80"
          >
            <Share2 className="h-4 w-4" />
            {isUrdu ? "شیئر کریں" : "Share Card"}
          </button>
        </div>

        {statusMsg && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#0f2942]">
            <Check className="h-3.5 w-3.5 text-emerald-700" />
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
}