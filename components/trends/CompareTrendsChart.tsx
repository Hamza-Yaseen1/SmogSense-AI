"use client";

import type { CityData, HistoryPoint, Lang } from "../../types/app";
import { buildExtendedHistory } from "../../lib/demo-data";
import { formatPm } from "../../lib/format";

interface CompareTrendsChartProps {
  days: number;
  lahore: CityData;
  islamabad: CityData;
  lang: Lang;
}

const LABELS = {
  en: {
    gap: "Gap",
    missing: "Missing",
    latest: "Latest",
    tomorrow: "Tomorrow",
    tmrw: "Tmrw",
    notAvailable: "Not available",
    day: (n: number) => `Day -${n}`,
    shortDay: (n: number) => `D-${n}`,
    chartAria: (days: number) =>
      `Lahore and Islamabad ${days}-day synthetic PM2.5 comparison chart`,
    chartAria7: "Lahore and Islamabad PM2.5 comparison chart",
  },
  ur: {
    gap: "وقفہ",
    missing: "غائب",
    latest: "تازہ ترین",
    tomorrow: "کل",
    tmrw: "کل",
    notAvailable: "دستیاب نہیں",
    day: (n: number) => `دن -${n}`,
    shortDay: (n: number) => `دن-${n}`,
    chartAria: (days: number) =>
      `لاہور اور اسلام آباد ${days} دن کا مصنوعی PM2.5 موازنہ چارٹ`,
    chartAria7: "لاہور اور اسلام آباد PM2.5 موازنہ چارٹ",
  },
} as const;

const Y_TOP = 20;
const Y_BOTTOM = 180;
const Y_MAX = 200;

function yTrend(value: number): number {
  const clamped = Math.max(0, Math.min(Y_MAX, value));
  return Y_BOTTOM - (clamped / Y_MAX) * (Y_BOTTOM - Y_TOP);
}

function forecastY(value: number | null): number {
  if (value === null) return Y_BOTTOM;
  // Matches the preview geometry for the illustrative values (156 → 48, 84 → 110).
  return Math.max(Y_TOP, Math.min(Y_BOTTOM, 180 - value * 0.846));
}

function pathForSegment(points: { x: number; y: number }[]): string {
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
}

function buildSegments(
  history: HistoryPoint[],
  xForIndex: (index: number) => number,
  yFor: (value: number) => number
) {
  const segments: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  history.forEach((point, index) => {
    if (point.value === null || Number.isNaN(point.value)) {
      if (current.length > 0) segments.push(current);
      current = [];
    } else {
      current.push({ x: xForIndex(index), y: yFor(point.value) });
    }
  });
  if (current.length > 0) segments.push(current);
  return segments;
}

export function CompareTrendsChart({
  days,
  lahore,
  islamabad,
  lang,
}: CompareTrendsChartProps) {
  const t = LABELS[lang];
  if (days === 7) {
    return <SevenDayChart lahore={lahore} islamabad={islamabad} lang={lang} />;
  }

  const lahoreHistory = buildExtendedHistory(
    lahore.name,
    lahore.reading.value ?? 138,
    days
  );
  const islamabadHistory = buildExtendedHistory(
    islamabad.name,
    islamabad.reading.value ?? 72,
    days
  );

  const startX = 70;
  const endX = 740;
  const step = (endX - startX) / Math.max(1, days - 1);
  const xForIndex = (index: number) => startX + index * step;
  const gapIndex = Math.max(0, days - 4);
  const gapCenter = xForIndex(gapIndex);
  const gapWidth = Math.max(step, 28);
  const gapX = gapCenter - gapWidth / 2;

  const lahoreSegments = buildSegments(lahoreHistory, xForIndex, yTrend);
  const islamabadSegments = buildSegments(
    islamabadHistory,
    xForIndex,
    yTrend
  );

  const latestX = endX;
  const lahoreLatestValue = lahore.reading.value ?? 138;
  const islamabadLatestValue = islamabad.reading.value ?? 72;
  const lahoreLatestY = yTrend(lahoreLatestValue);
  const islamabadLatestY = yTrend(islamabadLatestValue);
  const lahoreFcstY = forecastY(lahore.forecast.predictedMean);
  const islamabadFcstY = forecastY(islamabad.forecast.predictedMean);

  const midIndex = Math.floor((days - 1) / 2);
  const midX = xForIndex(midIndex);

  return (
    <>
    <svg
      viewBox="0 0 880 230"
      className="hidden sm:block w-full h-[220px]"
      role="img"
      style={{ direction: "ltr" }}
      aria-label={t.chartAria(days)}
    >
      <rect
        x={gapX}
        y="20"
        width={gapWidth}
        height="160"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.22)"
        strokeDasharray="3 3"
      />
      <text
        x={gapCenter}
        y="102"
        textAnchor="middle"
        fill="#EAF3FF"
        className="font-label text-[11px]"
      >
        {t.gap}
      </text>

      <g stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 3">
        <line x1="48" y1="20" x2="850" y2="20" />
        <line x1="48" y1="73" x2="850" y2="73" />
        <line x1="48" y1="126" x2="850" y2="126" />
        <line x1="48" y1="180" x2="850" y2="180" strokeDasharray="none" />
      </g>

      <g
        fill="#EAF3FF"
        className="font-body text-[11px] tabular-nums"
        textAnchor="end"
      >
        <text x="40" y="24">200</text>
        <text x="40" y="77">135</text>
        <text x="40" y="130">70</text>
        <text x="40" y="184">0</text>
      </g>

      {/* Islamabad observed */}
      {islamabadSegments.map((segment, index) =>
        segment.length > 1 ? (
          <path
            key={`isb-${index}`}
            d={pathForSegment(segment)}
            fill="none"
            stroke="#94B8B4"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            className="chart-line"
          />
        ) : (
          <circle
            key={`isb-dot-${index}`}
            cx={segment[0].x}
            cy={segment[0].y}
            r="3.5"
            fill="#94B8B4"
          />
        )
      )}

      {/* Lahore observed */}
      {lahoreSegments.map((segment, index) =>
        segment.length > 1 ? (
          <path
            key={`lhr-${index}`}
            d={pathForSegment(segment)}
            fill="none"
            stroke="#B5F5DA"
            strokeWidth="2.75"
            strokeLinecap="round"
            pathLength={1}
            className="chart-line"
          />
        ) : (
          <circle
            key={`lhr-dot-${index}`}
            cx={segment[0].x}
            cy={segment[0].y}
            r="3.5"
            fill="#B5F5DA"
          />
        )
      )}

      {/* Forecast lines */}
      <path
        d={`M ${latestX} ${islamabadLatestY.toFixed(1)} L 830 ${islamabadFcstY.toFixed(1)}`}
        fill="none"
        stroke="#E5A34B"
        strokeWidth="2.25"
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="chart-line-delayed"
      />
      <path
        d={`M ${latestX} ${lahoreLatestY.toFixed(1)} L 830 ${lahoreFcstY.toFixed(1)}`}
        fill="none"
        stroke="#E5A34B"
        strokeWidth="2.75"
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="chart-line-delayed"
      />

      <circle
        cx="830"
        cy={lahoreFcstY.toFixed(1)}
        r="5.5"
        fill="#E5A34B"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className="chart-fade-in"
      />
      <text
        x="830"
        y={Math.max(14, lahoreFcstY - 14).toFixed(1)}
        textAnchor="middle"
        fill="#FFE4B8"
        className="chart-fade-in font-label text-[12px] font-semibold tabular-nums"
      >
        {lahore.forecast.predictedMean !== null
          ? `${formatPm(lahore.forecast.predictedMean)} µg/m³`
          : t.notAvailable}
      </text>

      <circle
        cx="830"
        cy={islamabadFcstY.toFixed(1)}
        r="5"
        fill="#E5A34B"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className="chart-fade-in"
      />
      <text
        x="830"
        y={Math.max(14, islamabadFcstY - 14).toFixed(1)}
        textAnchor="middle"
        fill="#FFE4B8"
        className="chart-fade-in font-label text-[12px] font-semibold tabular-nums"
      >
        {islamabad.forecast.predictedMean !== null
          ? `${formatPm(islamabad.forecast.predictedMean)} µg/m³`
          : t.notAvailable}
      </text>

      <g
        fill="#EAF3FF"
        className="font-body text-[11px]"
        textAnchor="middle"
      >
        <text x={startX} y="204">{t.day(days - 1)}</text>
        <text x={midX.toFixed(1)} y="204">{t.day(days - 1 - midIndex)}</text>
        <text x={gapCenter.toFixed(1)} y="204">{t.missing}</text>
        <text x={endX} y="204">{t.latest}</text>
        <text x="830" y="204" fill="#FFE4B8">{t.tomorrow}</text>
      </g>
    </svg>
    <MobileCompareChart
      days={days}
      lahore={lahore}
      islamabad={islamabad}
      lahoreHistory={lahoreHistory}
      islamabadHistory={islamabadHistory}
      lang={lang}
    />
    </>
  );
}

function SevenDayChart({
  lahore,
  islamabad,
  lang,
}: {
  lahore: CityData;
  islamabad: CityData;
  lang: Lang;
}) {
  const t = LABELS[lang];
  const lahoreFcstY = forecastY(lahore.forecast.predictedMean);
  const islamabadFcstY = forecastY(islamabad.forecast.predictedMean);

  return (
    <>
    <svg
      viewBox="0 0 880 230"
      className="hidden sm:block w-full h-[220px]"
      role="img"
      style={{ direction: "ltr" }}
      aria-label={t.chartAria7}
    >
      <rect
        x="440"
        y="20"
        width="70"
        height="160"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.22)"
        strokeDasharray="3 3"
      />
      <text
        x="475"
        y="102"
        textAnchor="middle"
        fill="#EAF3FF"
        className="font-label text-[11px]"
      >
        {t.gap}
      </text>
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 3">
        <line x1="48" y1="20" x2="850" y2="20" />
        <line x1="48" y1="73" x2="850" y2="73" />
        <line x1="48" y1="126" x2="850" y2="126" />
        <line x1="48" y1="180" x2="850" y2="180" strokeDasharray="none" />
      </g>
      <g
        fill="#EAF3FF"
        className="font-body text-[11px] tabular-nums"
        textAnchor="end"
      >
        <text x="40" y="24">200</text>
        <text x="40" y="77">135</text>
        <text x="40" y="130">70</text>
        <text x="40" y="184">0</text>
      </g>

      {/* Islamabad observed */}
      <path
        d="M 70 132 L 190 128 L 310 138 L 430 126"
        fill="none"
        stroke="#94B8B4"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={1}
        className="chart-line"
      />
      <path
        d="M 520 122 L 630 128 L 740 120"
        fill="none"
        stroke="#94B8B4"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={1}
        className="chart-line"
      />
      <path
        d={`M 740 120 L 830 ${islamabadFcstY.toFixed(1)}`}
        fill="none"
        stroke="#E5A34B"
        strokeWidth="2.25"
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="chart-line-delayed"
      />

      {/* Lahore observed */}
      <path
        d="M 70 86 L 190 78 L 310 96 L 430 72"
        fill="none"
        stroke="#B5F5DA"
        strokeWidth="2.75"
        strokeLinecap="round"
        pathLength={1}
        className="chart-line"
      />
      <path
        d="M 520 68 L 630 74 L 740 64"
        fill="none"
        stroke="#B5F5DA"
        strokeWidth="2.75"
        strokeLinecap="round"
        pathLength={1}
        className="chart-line"
      />
      <path
        d={`M 740 64 L 830 ${lahoreFcstY.toFixed(1)}`}
        fill="none"
        stroke="#E5A34B"
        strokeWidth="2.75"
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="chart-line-delayed"
      />

      <circle
        cx="830"
        cy={lahoreFcstY.toFixed(1)}
        r="5.5"
        fill="#E5A34B"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className="chart-fade-in"
      />
      <text
        x="830"
        y={Math.max(14, lahoreFcstY - 14).toFixed(1)}
        textAnchor="middle"
        fill="#FFE4B8"
        className="chart-fade-in font-label text-[12px] font-semibold tabular-nums"
      >
        {lahore.forecast.predictedMean !== null
          ? `${formatPm(lahore.forecast.predictedMean)} µg/m³`
          : t.notAvailable}
      </text>

      <circle
        cx="830"
        cy={islamabadFcstY.toFixed(1)}
        r="5"
        fill="#E5A34B"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className="chart-fade-in"
      />
      <text
        x="830"
        y={Math.max(14, islamabadFcstY - 14).toFixed(1)}
        textAnchor="middle"
        fill="#FFE4B8"
        className="chart-fade-in font-label text-[12px] font-semibold tabular-nums"
      >
        {islamabad.forecast.predictedMean !== null
          ? `${formatPm(islamabad.forecast.predictedMean)} µg/m³`
          : t.notAvailable}
      </text>

      <g fill="#EAF3FF" className="font-body text-[11px]" textAnchor="middle">
        <text x="70" y="204">{t.day(6)}</text>
        <text x="310" y="204">{t.day(4)}</text>
        <text x="475" y="204">{t.missing}</text>
        <text x="740" y="204">{t.latest}</text>
        <text x="830" y="204" fill="#FFE4B8">{t.tomorrow}</text>
      </g>
    </svg>
    <MobileCompareChart
      days={7}
      lahore={lahore}
      islamabad={islamabad}
      lahoreHistory={lahore.trendHistory}
      islamabadHistory={islamabad.trendHistory}
      lang={lang}
    />
    </>
  );
}

function MobileCompareChart({
  days,
  lahore,
  islamabad,
  lahoreHistory,
  islamabadHistory,
  lang,
}: {
  days: number;
  lahore: CityData;
  islamabad: CityData;
  lahoreHistory: HistoryPoint[];
  islamabadHistory: HistoryPoint[];
  lang: Lang;
}) {
  const t = LABELS[lang];
  const xStart = 28;
  const xEnd = 282;
  const step = (xEnd - xStart) / Math.max(1, days - 1);
  const xForIndex = (index: number) => xStart + index * step;
  const gapIndex = Math.max(0, days - 4);
  const gapCenter = xForIndex(gapIndex);
  const gapWidth = Math.max(step * 0.9, 18);
  const yTop = 22;
  const yBottom = 132;
  const yFor = (value: number) => {
    const clamped = Math.max(0, Math.min(200, value));
    return yBottom - (clamped / 200) * (yBottom - yTop);
  };
  const lhrSegments = buildSegments(lahoreHistory, xForIndex, yFor);
  const isbSegments = buildSegments(islamabadHistory, xForIndex, yFor);
  const lhrLatest = lahore.reading.value ?? 138;
  const isbLatest = islamabad.reading.value ?? 72;
  const lhrForecast = lahore.forecast.predictedMean;
  const isbForecast = islamabad.forecast.predictedMean;
  const forecastX = 334;

  return (
    <svg
      viewBox="0 0 360 172"
      className="sm:hidden w-full h-[172px]"
      role="img"
      style={{ direction: "ltr" }}
      aria-label={t.chartAria(days)}
    >
      <rect
        x={gapCenter - gapWidth / 2}
        y="16"
        width={gapWidth}
        height="112"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.24)"
        strokeDasharray="3 3"
      />
      <text
        x={gapCenter}
        y="75"
        textAnchor="middle"
        fill="#EAF3FF"
        className="font-body text-[9px]"
      >
        {t.gap}
      </text>

      {isbSegments.map((segment, index) =>
        segment.length > 1 ? (
          <path
            key={`m-isb-${index}`}
            d={pathForSegment(segment)}
            fill="none"
            stroke="#94B8B4"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength={1}
            className="chart-line"
          />
        ) : (
          <circle
            key={`m-isb-dot-${index}`}
            cx={segment[0].x}
            cy={segment[0].y}
            r="2.6"
            fill="#94B8B4"
          />
        )
      )}
      {lhrSegments.map((segment, index) =>
        segment.length > 1 ? (
          <path
            key={`m-lhr-${index}`}
            d={pathForSegment(segment)}
            fill="none"
            stroke="#B5F5DA"
            strokeWidth="2.25"
            strokeLinecap="round"
            pathLength={1}
            className="chart-line"
          />
        ) : (
          <circle
            key={`m-lhr-dot-${index}`}
            cx={segment[0].x}
            cy={segment[0].y}
            r="2.6"
            fill="#B5F5DA"
          />
        )
      )}

      {lhrForecast !== null && (
        <>
          <path
            d={`M ${xEnd} ${yFor(lhrLatest).toFixed(1)} L ${forecastX} ${yFor(lhrForecast).toFixed(1)}`}
            fill="none"
            stroke="#E5A34B"
            strokeWidth="2.25"
            strokeDasharray="5 4"
            strokeLinecap="round"
            className="chart-line-delayed"
          />
          <circle
            cx={forecastX}
            cy={yFor(lhrForecast)}
            r="4"
            fill="#E5A34B"
            stroke="#FFFFFF"
            strokeWidth="1.25"
            className="chart-fade-in"
          />
          <text
            x={forecastX}
            y={Math.max(11, yFor(lhrForecast) - 9)}
            textAnchor="middle"
            fill="#FFE4B8"
            className="chart-fade-in font-label text-[10px] font-semibold tabular-nums"
          >
            {formatPm(lhrForecast)}
          </text>
        </>
      )}
      {isbForecast !== null && (
        <>
          <path
            d={`M ${xEnd} ${yFor(isbLatest).toFixed(1)} L ${forecastX} ${yFor(isbForecast).toFixed(1)}`}
            fill="none"
            stroke="#E5A34B"
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            className="chart-line-delayed"
          />
          <circle
            cx={forecastX}
            cy={yFor(isbForecast)}
            r="3.50"
            fill="#E5A34B"
            stroke="#FFFFFF"
            strokeWidth="1.25"
            className="chart-fade-in"
          />
          <text
            x={forecastX}
            y={Math.max(11, yFor(isbForecast) - 9)}
            textAnchor="middle"
            fill="#FFE4B8"
            className="chart-fade-in font-label text-[10px] font-semibold tabular-nums"
          >
            {formatPm(isbForecast)}
          </text>
        </>
      )}

      <g fill="#EAF3FF" className="font-body text-[9px]" textAnchor="middle">
        <text x={xStart} y="150" textAnchor="start">
          {t.shortDay(days - 1)}
        </text>
        <text x={gapCenter} y="150">{t.gap}</text>
        <text x={xEnd} y="150">{t.latest}</text>
        <text x={forecastX} y="150" fill="#FFE4B8">{t.tmrw}</text>
      </g>
    </svg>
  );
}
