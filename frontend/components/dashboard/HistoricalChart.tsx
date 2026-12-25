"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface HistoryChartPoint {
  dateLabel: string;
  observed: number | null;
  forecast: number | null;
}

interface HistoricalChartProps {
  data: HistoryChartPoint[];
  unit?: "µg/m³";
}

export function HistoricalChart({
  data,
  unit = "µg/m³",
}: HistoricalChartProps) {
  const hasAnyPoint = data.some(
    (d) => d.observed !== null || d.forecast !== null
  );

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#0f2942]">
            Air Quality History
          </h2>
          <p className="text-xs text-[#0f2942]/65">
            Model Town Lahore · Daily PM2.5 ({unit})
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#0f2942]/80">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-[#0f2942]" />
            Observed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
            Forecast
          </span>
        </div>
      </div>

      {!hasAnyPoint ? (
        <div className="mt-4 flex h-60 items-center justify-center rounded-2xl border border-dashed border-[#0f2942]/20 bg-white/30 px-4 text-center text-sm text-[#0f2942]/65">
          No historical PM2.5 points yet. Connect backend API or wait for observations.
        </div>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(15, 41, 66, 0.12)"
              />
              <XAxis
                dataKey="dateLabel"
                tick={{ fill: "#0f2942", fontSize: 11 }}
                axisLine={{ stroke: "rgba(15, 41, 66, 0.2)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#0f2942", fontSize: 11 }}
                axisLine={{ stroke: "rgba(15, 41, 66, 0.2)" }}
                tickLine={false}
                label={{
                  value: unit,
                  angle: -90,
                  position: "insideLeft",
                  fill: "#0f2942",
                  fontSize: 11,
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.88)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.8)",
                  borderRadius: "14px",
                  color: "#0f2942",
                  fontSize: "12px",
                }}
                formatter={(value: unknown, name: unknown) => {
                  const num = typeof value === "number" ? value.toFixed(1) : "—";
                  const label =
                    name === "observed" ? "Observed PM2.5" : "Forecast PM2.5";
                  return [`${num} ${unit}`, label];
                }}
              />
              <Line
                type="monotone"
                dataKey="observed"
                stroke="#0f2942"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#0f2942" }}
                activeDot={{ r: 5 }}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#d97706"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                dot={{ r: 4, fill: "#d97706" }}
                activeDot={{ r: 6 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}