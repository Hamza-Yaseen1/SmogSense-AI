"use client";

export type AtmosphereCondition = "clear" | "partly-hazy" | "foggy" | "heavy-smog";

export function getConditionFromPm25(pm25: number | null): AtmosphereCondition {
  if (pm25 === null) return "partly-hazy";
  if (pm25 <= 35) return "clear";
  if (pm25 <= 90) return "partly-hazy";
  if (pm25 <= 160) return "foggy";
  return "heavy-smog";
}

export function getConditionMeta(condition: AtmosphereCondition) {
  switch (condition) {
    case "clear":
      return {
        label: "Sunny & Clear",
        bg: "linear-gradient(180deg, #1b78d6 0%, #48a7f0 48%, #a6defc 100%)",
        accentText: "text-white",
        subText: "text-white/85",
      };
    case "partly-hazy":
      return {
        label: "Partly Hazy",
        bg: "linear-gradient(180deg, #2d7ec4 0%, #6cb0de 52%, #cfe8f7 100%)",
        accentText: "text-white",
        subText: "text-white/85",
      };
    case "foggy":
      return {
        label: "Cloudy & Foggy",
        bg: "linear-gradient(180deg, #5d7f99 0%, #8ea8bd 50%, #d4dee6 100%)",
        accentText: "text-white",
        subText: "text-white/85",
      };
    case "heavy-smog":
      return {
        label: "Dense Smog & Haze",
        bg: "linear-gradient(180deg, #5b636b 0%, #9b8e7e 52%, #d8c8b0 100%)",
        accentText: "text-white",
        subText: "text-white/85",
      };
  }
}

export function DynamicAtmosphere({
  condition,
}: {
  condition: AtmosphereCondition;
}) {
  const meta = getConditionMeta(condition);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-1000"
      style={{ background: meta.bg }}
      aria-hidden="true"
    >
      {/* Glowing Sun (Clear & Partly Hazy) */}
      {(condition === "clear" || condition === "partly-hazy") && (
        <div
          className={`absolute -top-20 -right-16 h-80 w-80 rounded-full blur-2xl animate-pulse-glow ${
            condition === "clear" ? "bg-amber-300/60" : "bg-amber-200/40"
          }`}
        />
      )}

      {/* Subtle Warm Haze Sun (Heavy Smog) */}
      {condition === "heavy-smog" && (
        <div className="absolute top-12 right-12 h-64 w-64 rounded-full bg-amber-300/25 blur-3xl animate-pulse-glow" />
      )}

      {/* Drifting Sky Clouds */}
      <div
        className={`animate-drift-right absolute top-[14%] -left-[10%] h-40 w-[420px] rounded-full blur-2xl transition-colors duration-1000 ${
          condition === "clear"
            ? "bg-white/35"
            : condition === "partly-hazy"
            ? "bg-white/45"
            : condition === "foggy"
            ? "bg-slate-100/55"
            : "bg-amber-100/30"
        }`}
      />
      <div
        className={`animate-drift-left absolute top-[32%] -right-[8%] h-48 w-[480px] rounded-full blur-3xl transition-colors duration-1000 ${
          condition === "clear"
            ? "bg-white/30"
            : condition === "partly-hazy"
            ? "bg-white/40"
            : condition === "foggy"
            ? "bg-slate-200/60"
            : "bg-stone-200/40"
        }`}
      />

      {/* Dense Bottom Fog / Smog Blanket */}
      <div
        className={`absolute inset-x-0 bottom-0 transition-all duration-1000 ${
          condition === "clear"
            ? "h-36 bg-gradient-to-t from-white/55 via-white/20 to-transparent"
            : condition === "partly-hazy"
            ? "h-48 bg-gradient-to-t from-white/65 via-white/25 to-transparent"
            : condition === "foggy"
            ? "h-64 bg-gradient-to-t from-slate-100/80 via-slate-200/45 to-transparent"
            : "h-72 bg-gradient-to-t from-[#d6c7b2]/85 via-[#b5a38e]/45 to-transparent"
        }`}
      />
    </div>
  );
}