"use client";

import { useCallback, useEffect, useState } from "react";
import { getCities, getForecast, getObservations } from "../services/api";
import type {
  ApiCity,
  ForecastView,
  LatestReadingView,
  ModelInfoView,
} from "../types";
import type { HistoryChartPoint } from "../components/dashboard/HistoricalChart";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

export function useForecast() {
  const [cities, setCities] = useState<ApiCity[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [reading, setReading] = useState<LatestReadingView>({
    value: null,
    unit: "µg/m³",
    station: "Unavailable",
    source: "Backend API",
    recordedAt: "Unavailable",
    status: "unavailable",
  });

  const [forecast, setForecast] = useState<ForecastView>({
    targetDate: "Unavailable",
    predictedMean: null,
    unit: "µg/m³",
    timezone: "Asia/Karachi",
    isFixedForDay: true,
    mae: null,
    basedOnDataUpTo: null,
  });

  const [modelInfo, setModelInfo] = useState<ModelInfoView>({
    modelName: null,
    mae: null,
    unit: "µg/m³",
    sourceLabel: "Backend API",
  });

  const [historySeries, setHistorySeries] = useState<HistoryChartPoint[]>([]);

  const buildChartSeries = useCallback(
    (
      history: { timestamp: string; pm25: number | null }[],
      predictedMean: number | null,
      targetDate: string
    ): HistoryChartPoint[] => {
      const mapped: HistoryChartPoint[] = history.map((pt) => ({
        dateLabel: new Date(pt.timestamp).toLocaleDateString("en-PK", {
          timeZone: "Asia/Karachi",
          day: "2-digit",
          month: "short",
        }),
        observed: pt.pm25 ?? null,
        forecast: null,
      }));

      if (predictedMean !== null && predictedMean !== undefined) {
        const lastPoint = mapped.length > 0 ? mapped[mapped.length - 1] : null;
        if (lastPoint && lastPoint.observed !== null) {
          mapped[mapped.length - 1] = {
            ...lastPoint,
            forecast: lastPoint.observed,
          };
        }
        mapped.push({
          dateLabel: targetDate || "Tomorrow",
          observed: null,
          forecast: predictedMean,
        });
      }

      return mapped;
    },
    []
  );

  // Initial load: fetch /cities first, then load observations & forecast for the selected city
  const loadInitialData = useCallback(
    async (overrideCityId?: string) => {
      setIsLoading(true);
      setApiError(null);

      try {
        const cityList = await getCities();
        setCities(cityList);

        const activeCity =
          (overrideCityId
            ? cityList.find((c) => c.id === overrideCityId && c.enabled)
            : null) ?? cityList.find((c) => c.enabled);

        if (!activeCity) {
          setSelectedCityId("");
          setReading((prev) => ({
            ...prev,
            value: null,
            status: "unavailable",
            recordedAt: "No enabled city returned by API",
          }));
          setIsLoading(false);
          return;
        }

        setSelectedCityId(activeCity.id);

        const [obsData, forecastData] = await Promise.all([
          getObservations(activeCity.id),
          getForecast(activeCity.id),
        ]);

        setReading({
          value: obsData.latest?.value ?? null,
          unit: "µg/m³",
          station: obsData.station || activeCity.station,
          source: obsData.source || "Backend API",
          recordedAt: obsData.latest?.recorded_at
            ? new Date(obsData.latest.recorded_at).toLocaleString("en-PK", {
                timeZone: "Asia/Karachi",
              })
            : "Unavailable",
          status:
            obsData.latest?.value === null || obsData.latest?.value === undefined
              ? "unavailable"
              : obsData.latest?.status ?? "fresh",
        });

        const nextTargetDate = forecastData.target_date || "Unavailable";
        const nextPredicted = forecastData.predicted_mean ?? null;

        setForecast({
          targetDate: nextTargetDate,
          predictedMean: nextPredicted,
          unit: "µg/m³",
          timezone: "Asia/Karachi",
          isFixedForDay: true,
          mae: forecastData.mae ?? null,
          basedOnDataUpTo: forecastData.based_on_data_up_to ?? null,
        });

        setModelInfo({
          modelName: forecastData.model_name ?? null,
          mae: forecastData.mae ?? null,
          unit: "µg/m³",
          sourceLabel: forecastData.source || obsData.source || "Backend API",
        });

        setHistorySeries(
          buildChartSeries(obsData.history ?? [], nextPredicted, nextTargetDate)
        );
      } catch (err) {
        setApiError(
          err instanceof Error ? err.message : "Could not connect to backend API."
        );
        setReading((prev) => ({
          ...prev,
          status: "unavailable",
          recordedAt: "Backend unavailable",
        }));
      } finally {
        setIsLoading(false);
      }
    },
    [buildChartSeries]
  );

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Refresh ONLY latest observations every 10 min (forecast stays fixed for the day)
  const refreshLatest = useCallback(async () => {
    if (!selectedCityId) return;
    setIsRefreshing(true);
    try {
      setApiError(null);
      const obsData = await getObservations(selectedCityId);

      setReading({
        value: obsData.latest?.value ?? null,
        unit: "µg/m³",
        station: obsData.station || "Unavailable",
        source: obsData.source || "Backend API",
        recordedAt: obsData.latest?.recorded_at
          ? new Date(obsData.latest.recorded_at).toLocaleString("en-PK", {
              timeZone: "Asia/Karachi",
            })
          : "Unavailable",
        status:
          obsData.latest?.value === null || obsData.latest?.value === undefined
            ? "unavailable"
            : obsData.latest?.status ?? "fresh",
      });

      setHistorySeries(
        buildChartSeries(
          obsData.history ?? [],
          forecast.predictedMean,
          forecast.targetDate
        )
      );
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Could not refresh latest reading."
      );
      setReading((prev) => ({
        ...prev,
        status: prev.value !== null ? "delayed" : "unavailable",
      }));
    } finally {
      setIsRefreshing(false);
    }
  }, [selectedCityId, buildChartSeries, forecast.predictedMean, forecast.targetDate]);

  useEffect(() => {
    if (!selectedCityId) return;

    const intervalId = setInterval(() => {
      refreshLatest();
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshLatest();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [selectedCityId, refreshLatest]);

  const handleCityChange = useCallback(
    (cityId: string) => {
      loadInitialData(cityId);
    },
    [loadInitialData]
  );

  return {
    cities,
    selectedCityId,
    handleCityChange,
    reading,
    forecast,
    modelInfo,
    historySeries,
    apiError,
    isLoading,
    isRefreshing,
    refreshLatest,
    retryInitialLoad: () => loadInitialData(selectedCityId || undefined),
  };
}