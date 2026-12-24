export interface CityOption {
  id: string;
  name: string;
  station: string;
  openaqLocationId: number;
  timezone: string;
  enabled: boolean;
}

export interface LatestReadingView {
  value: number | null;
  unit: "µg/m³";
  station: string;
  source: string;
  recordedAt: string;
  status: "fresh" | "delayed" | "unavailable";
}

export interface ForecastView {
  targetDate: string;
  predictedMean: number | null;
  unit: "µg/m³";
  timezone: string;
  isFixedForDay: boolean;
  mae: number | null;
  basedOnDataUpTo: string | null;
}

export interface ModelInfoView {
  modelName: string | null;
  mae: number | null;
  unit: "µg/m³";
  sourceLabel: string;
}

export interface ApiCity {
  id: string;
  name: string;
  station: string;
  openaq_location_id: number;
  timezone: string;
  enabled: boolean;
}

export interface ApiObservationPoint {
  timestamp: string;
  pm25: number | null;
  unit?: string;
}

export interface ApiObservationsResponse {
  city: string;
  station: string;
  unit: string;
  source?: string;
  latest: {
    value: number | null;
    recorded_at: string | null;
    status?: "fresh" | "delayed" | "unavailable";
  };
  history: ApiObservationPoint[];
}

export interface ApiForecastResponse {
  city: string;
  target_date: string;
  predicted_mean: number | null;
  unit: string;
  model_name: string | null;
  mae: number | null;
  based_on_data_up_to?: string | null;
  source?: string;
}