"use client";

import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Moon,
  Sun,
  Sunset,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import {
  ATMOSPHERES,
  ATMOSPHERE_ORDER,
  type AtmosphereState,
} from "../../lib/atmospheres";

export const STATE_ICONS: Record<AtmosphereState, LucideIcon> = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  smog: CloudFog,
  severe: TriangleAlert,
  night: Moon,
  sunset: Sunset,
  thunderstorm: CloudLightning,
};

interface StateSwitcherProps {
  active: AtmosphereState;
  onChange: (state: AtmosphereState) => void;
}

export function StateSwitcher({ active, onChange }: StateSwitcherProps) {
  return (
    <div className="px-4 sm:px-8 pt-3 flex sm:justify-center max-w-full overflow-x-auto no-scrollbar">
      <div
        className="sky-glass-soft rounded-full px-2.5 sm:px-3 py-1.5 inline-flex flex-nowrap items-center justify-start sm:justify-center gap-1.5 mx-auto"
        role="group"
        aria-label="Atmospheric weather state"
      >
        {ATMOSPHERE_ORDER.map((state) => {
          const cfg = ATMOSPHERES[state];
          const Icon = STATE_ICONS[state];
          const isActive = state === active;
          return (
            <button
              key={state}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(state)}
              className={`min-h-[36px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 font-label text-label-sm ${
                isActive ? "sky-pill-active" : "sky-pill"
              }`}
            >
              <Icon className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
              <span>{cfg.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
