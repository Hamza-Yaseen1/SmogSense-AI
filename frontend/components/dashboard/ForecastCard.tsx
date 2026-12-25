import { Wind, Lock } from "lucide-react";
import type { ForecastView } from "../../types";

export function ForecastCard({ forecast }: { forecast: ForecastView }) {
  return (
    <section className="glass-card flex flex-col justify-between rounded-3xl p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70 text-sky-600 shadow-sm">
            <Wind className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-[#0f2942]">Tomorrow&apos;s Air</h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1 text-xs font-semibold text-[#0f2942]">
          <Lock className="h-3 w-3" />
          {forecast.targetDate}
        </span>
      </div>

      <div className="my-6 flex items-baseline gap-2">
        <span className="text-5xl font-bold tracking-tight text-[#0f2942]">
          {forecast.predictedMean !== null ? forecast.predictedMean.toFixed(1) : "—"}
        </span>
        <span className="text-base font-medium text-[#0f2942]/70">{forecast.unit}</span>
      </div>

      <div className="space-y-1 border-t border-[#0f2942]/10 pt-3.5 text-xs text-[#0f2942]/75">
        <p>
          Model MAE:{" "}
          <span className="font-semibold text-[#0f2942]">
            {forecast.mae !== null
              ? `${forecast.mae.toFixed(2)} ${forecast.unit}`
              : "Unavailable"}
          </span>
        </p>
        <p>
          Based on data up to:{" "}
          <span className="font-semibold text-[#0f2942]">
            {forecast.basedOnDataUpTo ?? "Unavailable"}
          </span>
        </p>
      </div>
    </section>
  );
}