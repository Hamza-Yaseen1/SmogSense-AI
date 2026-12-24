import { CloudSun, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { LatestReadingView } from "../../types";

export function LatestReadingCard({ reading }: { reading: LatestReadingView }) {
  const statusConfig = {
    fresh: {
      label: "Fresh",
      icon: CheckCircle2,
      style: "bg-emerald-100/90 text-emerald-900 border-emerald-300",
    },
    delayed: {
      label: "Delayed",
      icon: AlertTriangle,
      style: "bg-amber-100/90 text-amber-900 border-amber-300",
    },
    unavailable: {
      label: "Unavailable",
      icon: XCircle,
      style: "bg-rose-100/90 text-rose-900 border-rose-300",
    },
  }[reading.status];

  const StatusIcon = statusConfig.icon;

  return (
    <section className="glass-card flex flex-col justify-between rounded-3xl p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70 text-amber-500 shadow-sm">
            <CloudSun className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-[#0f2942]">Today&apos;s Air</h2>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${statusConfig.style}`}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {statusConfig.label}
        </span>
      </div>

      <div className="my-6 flex items-baseline gap-2">
        <span className="text-5xl font-bold tracking-tight text-[#0f2942]">
          {reading.value !== null ? reading.value.toFixed(1) : "—"}
        </span>
        <span className="text-base font-medium text-[#0f2942]/70">{reading.unit}</span>
      </div>

      <div className="space-y-1 border-t border-[#0f2942]/10 pt-3.5 text-xs text-[#0f2942]/75">
        <p>Station: {reading.station}</p>
        <p>Time: {reading.recordedAt}</p>
        <p>Source: {reading.source}</p>
      </div>
    </section>
  );
}