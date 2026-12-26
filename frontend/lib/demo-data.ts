import type {
  ApiCity,
  ApiForecastResponse,
  ApiObservationsResponse,
  WeatherView,
} from "../types";
import type { CityData, HistoryPoint } from "../types/app";
import {
  deriveFreshnessStatus,
  formatDateTime,
  seededRandom,
} from "./format";

export const DEMO_LABELS = [
  "Day -6",
  "Day -5",
  "Day -4",
  "Day -3",
  "Day -2",
  "Day -1",
  "Latest",
];

interface DemoBase {
  id: string;
  name: string;
  nameUr: string;
  station: string;
  observed: number;
  forecast: number;
  home: number[];
  trend: (number | null)[];
  weather: WeatherView;
}

/** Deterministic synthetic observation time (dataset's last complete day). */
const DEMO_RECORDED_AT_ISO = "2026-12-04T18:00:00+05:00";

const DEMO_BASES: DemoBase[] = [
  {
    id: "lahore",
    name: "Lahore",
    nameUr: "لاہور",
    station: "Model Town",
    observed: 138,
    forecast: 156,
    home: [106, 121, 91, 133, 145, 127, 138],
    trend: [118, 128, 105, null, 136, 131, 138],
    weather: {
      temperatureC: 15.3,
      humidityPercent: 97.0,
      windSpeedKmh: 6.6,
      precipitationMm: 0.0,
    },
  },
  {
    id: "islamabad",
    name: "Islamabad",
    nameUr: "اسلام آباد",
    station: "Islamabad",
    observed: 72,
    forecast: 84,
    home: [50, 57, 42, 68, 74, 61, 72],
    trend: [60, 65, 52, null, 74, 66, 72],
    weather: {
      temperatureC: 12.4,
      humidityPercent: 88.0,
      windSpeedKmh: 4.2,
      precipitationMm: 0.0,
    },
  },
];

function buildDemoCity(base: DemoBase): CityData {
  const homeHistory: HistoryPoint[] = base.home.map((value, i) => ({
    label: DEMO_LABELS[i],
    value,
  }));
  const trendHistory: HistoryPoint[] = base.trend.map((value, i) => ({
    label: DEMO_LABELS[i],
    value,
  }));

  return {
    id: base.id,
    name: base.name,
    nameUr: base.nameUr,
    station: base.station,
    reading: {
      value: base.observed,
      unit: "µg/m³",
      station: base.station,
      source: "OpenAQ",
      recordedAt: formatRecordedAt(DEMO_RECORDED_AT_ISO),
      recordedAtIso: DEMO_RECORDED_AT_ISO,
      // The synthetic sample snapshot is older than 24h, so it is clearly
      // marked unavailable under the freshness rule.
      status: "unavailable",
    },
    weather: base.weather,
    forecast: {
      targetDate: "Placeholder (next-day)",
      predictedMean: base.forecast,
      unit: "µg/m³",
      timezone: "Asia/Karachi",
      isFixedForDay: true,
      mae: null,
      basedOnDataUpTo: null,
    },
    modelInfo: {
      modelName: null,
      mae: null,
      unit: "µg/m³",
      sourceLabel: "OpenAQ",
    },
    homeHistory,
    trendHistory,
    rawHistory: homeHistory.map((p, i) => ({
      timestamp: `Day -${6 - i}`,
      pm25: p.value,
    })),
    isSynthetic: true,
  };
}

export function createDemoCities(): CityData[] {
  return DEMO_BASES.map(buildDemoCity);
}

export function createDemoCityById(id: string): CityData {
  const base = DEMO_BASES.find((b) => b.id === id) ?? DEMO_BASES[0];
  return buildDemoCity(base);
}

function formatRecordedAt(iso: string | null | undefined): string {
  if (!iso) return "Not available in prototype";
  const formatted = formatDateTime(iso, "en", "Asia/Karachi");
  return formatted?.text ?? iso;
}

function normalizeStationName(station: string | null | undefined): string {
  const value = (station ?? "").trim();
  if (!value) return "Not available";
  if (/model\s*town/i.test(value)) return "Model Town";
  return value.replace(/\s*\(illustrative\)\s*$/i, "");
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function extractWeather(obs: ApiObservationsResponse): WeatherView {
  const latest = obs.latest;
  const lastPoint =
    obs.history && obs.history.length > 0
      ? obs.history[obs.history.length - 1]
      : undefined;
  const pick = (
    key:
      | "temperature_c"
      | "humidity_percent"
      | "wind_speed_kmh"
      | "precipitation_mm"
      | "precipitation"
  ) => finiteNumber(latest?.[key]) ?? finiteNumber(lastPoint?.[key]);

  return {
    temperatureC: pick("temperature_c"),
    humidityPercent: pick("humidity_percent"),
    windSpeedKmh: pick("wind_speed_kmh"),
    precipitationMm: pick("precipitation_mm") ?? pick("precipitation"),
  };
}

function historyFromRaw(
  raw: { timestamp: string; pm25: number | null }[]
): HistoryPoint[] {
  const last = raw.slice(-7);
  const n = last.length;
  if (n === 0) {
    return DEMO_LABELS.map((label, i) => ({
      label,
      value: i === DEMO_LABELS.length - 1 ? null : null,
    }));
  }
  return last.map((p, i) => ({
    label: i === n - 1 ? "Latest" : `Day -${n - 1 - i}`,
    value: p.pm25 ?? null,
  }));
}

export function buildCityFromApi(
  apiCity: ApiCity,
  obs: ApiObservationsResponse,
  fc: ApiForecastResponse
): CityData {
  const raw = (obs.history ?? []).map((p) => ({
    timestamp: p.timestamp,
    pm25: p.pm25 ?? null,
  }));
  const history = historyFromRaw(raw);
  const latestValue = obs.latest?.value ?? null;
  const latestStatus = obs.latest?.status;
  const recordedAtIso = obs.latest?.recorded_at ?? null;
  const station = normalizeStationName(obs.station || apiCity.station);

  const nameUr =
    apiCity.id.toLowerCase().includes("lahore")
      ? "لاہور"
      : apiCity.id.toLowerCase().includes("islamabad")
        ? "اسلام آباد"
        : apiCity.name;

  return {
    id: apiCity.id,
    name: apiCity.name,
    nameUr,
    station,
    reading: {
      value: latestValue,
      unit: "µg/m³",
      station,
      source: obs.source || "OpenAQ",
      recordedAt: formatRecordedAt(recordedAtIso),
      recordedAtIso,
      status: deriveFreshnessStatus(
        latestValue,
        recordedAtIso,
        latestStatus === "unavailable"
      ),
    },
    weather: extractWeather(obs),
    forecast: {
      targetDate: fc.forecast_date ?? fc.target_date ?? "Unavailable",
      predictedMean: fc.forecast_pm25 ?? fc.predicted_mean ?? null,
      unit: "µg/m³",
      timezone: apiCity.timezone ?? "Asia/Karachi",
      isFixedForDay: true,
      mae: fc.model_mae ?? fc.mae ?? null,
      basedOnDataUpTo: fc.based_on_data_up_to ?? null,
    },
    modelInfo: {
      modelName: fc.model_version ?? fc.model_name ?? null,
      mae: fc.model_mae ?? fc.mae ?? null,
      unit: "µg/m³",
      sourceLabel: fc.source ?? obs.source ?? "OpenAQ",
    },
    homeHistory: history,
    trendHistory: history,
    rawHistory: raw,
    isSynthetic: false,
  };
}

export function applyObservationToCity(
  city: CityData,
  obs: ApiObservationsResponse
): CityData {
  const raw = (obs.history ?? []).map((p) => ({
    timestamp: p.timestamp,
    pm25: p.pm25 ?? null,
  }));
  const history = historyFromRaw(raw);
  const latestValue = obs.latest?.value ?? null;
  const latestStatus = obs.latest?.status;
  const recordedAtIso = obs.latest?.recorded_at ?? null;
  const station = normalizeStationName(obs.station || city.station);

  return {
    ...city,
    station,
    reading: {
      value: latestValue,
      unit: "µg/m³",
      station,
      source: obs.source || city.reading.source,
      recordedAt: formatRecordedAt(recordedAtIso),
      recordedAtIso,
      status: deriveFreshnessStatus(
        latestValue,
        recordedAtIso,
        latestStatus === "unavailable"
      ),
    },
    weather: extractWeather(obs),
    homeHistory: history,
    trendHistory: history,
    rawHistory: raw,
  };
}

/**
 * Builds a clearly labelled synthetic extended history (14/30 days) for the
 * Trends range selector, keeping an explicit Day -3 observation gap.
 */
export function buildExtendedHistory(
  cityName: string,
  baseObserved: number,
  days: number
): HistoryPoint[] {
  const seed = days * 97 + cityName.length * 13 + baseObserved;
  const rand = seededRandom(seed);
  const gapIndex = Math.max(0, days - 4); // Day -3
  const points: HistoryPoint[] = [];

  for (let i = 0; i < days; i++) {
    const label = i === days - 1 ? "Latest" : `Day -${days - 1 - i}`;
    if (i === gapIndex) {
      points.push({ label, value: null });
      continue;
    }
    if (i === days - 1) {
      points.push({ label, value: baseObserved });
      continue;
    }
    const progress = days > 1 ? i / (days - 1) : 0;
    const wave =
      Math.sin(progress * Math.PI * 3 + seed * 0.01) * baseObserved * 0.13;
    const noise = (rand() - 0.5) * baseObserved * 0.2;
    const value = Math.max(8, Math.round(baseObserved * 0.84 + wave + noise));
    points.push({ label, value });
  }

  return points;
}
