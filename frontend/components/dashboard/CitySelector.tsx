import { Search } from "lucide-react";
import type { ApiCity } from "../../types";

interface CitySelectorProps {
  cities: ApiCity[];
  selectedCityId: string;
  onChange: (cityId: string) => void;
  isLoading?: boolean;
}

export function CitySelector({
  cities,
  selectedCityId,
  onChange,
  isLoading = false,
}: CitySelectorProps) {
  const activeCity = cities.find((c) => c.id === selectedCityId);

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-pill flex items-center justify-between gap-3 rounded-full px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <Search className="h-4 w-4 text-[#0f2942]/60" />
          <select
            id="city-select"
            value={selectedCityId}
            disabled={isLoading || cities.length === 0}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Select city"
            className="bg-transparent text-sm font-semibold text-[#0f2942] outline-none disabled:cursor-not-allowed"
          >
            {cities.length === 0 ? (
              <option value="">
                {isLoading ? "Loading cities..." : "Cities unavailable"}
              </option>
            ) : (
              cities.map((city) => (
                <option key={city.id} value={city.id} disabled={!city.enabled}>
                  {city.name}
                  {!city.enabled ? " (Unavailable)" : ""}
                </option>
              ))
            )}
          </select>
        </div>
        {activeCity && (
          <span className="text-[11px] font-medium text-[#0f2942]/70">
            {activeCity.station} · OpenAQ #{activeCity.openaq_location_id}
          </span>
        )}
      </div>
    </div>
  );
}