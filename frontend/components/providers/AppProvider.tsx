"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ApiForecastResponse, ApiObservationsResponse } from "../../types";
import type { CityData, Lang } from "../../types/app";
import {
  applyObservationToCity,
  buildCityFromApi,
  createDemoCities,
  createDemoCityById,
} from "../../lib/demo-data";
import {
  isAtmosphereState,
  type AtmosphereState,
} from "../../lib/atmospheres";
import { getCities, getForecast, getObservations } from "../../services/api";

const AUTO_REFRESH_MS = 10 * 60 * 1000;
const STORAGE_KEYS = {
  city: "smogsense_city",
  atmosphere: "smogsense_atmosphere",
  lang: "smogsense_lang",
};

interface AppContextValue {
  hydrated: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  cityId: string;
  setCityId: (id: string) => void;
  cities: CityData[];
  activeCity: CityData;
  atmosphere: AtmosphereState;
  setAtmosphere: (state: AtmosphereState) => void;
  isLoading: boolean;
  isRefreshing: boolean;
  isDemo: boolean;
  apiError: string | null;
  retryApi: () => void;
  refreshLatest: (cityId?: string) => Promise<void>;
  toast: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private mode; state still works in memory.
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [cityId, setCityIdState] = useState<string>("lahore");
  const [atmosphere, setAtmosphereState] = useState<AtmosphereState>("sunny");
  const [cities, setCities] = useState<CityData[]>(() => createDemoCities());
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDemo, setIsDemo] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cityIdRef = useRef(cityId);
  const langRef = useRef(lang);
  const isDemoRef = useRef(isDemo);
  const mountedRef = useRef(true);

  cityIdRef.current = cityId;
  langRef.current = lang;
  isDemoRef.current = isDemo;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      if (mountedRef.current) setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Restore persisted preferences after mount so SSR markup stays deterministic.
  useEffect(() => {
    const storedLang = readStorage(STORAGE_KEYS.lang);
    if (window.location.pathname === "/urdu") {
      setLangState("ur");
      writeStorage(STORAGE_KEYS.lang, "ur");
    } else if (storedLang === "en" || storedLang === "ur") {
      setLangState(storedLang);
    }

    const storedCity = readStorage(STORAGE_KEYS.city);
    if (storedCity) setCityIdState(storedCity);

    const storedAtmosphere = readStorage(STORAGE_KEYS.atmosphere);
    if (isAtmosphereState(storedAtmosphere)) setAtmosphereState(storedAtmosphere);

    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.title =
      lang === "ur"
        ? "SmogSense AI — ماحولیاتی ذہانت"
        : "SmogSense AI — Atmospheric Climate Intelligence";
  }, [lang]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.lang, lang);
  }, [hydrated, lang]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.city, cityId);
  }, [hydrated, cityId]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.atmosphere, atmosphere);
  }, [hydrated, atmosphere]);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const cityList = await getCities();
      const enabled = (cityList ?? []).filter((c) => c.enabled !== false);
      if (enabled.length === 0) {
        throw new Error("No enabled cities returned by API");
      }

      const settled = await Promise.allSettled(
        enabled.map(async (apiCity) => {
          const [obs, forecast] = await Promise.all([
            getObservations(apiCity.id),
            getForecast(apiCity.id),
          ]);
          return buildCityFromApi(
            apiCity,
            obs as ApiObservationsResponse,
            forecast as ApiForecastResponse
          );
        })
      );

      const successful = settled
        .filter(
          (r): r is PromiseFulfilledResult<CityData> =>
            r.status === "fulfilled"
        )
        .map((r) => r.value);

      if (successful.length === 0) {
        throw new Error("Observation and forecast endpoints are unavailable");
      }

      if (!mountedRef.current) return;
      setCities(successful);
      setIsDemo(false);
      setApiError(null);
      setCityIdState((prev) =>
        successful.some((c) => c.id === prev) ? prev : successful[0].id
      );
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error ? err.message : "Could not connect to backend API";
      setIsDemo(true);
      setCities(createDemoCities());
      setApiError(message);
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const retryApi = useCallback(() => {
    void loadAll();
  }, [loadAll]);

  const refreshLatest = useCallback(
    async (targetCityId?: string) => {
      const id = targetCityId ?? cityIdRef.current;
      setIsRefreshing(true);
      try {
        if (isDemoRef.current) {
          await new Promise((resolve) => setTimeout(resolve, 650));
          if (mountedRef.current) {
            showToast(
              langRef.current === "ur"
                ? "مثالی نمونہ ڈیٹا مقرر ہے — کوئی لائیو فیڈ منسلک نہیں"
                : "Illustrative sample data is fixed — no live feed connected."
            );
          }
          return;
        }

        const obs = await getObservations(id);
        if (!mountedRef.current) return;
        setCities((prev) =>
          prev.map((city) =>
            city.id === id ? applyObservationToCity(city, obs) : city
          )
        );
        setApiError(null);
        showToast(
          langRef.current === "ur"
            ? "تازہ ترین مشاہدہ اپ ڈیٹ ہو گیا"
            : "Latest observation refreshed."
        );
      } catch (err) {
        if (!mountedRef.current) return;
        const message =
          err instanceof Error ? err.message : "Could not refresh latest reading";
        setCities((prev) =>
          prev.map((city) =>
            city.id === id
              ? {
                  ...city,
                  reading: {
                    ...city.reading,
                    status: "unavailable",
                  },
                }
              : city
          )
        );
        setApiError(message);
        showToast(
          langRef.current === "ur"
            ? "تازہ ترین ریڈنگ حاصل نہیں ہو سکی"
            : "Could not refresh latest reading."
        );
      } finally {
        if (mountedRef.current) setIsRefreshing(false);
      }
    },
    [showToast]
  );

  // Refresh only latest observations on an interval / when the tab becomes visible.
  useEffect(() => {
    if (isDemo || isLoading) return;
    const intervalId = setInterval(() => {
      void refreshLatest();
    }, AUTO_REFRESH_MS);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void refreshLatest();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isDemo, isLoading, refreshLatest]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);
  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "ur" ? "en" : "ur"));
  }, []);
  const setCityId = useCallback((id: string) => {
    setCityIdState(id);
  }, []);
  const setAtmosphere = useCallback(
    (state: AtmosphereState) => setAtmosphereState(state),
    []
  );

  const activeCity = useMemo(() => {
    return (
      cities.find((c) => c.id === cityId) ??
      cities[0] ??
      createDemoCityById("lahore")
    );
  }, [cities, cityId]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      lang,
      setLang,
      toggleLang,
      cityId,
      setCityId,
      cities,
      activeCity,
      atmosphere,
      setAtmosphere,
      isLoading,
      isRefreshing,
      isDemo,
      apiError,
      retryApi,
      refreshLatest,
      toast,
      showToast,
    }),
    [
      hydrated,
      lang,
      setLang,
      toggleLang,
      cityId,
      setCityId,
      cities,
      activeCity,
      atmosphere,
      setAtmosphere,
      isLoading,
      isRefreshing,
      isDemo,
      apiError,
      retryApi,
      refreshLatest,
      toast,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
