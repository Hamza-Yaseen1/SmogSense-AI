import { Sparkles } from "lucide-react";
import { ModelInfoView } from "@/types";

export function ModelInfoCard({ info }: { info: ModelInfoView }) {
  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-sky-700">
          <Sparkles className="h-4 w-4" />
        </div>
        <h2 className="text-base font-semibold text-[#0f2942]">Why this forecast?</h2>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#0f2942]/80">
        Tomorrow&apos;s prediction is estimated using recent PM2.5 observations and weather features to give a simple next-day outlook for Lahore.
      </p>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/50 p-3.5 border border-white/60">
          <dt className="text-xs text-[#0f2942]/60">Model</dt>
          <dd className="mt-1 text-sm font-semibold text-[#0f2942]">
            {info.modelName ?? "Pending API"}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/50 p-3.5 border border-white/60">
          <dt className="text-xs text-[#0f2942]/60">MAE</dt>
          <dd className="mt-1 text-sm font-semibold text-[#0f2942]">
            {info.mae !== null ? `${info.mae.toFixed(2)} ${info.unit}` : "Pending API"}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/50 p-3.5 border border-white/60">
          <dt className="text-xs text-[#0f2942]/60">Source</dt>
          <dd className="mt-1 text-sm font-semibold text-[#0f2942]">{info.sourceLabel}</dd>
        </div>
      </dl>
    </section>
  );
}