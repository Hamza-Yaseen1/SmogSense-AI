import type { ApiCity, ApiForecastResponse, ApiObservationsResponse } from "../types";
import type { CityData, HistoryPoint } from "../types/app";
import { seededRandom } from "./format";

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
}

const DEMO_BASES: DemoBase[] = [
  {
    id: "lahore",
    name: "Lahore",
    nameUr: "لاہور",
    station: "Model Town, Lahore (Illustrative)",
    observed: 138,
    forecast: 156,
    home: [106, 121, 91, 133, 145, 127, 138],
    trend: [118, 128, 105, null, 136, 131, 138],
  },
  {
    id: "islamabad",
    name: "Islamabad",
    nameUr: "اسلام آباد",
    station: "Islamabad (Illustrative)",
    observed: 72,
    forecast: 84,
    home: [50, 57, 42, 68, 74, 61, 72],
    trend: [60, 65, 52, null, 74, 66, 72],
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
      source: "Not available in prototype",
      recordedAt: "Not available in prototype",
      status: "fresh",
    },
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
      sourceLabel: "Not available in prototype",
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
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-PK", { timeZone: "Asia/Karachi" });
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
    station: obs.station || apiCity.station,
    reading: {
      value: latestValue,
      unit: "µg/m³",
      station: obs.station || apiCity.station,
      source: obs.source || "Backend API",
      recordedAt: formatRecordedAt(obs.latest?.recorded_at),
      status:
        latestValue === null || latestValue === undefined
          ? "unavailable"
          : latestStatus ?? "fresh",
    },
    forecast: {
      targetDate: fc.target_date || "Unavailable",
      predictedMean: fc.predicted_mean ?? null,
      unit: "µg/m³",
      timezone: apiCity.timezone || "Asia/Karachi",
      isFixedForDay: true,
      mae: fc.mae ?? null,
      basedOnDataUpTo: fc.based_on_data_up_to ?? null,
    },
    modelInfo: {
      modelName: fc.model_name ?? null,
      mae: fc.mae ?? null,
      unit: "µg/m³",
      sourceLabel: fc.source || obs.source || "Backend API",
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

  return {
    ...city,
    station: obs.station || city.station,
    reading: {
      value: latestValue,
      unit: "µg/m³",
      station: obs.station || city.station,
      source: obs.source || city.reading.source,
      recordedAt: formatRecordedAt(obs.latest?.recorded_at),
      status:
        latestValue === null || latestValue === undefined
          ? "unavailable"
          : latestStatus ?? "fresh",
    },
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
