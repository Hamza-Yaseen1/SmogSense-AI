import type {
  ForecastView,
  LatestReadingView,
  ModelInfoView,
  WeatherView,
} from "./index";

export type Lang = "en" | "ur";

export interface HistoryPoint {
  label: string;
  value: number | null;
}

export interface RawObservationPoint {
  timestamp: string;
  pm25: number | null;
}

export interface CityData {
  id: string;
  name: string;
  nameUr: string;
  station: string;
  reading: LatestReadingView;
  weather: WeatherView;
  forecast: ForecastView;
  modelInfo: ModelInfoView;
  /** 7 observed points used by the home sparkline. */
  homeHistory: HistoryPoint[];
  /** 7 observed points including an explicit Day -3 gap for the trends view. */
  trendHistory: HistoryPoint[];
  rawHistory: RawObservationPoint[];
  isSynthetic: boolean;
}
