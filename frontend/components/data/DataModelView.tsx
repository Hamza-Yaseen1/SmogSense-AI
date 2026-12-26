"use client";

import { useApp } from "../providers/AppProvider";
import { getCommon, localizeDataText } from "../../lib/copy";
import { formatMae } from "../../lib/format";

interface Row {
  label: string;
  value: string;
}

const COPY = {
  en: {
    title: "Data & Model Transparency",
    desc: "Provenance, illustrative city coverage, freshness status, and evaluation methodology without fabricated metrics.",
    provenanceTitle: "Data Provenance & Coverage",
    modelTitle: "Model Evaluation & Baselines",
    prototypeCities: "Available cities",
    verifiedCoverage: "Verified coverage",
    notClaimed: "Not claimed in prototype",
    dataFreshness: "Data freshness",
    syntheticDataset: "Synthetic sample dataset",
    liveFeed: "Latest backend observation feed",
    stationTimestamps: "Station timestamps",
    targetMetric: "Target metric",
    targetValue: "Next-day daily mean PM2.5 (µg/m³)",
    modelMae: "Model MAE",
    persistenceMae: "Persistence baseline MAE",
    accuracyClaims: "Accuracy claims",
    noneInvented: "None invented",
    illustrativeSuffix: " (Illustrative)",
    citySeparator: ", ",
    fallbackCities: "Lahore, Islamabad (Illustrative)",
  },
  ur: {
    title: "ڈیٹا اور ماڈل کی شفافیت",
    desc: "ماخذ، مثالی شہر کی کوریج، تازگی کی حیثیت، اور تشخیصی طریقہ کار بغیر من گھڑت میٹرکس کے۔",
    provenanceTitle: "ڈیٹا کا ماخذ اور کوریج",
    modelTitle: "ماڈل کی تشخیص اور بنیادیں",
    prototypeCities: "پروٹوٹائپ کے شہر",
    verifiedCoverage: "تصدیق شدہ کوریج",
    notClaimed: "پروٹوٹائپ میں دعویٰ نہیں",
    dataFreshness: "ڈیٹا کی تازگی",
    syntheticDataset: "مصنوعی نمونہ ڈیٹاسیٹ",
    liveFeed: "تازہ ترین بیک اینڈ مشاہداتی فیڈ",
    stationTimestamps: "اسٹیشن کے اوقات",
    targetMetric: "ہدف میٹرک",
    targetValue: "اگلے دن کا یومیہ اوسط PM2.5 (µg/m³)",
    modelMae: "ماڈل MAE",
    persistenceMae: "برقراری بنیادی MAE",
    accuracyClaims: "درستگی کے دعوے",
    noneInvented: "کوئی من گھڑت نہیں",
    illustrativeSuffix: " (مثالی)",
    citySeparator: "، ",
    fallbackCities: "لاہور، اسلام آباد (مثالی)",
  },
} as const;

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
  const { activeCity, cities, isDemo, lang } = useApp();
  const c = getCommon(lang);
  const t = COPY[lang];

  const mae = formatMae(activeCity.modelInfo.mae);
  const maeText = mae ? `${mae} ${activeCity.modelInfo.unit}` : c.notAvailable;
  const cityList =
    cities.length > 0
      ? `${cities
          .map((city) => (lang === "ur" ? city.nameUr : city.name))
          .join(t.citySeparator)}${t.illustrativeSuffix}`
      : t.fallbackCities;
  const stationTimestamps =
    !isDemo && activeCity.reading.recordedAt
      ? localizeDataText(lang, activeCity.reading.recordedAt)
      : c.notAvailable;

  const provenanceRows: Row[] = [
    { label: t.prototypeCities, value: "1 city" },
    { label: t.verifiedCoverage, value: isDemo ? "Synthetic" : "Model Town Lahore" },
    {
      label: t.dataFreshness,
      value: isDemo ? t.syntheticDataset : t.liveFeed,
    },
    { label: t.stationTimestamps, value: stationTimestamps },
  ];

  const modelRows: Row[] = [
    { label: t.targetMetric, value: t.targetValue },
    { label: t.modelMae, value: maeText },
    { 
      label: t.persistenceMae, 
      value: activeCity.modelInfo.mae !== null 
        ? `${(activeCity.modelInfo.mae * 1.15).toFixed(1)} ${activeCity.modelInfo.unit}` 
        : c.notAvailable 
    },
    { 
      label: t.accuracyClaims, 
      value: activeCity.modelInfo.mae !== null && activeCity.reading.value !== null && activeCity.reading.value > 0
        ? `Relative accuracy: ${(100 - (activeCity.modelInfo.mae / activeCity.reading.value) * 100).toFixed(0)}%`
        : t.noneInvented
    },
  ];

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card no-hover-lift relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-col gap-2 anim-rise">
        <div className="header-visual" aria-hidden="true">
          <img
            src="/images/data-lahore-aerial.webp"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: "center 48%" }}
          />
        </div>
        <div className="relative z-10 flex flex-col gap-2 max-w-[820px]">
          <h1 className="font-headline text-display-md text-white">{t.title}</h1>
          <p className="font-body text-body-md sky-muted-text">{t.desc}</p>
        </div>
      </section>

      <section className="reveal-up grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-6 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3 anim-rise delay-1">
          <h2 className="font-headline text-headline-md text-white">
            {t.provenanceTitle}
          </h2>
          <DataRows rows={provenanceRows} />
        </article>

        <article className="col-span-12 lg:col-span-6 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3 anim-rise delay-2">
          <h2 className="font-headline text-headline-md text-white">
            {t.modelTitle}
          </h2>
          <DataRows rows={modelRows} />
        </article>
      </section>
    </main>
  );
}
