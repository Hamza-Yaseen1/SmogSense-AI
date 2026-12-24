"use client";

import { useApp } from "../providers/AppProvider";
import { formatMae } from "../../lib/format";

const NOT_AVAILABLE = "Not available in prototype";

interface Row {
  label: string;
  value: string;
}

function DataRows({ rows }: { rows: Row[] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows.map((row, index) => (
        <div
          key={row.label}
          className={`flex flex-wrap justify-between items-baseline gap-x-6 gap-y-1 pb-2 ${
            index < rows.length - 1 ? "border-b sky-divider" : ""
          }`}
        >
          <dt className="font-body text-[15px] leading-[22px] sky-muted-text">
            {row.label}
          </dt>
          <dd className="font-label text-label-sm text-white text-end">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function DataModelView() {
  const { activeCity, cities, isDemo } = useApp();

  const mae = formatMae(activeCity.modelInfo.mae);
  const maeText = mae
    ? `${mae} ${activeCity.modelInfo.unit}`
    : NOT_AVAILABLE;
  const cityList =
    cities.length > 0
      ? `${cities.map((city) => city.name).join(", ")} (Illustrative)`
      : "Lahore, Islamabad (Illustrative)";
  const stationTimestamps =
    !isDemo && activeCity.reading.recordedAt
      ? activeCity.reading.recordedAt
      : NOT_AVAILABLE;

  const provenanceRows: Row[] = [
    { label: "Prototype cities", value: cityList },
    {
      label: "Verified coverage",
      value: "Not claimed in prototype",
    },
    {
      label: "Data freshness",
      value: isDemo
        ? "Synthetic sample dataset"
        : "Latest backend observation feed",
    },
    { label: "Station timestamps", value: stationTimestamps },
  ];

  const modelRows: Row[] = [
    {
      label: "Target metric",
      value: "Next-day daily mean PM2.5 (µg/m³)",
    },
    { label: "Model MAE", value: maeText },
    {
      label: "Persistence baseline MAE",
      value: NOT_AVAILABLE,
    },
    { label: "Accuracy claims", value: "None invented" },
  ];

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-col gap-2 anim-rise">
        <h1 className="font-headline text-display-md text-white">
          Data &amp; Model Transparency
        </h1>
        <p className="font-body text-body-md sky-muted-text">
          Provenance, illustrative city coverage, freshness status, and
          evaluation methodology without fabricated metrics.
        </p>
      </section>

      <section className="grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-6 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3 anim-rise delay-1">
          <h2 className="font-headline text-headline-md text-white">
            Data Provenance &amp; Coverage
          </h2>
          <DataRows rows={provenanceRows} />
        </article>

        <article className="col-span-12 lg:col-span-6 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3 anim-rise delay-2">
          <h2 className="font-headline text-headline-md text-white">
            Model Evaluation &amp; Baselines
          </h2>
          <DataRows rows={modelRows} />
        </article>
      </section>
    </main>
  );
}
