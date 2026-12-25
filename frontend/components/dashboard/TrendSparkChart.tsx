"use client";

import type { HistoryPoint, Lang } from "../../types/app";
import { formatPm } from "../../lib/format";

interface TrendSparkChartProps {
  history: HistoryPoint[];
  forecastValue: number | null;
  lang: Lang;
}

const LABELS = {
  en: {
    aria: "Seven-day synthetic PM2.5 trend chart",
    latestObserved: "Latest observed",
    tomorrowForecast: "Tomorrow forecast",
    notAvailable: "Not available",
    latest: "Latest",
    tomorrow: "Tomorrow",
    tmrw: "Tmrw",
    day: (n: number) => `Day -${n}`,
  },
  ur: {
    aria: "سات دن کا مصنوعی PM2.5 رجحان چارٹ",
    latestObserved: "تازہ ترین مشاہدہ",
    tomorrowForecast: "کل کی پیش گوئی",
    notAvailable: "دستیاب نہیں",
    latest: "تازہ ترین",
    tomorrow: "کل",
    tmrw: "کل",
    day: (n: number) => `دن -${n}`,
  },
} as const;

const Y_TOP = 20;
const Y_BOTTOM = 152;
const Y_MAX = 200;

function yFor(value: number): number {
  const clamped = Math.max(0, Math.min(Y_MAX, value));
  return Y_BOTTOM - (clamped / Y_MAX) * (Y_BOTTOM - Y_TOP);
}

interface PlotPoint {
  x: number;
  y: number;
  value: number;
}

function toSegments(points: (PlotPoint | null)[]): PlotPoint[][] {
  const segments: PlotPoint[][] = [];
  let current: PlotPoint[] = [];
  for (const point of points) {
    if (!point) {
      if (current.length > 0) segments.push(current);
      current = [];
    } else {
      current.push(point);
    }
  }
  if (current.length > 0) segments.push(current);
  return segments;
}

function buildPath(segment: PlotPoint[]): string {
  return segment
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(" ");
}

export function TrendSparkChart({
  history,
  forecastValue,
  lang,
}: TrendSparkChartProps) {
  const t = LABELS[lang];
  const points = history.slice(-7);
  const n = points.length;

  // Desktop geometry (matches the Stitch d01 chart).
  const plotted: (PlotPoint | null)[] = points.map((point, index) => {
    if (point.value === null || Number.isNaN(point.value)) return null;
    const x =
      n <= 1 ? 730 : 70 + (index * (730 - 70)) / Math.max(1, n - 1);
    return { x, y: yFor(point.value), value: point.value };
  });
  const segments = toSegments(plotted);
  const valid = plotted.filter((p): p is PlotPoint => p !== null);
  const latest = valid.length > 0 ? valid[valid.length - 1] : null;
  const hasForecast =
    forecastValue !== null &&
    forecastValue !== undefined &&
    Number.isFinite(forecastValue);
  const forecastPoint: PlotPoint | null =
    hasForecast && forecastValue !== null
      ? { x: 830, y: yFor(forecastValue), value: forecastValue }
      : null;
  const forecastLabel =
    forecastPoint !== null
      ? `${formatPm(forecastPoint.value)} µg/m³`
      : t.notAvailable;

  // Compact mobile geometry.
  const mTop = 20;
  const mBottom = 140;
  const mY = (value: number) => {
    const clamped = Math.max(0, Math.min(Y_MAX, value));
    return mBottom - (clamped / Y_MAX) * (mBottom - mTop);
  };
  const mPlotted: (PlotPoint | null)[] = points.map((point, index) => {
    if (point.value === null || Number.isNaN(point.value)) return null;
    const x = n <= 1 ? 286 : 46 + (index * (286 - 46)) / Math.max(1, n - 1);
    return { x, y: mY(point.value), value: point.value };
  });
  const mSegments = toSegments(mPlotted);
  const mValid = mPlotted.filter((p): p is PlotPoint => p !== null);
  const mLatest = mValid.length > 0 ? mValid[mValid.length - 1] : null;
  const mForecast: PlotPoint | null =
    hasForecast && forecastValue !== null
      ? { x: 330, y: mY(forecastValue), value: forecastValue }
      : null;
  const mForecastLabel =
    mForecast !== null ? formatPm(mForecast.value) : "—";
  const mMidIndex = Math.floor(Math.max(0, n - 1) / 2);
  const mMidX =
    n <= 1
      ? 166
      : 46 + (mMidIndex * (286 - 46)) / Math.max(1, n - 1);

  return (
    <>
      {/* Full-size desktop / tablet chart */}
      <svg
        viewBox="0 0 880 185"
        className="hidden sm:block w-full h-[176px]"
        role="img"
        style={{ direction: "ltr" }}
        aria-label={t.aria}
      >
        <g
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="1"
          strokeDasharray="2 3"
        >
          <line x1="48" y1="20" x2="850" y2="20" />
          <line x1="48" y1="64" x2="850" y2="64" />
          <line x1="48" y1="108" x2="850" y2="108" />
          <line
            x1="48"
            y1="152"
            x2="850"
            y2="152"
            strokeDasharray="none"
          />
        </g>

        <g
          fill="rgba(255,255,255,0.86)"
          className="font-body text-[11px] tabular-nums"
          textAnchor="end"
        >
          <text x="40" y="24">200</text>
          <text x="40" y="68">135</text>
          <text x="40" y="112">70</text>
          <text x="40" y="156">0</text>
        </g>

        {segments.map((segment, index) => {
          if (segment.length === 1) {
            const only = segment[0];
            return (
              <circle
                key={`single-${index}`}
                cx={only.x}
                cy={only.y}
                r="3.5"
                fill="#B5F5DA"
                className="chart-fade-in"
              />
            );
          }
          return (
            <path
              key={`seg-${index}`}
              d={buildPath(segment)}
              fill="none"
              stroke="#B5F5DA"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              className="chart-line"
            />
          );
        })}

        {forecastPoint && latest && (
          <path
            d={`M ${latest.x} ${latest.y} L ${forecastPoint.x} ${forecastPoint.y}`}
            fill="none"
            stroke="#E5A34B"
            strokeWidth="2.75"
            strokeDasharray="6 5"
            strokeLinecap="round"
            className="chart-line-delayed"
          />
        )}

        {latest && (
          <circle
            cx={latest.x}
            cy={latest.y}
            r="5"
            fill="#B5F5DA"
            stroke="#0B2024"
            strokeWidth="1.5"
            className="chart-fade-in"
          >
            <title>{`${t.latestObserved}: ${formatPm(latest.value)} µg/m³`}</title>
          </circle>
        )}

        {forecastPoint && (
          <>
            <circle
              cx={forecastPoint.x}
              cy={forecastPoint.y}
              r="5.5"
              fill="#E5A34B"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              className="chart-fade-in"
            >
              <title>{`${t.tomorrowForecast}: ${forecastLabel}`}</title>
            </circle>
            <text
              x={forecastPoint.x}
              y={Math.max(14, forecastPoint.y - 14)}
              textAnchor="middle"
              fill="#FFE4B8"
              className="chart-fade-in font-label text-[12px] font-semibold tabular-nums"
            >
              {forecastLabel}
            </text>
          </>
        )}

        <g
          fill="rgba(255,255,255,0.86)"
          className="font-body text-[11px] tabular-nums"
          textAnchor="middle"
        >
          <text x="70" y="174">{t.day(6)}</text>
          <text x="290" y="174">{t.day(4)}</text>
          <text x="510" y="174">{t.day(2)}</text>
          <text x="730" y="174">{t.latest}</text>
          <text x="830" y="174" fill="#FFE4B8" className="font-semibold">
            {t.tomorrow}
          </text>
        </g>
      </svg>

      {/* Compact mobile chart */}
      <svg
        viewBox="0 0 360 185"
        className="sm:hidden w-full h-[186px]"
        role="img"
        style={{ direction: "ltr" }}
        aria-label={t.aria}
      >
        <g
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
          strokeDasharray="2 3"
        >
          <line x1="38" y1="20" x2="346" y2="20" />
          <line x1="38" y1="60" x2="346" y2="60" />
          <line x1="38" y1="100" x2="346" y2="100" />
          <line
            x1="38"
            y1="140"
            x2="346"
            y2="140"
            strokeDasharray="none"
          />
        </g>
        <g
          fill="rgba(255,255,255,0.82)"
          className="font-body text-[9.5px] tabular-nums"
          textAnchor="end"
        >
          <text x="29" y="23">200</text>
          <text x="29" y="63">135</text>
          <text x="29" y="103">70</text>
          <text x="29" y="143">0</text>
        </g>

        {mSegments.map((segment, index) => {
          if (segment.length === 1) {
            return (
              <circle
                key={`m-single-${index}`}
                cx={segment[0].x}
                cy={segment[0].y}
                r="3"
                fill="#B5F5DA"
                className="chart-fade-in"
              />
            );
          }
          return (
            <path
              key={`m-seg-${index}`}
              d={buildPath(segment)}
              fill="none"
              stroke="#B5F5DA"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              className="chart-line"
            />
          );
        })}

        {mForecast && mLatest && (
          <path
            d={`M ${mLatest.x.toFixed(1)} ${mLatest.y.toFixed(1)} L ${mForecast.x} ${mForecast.y.toFixed(1)}`}
            fill="none"
            stroke="#E5A34B"
            strokeWidth="2.25"
            strokeDasharray="5 4"
            strokeLinecap="round"
            className="chart-line-delayed"
          />
        )}
        {mLatest && (
          <circle
            cx={mLatest.x}
            cy={mLatest.y}
            r="4"
            fill="#B5F5DA"
            stroke="#0B2024"
            strokeWidth="1.5"
            className="chart-fade-in"
          />
        )}
        {mForecast && (
          <>
            <circle
              cx={mForecast.x}
              cy={mForecast.y}
              r="4.5"
              fill="#E5A34B"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              className="chart-fade-in"
            />
            <text
              x={mForecast.x}
              y={Math.max(11, mForecast.y - 10).toFixed(1)}
              textAnchor="middle"
              fill="#FFE4B8"
              className="chart-fade-in font-label text-[11px] font-semibold tabular-nums"
            >
              {mForecastLabel}
            </text>
          </>
        )}

        <g
          fill="rgba(255,255,255,0.82)"
          className="font-body text-[9.5px]"
          textAnchor="middle"
        >
          <text x="46" y="163">{t.day(6)}</text>
          <text x={mMidX.toFixed(1)} y="163">{t.day(3)}</text>
          <text x="286" y="163">{t.latest}</text>
          <text x="330" y="163" fill="#FFE4B8" className="font-semibold">
            {t.tmrw}
          </text>
        </g>
      </svg>
    </>
  );
}
