export function formatPm(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatMae(value: number | null | undefined): string | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export type FreshnessStatus = "fresh" | "delayed" | "unavailable";

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Fresh ≤ 3h, Delayed ≤ 24h, older than 24h or error/missing → Unavailable. */
export function deriveFreshnessStatus(
  value: number | null | undefined,
  recordedAtIso: string | null | undefined,
  forceUnavailable = false
): FreshnessStatus {
  if (forceUnavailable) return "unavailable";
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "unavailable";
  }
  if (!recordedAtIso) return "unavailable";
  const timestamp = new Date(recordedAtIso).getTime();
  if (!Number.isFinite(timestamp)) return "unavailable";
  const age = Date.now() - timestamp;
  if (age <= THREE_HOURS_MS) return "fresh";
  if (age <= ONE_DAY_MS) return "delayed";
  return "unavailable";
}

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const UR_MONTHS = [
  "جنوری",
  "فروری",
  "مارچ",
  "اپریل",
  "مئی",
  "جون",
  "جولائی",
  "اگست",
  "ستمبر",
  "اکتوبر",
  "نومبر",
  "دسمبر",
];

export interface FormattedDateTime {
  date: string;
  numericDate: string;
  time: string;
  text: string;
}

/** Deterministic Asia/Karachi date-time formatting for observation timestamps. */
export function formatDateTime(
  value: string | null | undefined,
  lang: "en" | "ur" = "en",
  timeZone = "Asia/Karachi"
): FormattedDateTime | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((part) => part.type === type)?.value ?? "";
    const monthIndex = Number(get("month")) - 1;
    const monthName =
      (lang === "ur" ? UR_MONTHS : EN_MONTHS)[monthIndex] ?? get("month");
    const datePart = `${get("day")} ${monthName} ${get("year")}`;
    const numericDate = `${get("day").padStart(2, "0")}/${get("month").padStart(
      2,
      "0"
    )}/${get("year")}`;
    const timePart = `${get("hour")}:${get("minute")} ${get(
      "dayPeriod"
    ).toUpperCase()}`;
    return {
      date: datePart,
      numericDate,
      time: timePart,
      text: `${datePart} • ${timePart}`,
    };
  } catch {
    return {
      date: value,
      numericDate: value,
      time: "",
      text: value,
    };
  }
}

export function niceMax(values: (number | null)[], fallback = 200): number {
  const max = values.reduce<number>(
    (acc, v) => (v !== null && v > acc ? v : acc),
    0
  );
  if (max <= fallback) return fallback;
  return Math.ceil(max / 50) * 50;
}

/** Deterministic pseudo-random generator for labelled synthetic sample series. */
export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
