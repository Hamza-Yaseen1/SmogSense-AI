"use client";

import { useApp } from "../providers/AppProvider";
import { formatPm } from "../../lib/format";

export function UrduView() {
  const { activeCity } = useApp();
  const forecast = activeCity.forecast.predictedMean;
  const observed = activeCity.reading.value;
  const rawSource = activeCity.reading.source;
  const source =
    !rawSource ||
    rawSource === "Not available" ||
    rawSource === "Not available in prototype"
      ? "پروٹوٹائپ میں دستیاب نہیں"
      : rawSource;

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-2 max-w-[680px]">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-display-md text-white">
              {activeCity.nameUr} — کل کی متوقع PM2.5
            </h1>
            <span className="px-3 py-1 rounded-full bg-mint text-on-mint font-label text-label-sm whitespace-nowrap">
              اگلے دن کا اوسط
            </span>
          </div>
          <p className="font-body text-body-md sky-muted-text">
            صاف آسمان اور تیز دھوپ کا مطلب صاف ہوا نہیں ہے۔ موسم اور فضائی
            معیار الگ الگ عوامل ہیں۔
          </p>
          <div className="flex items-baseline gap-3 pt-2">
            <span className="font-headline text-display-lg text-white tabular-nums">
              {forecast === null ? "—" : formatPm(forecast)}
            </span>
            <span className="font-headline text-headline-md sky-accent-text">
              µg/m³
            </span>
          </div>
        </div>

        <div className="sky-glass-soft rounded-2xl p-5 flex flex-col gap-2 w-full sm:w-auto sm:min-w-[280px]">
          <span className="font-body text-body-sm sky-muted-text">
            تازہ ترین مشاہدہ شدہ PM2.5
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-display-md text-white tabular-nums">
              {observed === null ? "—" : formatPm(observed)}
            </span>
            <span className="font-headline text-title-md sky-accent-text">
              µg/m³
            </span>
          </div>
          <span className="font-body text-body-sm sky-muted-text">
            ماخذ: {source}
          </span>
        </div>
      </section>
    </main>
  );
}
