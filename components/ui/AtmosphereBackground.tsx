"use client";

import { useEffect, useRef, useState } from "react";
import { ATMOSPHERES, type AtmosphereState } from "../../lib/atmospheres";

const CROSSFADE_MS = 760;

interface AtmosphereBackgroundProps {
  state: AtmosphereState;
  /** Optional CSS background-image value (e.g. a neutral mist gradient). */
  backgroundOverride?: string;
}

export function AtmosphereBackground({
  state,
  backgroundOverride,
}: AtmosphereBackgroundProps) {
  const cfg = ATMOSPHERES[state];
  const backgroundImage = backgroundOverride ?? `url('${cfg.background}')`;
  const [current, setCurrent] = useState<{
    state: AtmosphereState;
    backgroundImage: string;
  }>({ state, backgroundImage });
  const [previous, setPrevious] = useState<{
    state: AtmosphereState;
    backgroundImage: string;
  } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (
      current.state === state &&
      current.backgroundImage === backgroundImage
    ) {
      return;
    }
    setPrevious(current);
    setCurrent({ state, backgroundImage });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPrevious(null);
    }, CROSSFADE_MS);
  }, [state, backgroundImage, current]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentCfg = ATMOSPHERES[current.state];
  const prevCfg = previous ? ATMOSPHERES[previous.state] : null;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      data-atmosphere={current.state}
    >
      {previous && prevCfg && (
        <div
          className="atmos-bg"
          style={{ backgroundImage: previous.backgroundImage }}
        />
      )}
      <div
        key={current.backgroundImage}
        className="atmos-bg atmos-bg-drift"
        style={{ backgroundImage: current.backgroundImage }}
      />
      <div className="atmos-vignette" />
      {currentCfg.overlay === "rain" && <div className="rain-overlay" />}
      {currentCfg.overlay === "haze" && <div className="haze-overlay" />}
    </div>
  );
}
