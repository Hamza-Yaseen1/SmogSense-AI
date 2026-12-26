import type {
  ApiCity,
  ApiForecastResponse,
  ApiObservationsResponse,
} from "../types";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const REQUEST_TIMEOUT_MS = 10000;

async function fetchJson<T>(endpoint: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`API error (${res.status}) on ${endpoint}`);
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(`API request timed out on ${endpoint}`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getCities() {
  return fetchJson<ApiCity[]>("/api/cities");
}

export function getForecast(city = "lahore") {
  return fetchJson<ApiForecastResponse>(
    `/api/forecast?city=${encodeURIComponent(city)}`
  );
}

export function getObservations(city = "lahore") {
  return fetchJson<ApiObservationsResponse>(
    `/api/observations?city=${encodeURIComponent(city)}`
  );
}
