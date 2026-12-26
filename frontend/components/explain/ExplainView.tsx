"use client";

import { useApp } from "../providers/AppProvider";
import { getCommon } from "../../lib/copy";
import { formatMae, formatPm } from "../../lib/format";

const FEATURES = [
  {
    id: "persistence",
    width: 80,
    color: "#B5F5DA",
  },
  {
    id: "wind",
    width: 60,
    color: "#B5F5DA",
  },
  {
    id: "temperature",
    width: 50,
    color: "#E5A34B",
  },
  {
    id: "humidity",
    width: 40,
    color: "#E5A34B",
  },
] as const;

const COPY = {
  en: {
    title: "Explainable AI — Why This Forecast?",
    desc: "Illustrative model associations and methodology limitations. Associations do not imply proven causal relationships, and no accuracy percentages are invented.",
    badge: "Associations ≠ Proven Causes",
    importanceTitle: "General Feature Importance (Illustrative)",
    features: {
      persistence: {
        label: "Recent 24h–72h PM2.5 persistence",
        level: "Primary association",
      },
      wind: {
        label: "Surface wind & boundary-layer stagnation",
        level: "Moderate association",
      },
      temperature: {
        label: "Temperature & nighttime inversion signal",
        level: "Moderate association",
      },
      humidity: {
        label: "Humidity & regional seasonal calendar",
        level: "Secondary association",
      },
    },
    ariaWeight: (label: string, level: string, width: number) =>
      `${label}: ${level} (${width}% illustrative relative weight)`,
    inputsTitle: "Available Inputs & Validation",
    latestPm: "Latest PM2.5",
    weatherVars: "Weather vars",
    validationMae: "Validation MAE",
    accuracyScore: "Accuracy score",
    notInvented: "Not invented",
    citySuffix: (city: string) => ` (${city})`,
    limitsTitle: "Key Model Limitations",
    limitsBody:
      "Daily mean aggregation smooths short-lived pollution spikes. Sudden local burning, dust events, or station outages can shift actual next-day air quality.",
  },
  ur: {
    title: "قابلِ وضاحت AI — یہ پیش گوئی کیوں؟",
    desc: "مثالی ماڈل تعلقات اور طریقہ کار کی حدود۔ تعلقات ثابت شدہ وجوہ کا مطلب نہیں، اور درستگی کے فیصد من گھڑت نہیں۔",
    badge: "تعلقات ≠ ثابت شدہ وجوہ",
    importanceTitle: "عمومی خصوصیات کی اہمیت (مثالی)",
    features: {
      persistence: {
        label: "حالیہ 24–72 گھنٹے کی PM2.5 برقراری",
        level: "بنیادی تعلق",
      },
      wind: {
        label: "سطحی ہوا اور باؤنڈری لیئر کا ٹھہراؤ",
        level: "درمیانی تعلق",
      },
      temperature: {
        label: "درجہ حرارت اور رات کے الٹاؤ کا اشارہ",
        level: "درمیانی تعلق",
      },
      humidity: {
        label: "نمی اور علاقائی موسمی کیلنڈر",
        level: "ثانوی تعلق",
      },
    },
    ariaWeight: (label: string, level: string, width: number) =>
      `${label}: ${level} (${width}% مثالی نسبتی وزن)`,
    inputsTitle: "دستیاب ان پٹس اور توثیق",
    latestPm: "تازہ ترین PM2.5",
    weatherVars: "موسمی متغیرات",
    validationMae: "توثیق MAE",
    accuracyScore: "درستگی کا سکور",
    notInvented: "من گھڑت نہیں",
    citySuffix: (city: string) => ` (${city})`,
    limitsTitle: "ماڈل کی اہم حدود",
    limitsBody:
      "یومیہ اوسط جمع بندی مختصر مدت کے آلودگی کے اضافوں کو ہموار کرتی ہے۔ اچانک مقامی جلانا، گرد کے واقعات، یا اسٹیشن بندش اگلے دن کے فضائی معیار کو بدل سکتی ہے۔",
  },
} as const;

export function ExplainView() {
  const { activeCity, lang } = useApp();
  const c = getCommon(lang);
  const t = COPY[lang];
  const latest = activeCity.reading.value;
  const mae = formatMae(activeCity.modelInfo.mae);
  const cityName = lang === "ur" ? activeCity.nameUr : activeCity.name;

  const latestText =
    latest === null
      ? c.notAvailable
      : `${formatPm(latest)} µg/m³${t.citySuffix(cityName)}`;
  const maeText = mae ? `${mae} ${activeCity.modelInfo.unit}` : c.notAvailable;
  
  const tempVal = activeCity.weather.temperatureC !== null 
    ? `${activeCity.weather.temperatureC.toFixed(1)}°C` 
    : c.notAvailable;
  const humidityVal = activeCity.weather.humidityPercent !== null 
    ? `${activeCity.weather.humidityPercent.toFixed(0)}%` 
    : c.notAvailable;
  const windVal = activeCity.weather.windSpeedKmh !== null 
    ? `${activeCity.weather.windSpeedKmh.toFixed(1)} km/h` 
    : c.notAvailable;
  const accuracyVal = activeCity.modelInfo.mae !== null && latest !== null && latest > 0
    ? `${(100 - (activeCity.modelInfo.mae / latest) * 100).toFixed(0)}%`
    : c.notAvailable;

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card no-hover-lift relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="header-visual" aria-hidden="true">
          <img
            src="/images/explain-badshahi-haze.webp"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: "center 42%" }}
          />
        </div>
        <div className="relative z-10 flex flex-col gap-1.5 max-w-[780px]">
          <h1 className="font-headline text-display-md text-white">{t.title}</h1>
          <p className="font-body text-body-md sky-muted-text">{t.desc}</p>
        </div>
        <span className="relative z-10 px-4 py-2 rounded-full bg-mint text-on-mint font-label text-label-sm">
          {t.badge}
        </span>
      </section>

      <section className="reveal-up grid grid-cols-12 gap-6">
        <article className="col-span-12 lg:col-span-7 sky-glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 anim-rise delay-1">
          <h2 className="font-headline text-headline-md text-white">
            {t.importanceTitle}
          </h2>
          <div className="flex flex-col gap-4">
            {FEATURES.map((feature, index) => {
              const copy = t.features[feature.id];
              return (
                <div key={feature.id}>
                  <div className="flex flex-wrap justify-between gap-2 font-label text-label-sm mb-1.5">
                    <span className="text-white">{copy.label}</span>
                    <span className="sky-accent-text">{copy.level}</span>
                  </div>
                  <div
                    className="w-full h-3 rounded-full bg-black/25 overflow-hidden"
                    role="img"
                    aria-label={t.ariaWeight(
                      copy.label,
                      copy.level,
                      feature.width
                    )}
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
              );
            })}
          </div>
        </article>

        <aside className="col-span-12 lg:col-span-5 flex flex-col gap-4">
          <div className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2 anim-rise delay-2">
            <h3 className="font-headline text-title-md text-white">
              {t.inputsTitle}
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  {t.latestPm}
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {latestText}
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  {t.weatherVars}
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {tempVal}, {humidityVal}, {windVal}
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  {t.validationMae}
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {maeText}
                </dd>
              </div>
              <div>
                <dt className="font-body text-body-sm sky-muted-text">
                  {t.accuracyScore}
                </dt>
                <dd className="font-label text-label-sm text-white">
                  {accuracyVal}
                </dd>
              </div>
            </dl>
          </div>

          <div className="sky-glass-card rounded-2xl p-5 flex flex-col gap-2 anim-rise delay-3">
            <h3 className="font-headline text-title-md text-white">
              {t.limitsTitle}
            </h3>
            <p className="font-body text-body-sm sky-muted-text">
              {t.limitsBody}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
