"use client";

import { useApp } from "../providers/AppProvider";
import { formatMae, formatPm } from "../../lib/format";

const FEATURES = [
  {
    label: "Recent 24h–72h PM2.5 persistence",
    level: "Primary association",
    width: 80,
    color: "#B5F5DA",
  },
  {
    label: "Surface wind & boundary-layer stagnation",
    level: "Moderate association",
    width: 60,
    color: "#B5F5DA",
  },
  {
    label: "Temperature & nighttime inversion signal",
    level: "Moderate association",
    width: 50,
    color: "#E5A34B",
  },
  {
    label: "Humidity & regional seasonal calendar",
    level: "Secondary association",
    width: 40,
    color: "#E5A34B",
  },
];

export function ExplainView() {
  const { activeCity } = useApp();
  const latest = activeCity.reading.value;
  const mae = formatMae(activeCity.modelInfo.mae);

  const latestText =
    latest === null
      ? "Not available in prototype"
      : `${formatPm(latest)} µg/m³ (${activeCity.name})`;
  const maeText = mae
    ? `${mae} ${activeCity.modelInfo.unit}`
    : "Not available in prototype";

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-1.5 max-w-[780px]">
          <h1 className="font-headline text-display-md text-white">
            Explainable AI — Why This Forecast?
          </h1>
          <p className="font-body text-body-md sky-muted-text">
            Illustrative model associations and methodology limitations.
            Associations do not imply proven causal relationships, and no
            accuracy percentages are invented.
          </p>
        </div>
        <span className="px-4 py-2 rounded-full bg-mint text-on-mint font-label text-label-sm">
          Associations ≠ Proven Causes
        </span>
      </section>

      <section className="grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-7 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 anim-rise delay-1">
          <h2 className="font-headline text-headline-md text-white">
            General Feature Importance (Illustrative)
          </h2>
          <div className="flex flex-col gap-4">
            {FEATURES.map((feature, index) => (
              <div key={feature.label}>
                <div className="flex flex-wrap justify-between gap-2 font-label text-label-sm mb-1.5">
                  <span className="text-white">{feature.label}</span>
                  <span className="sky-accent-text">{feature.level}</span>
                </div>
                <div
                  className="w-full h-3 rounded-full bg-black/25 overflow-hidden"
                  role="img"
                  aria-label={`${feature.label}: ${feature.level} (${feature.width}% illustrative relative weight)`}
                >
                  <div
                    className="bar-fill h-full rounded-full"
                    style={{
                      width: `${feature.width}%`,
                      backgroundColor: feature.color,
                      animationDelay: `${0.15 + index * 0.12}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <aside className="col-span-12 lg:col-span-5 flex flex-col gap-4">
          <div className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2 anim-rise delay-2">
            <h3 className="font-headline text-title-md text-white">
              Available Inputs &amp; Validation
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  Latest PM2.5
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {latestText}
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  Weather vars
                </dt>
                <dd className="font-label text-label-sm text-white">
                  Not available in prototype
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  Validation MAE
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {maeText}
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  Accuracy score
                </dt>
                <dd className="font-label text-label-sm text-white">
                  Not invented
                </dd>
              </div>
            </dl>
          </div>

          <div className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2 anim-rise delay-3">
            <h3 className="font-headline text-title-md text-white">
              Key Model Limitations
            </h3>
            <p className="font-body text-body-sm sky-muted-text">
              Daily mean aggregation smooths short-lived pollution spikes.
              Sudden local burning, dust events, or station outages can shift
              actual next-day air quality.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
