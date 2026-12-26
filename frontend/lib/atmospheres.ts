export type AtmosphereState =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "smog"
  | "severe"
  | "night"
  | "sunset"
  | "thunderstorm";

export interface AtmosphereConfig {
  id: AtmosphereState;
  labelEn: string;
  labelUr: string;
  background: string;
  glassNav: string;
  glassCard: string;
  glassSoft: string;
  pillBg: string;
  pillHover: string;
  orb: string;
  orbShadow: string;
  overlay: "rain" | "haze" | null;
  conditionEn: string;
  conditionUr: string;
  aqEn: string;
  aqUr: string;
}

export const ATMOSPHERE_ORDER: AtmosphereState[] = [
  "sunny",
  "cloudy",
  "rainy",
  "smog",
  "severe",
  "night",
  "sunset",
  "thunderstorm",
];

export const ATMOSPHERES: Record<AtmosphereState, AtmosphereConfig> = {
  sunny: {
    id: "sunny",
    labelEn: "Sunny",
    labelUr: "دھوپ",
    background: "/backgrounds/01-sunny.jpg",
    glassNav: "rgba(11, 46, 94, 0.62)",
    glassCard: "rgba(11, 46, 94, 0.66)",
    glassSoft: "rgba(11, 46, 94, 0.64)",
    pillBg: "rgba(10, 42, 86, 0.66)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(255, 214, 92, 0.98) 0%, rgba(255, 179, 54, 0.92) 55%, rgba(255, 166, 36, 0) 100%)",
    orbShadow: "0 0 40px rgba(255, 206, 84, 0.72), 0 0 80px rgba(255, 196, 68, 0.38)",
    overlay: null,
    conditionEn: "Clear sky · Bright daylight · Temp: Not available in prototype",
    conditionUr: "صاف آسمان · تیز دھوپ · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Clear sky · Elevated PM2.5 — Sunny weather does not guarantee clean air.",
    aqUr: "صاف آسمان · زیادہ PM2.5 — دھوپ کا مطلب صاف ہوا نہیں ہے۔",
  },
  cloudy: {
    id: "cloudy",
    labelEn: "Cloudy",
    labelUr: "ابر آلود",
    background: "/backgrounds/02-cloudy.png",
    glassNav: "rgba(24, 38, 56, 0.64)",
    glassCard: "rgba(22, 36, 54, 0.70)",
    glassSoft: "rgba(22, 36, 54, 0.66)",
    pillBg: "rgba(20, 34, 52, 0.68)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(226, 236, 248, 0.92) 0%, rgba(182, 198, 218, 0.85) 55%, rgba(182, 198, 218, 0) 100%)",
    orbShadow: "0 0 36px rgba(210, 224, 240, 0.50)",
    overlay: null,
    conditionEn: "Overcast · Layered cloud cover · Temp: Not available in prototype",
    conditionUr: "ابر آلود · گھنے بادل · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Cloudy sky · Elevated PM2.5 — Overcast skies do not disperse trapped particulates.",
    aqUr: "ابر آلود آسمان · زیادہ PM2.5 — بادل فضائی آلودگی کو ختم نہیں کرتے۔",
  },
  rainy: {
    id: "rainy",
    labelEn: "Rainy",
    labelUr: "بارش",
    background: "/backgrounds/03-rainy.png",
    glassNav: "rgba(12, 32, 48, 0.66)",
    glassCard: "rgba(12, 32, 48, 0.72)",
    glassSoft: "rgba(12, 32, 48, 0.68)",
    pillBg: "rgba(10, 28, 44, 0.70)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(164, 214, 248, 0.92) 0%, rgba(92, 158, 206, 0.85) 55%, rgba(92, 158, 206, 0) 100%)",
    orbShadow: "0 0 36px rgba(140, 196, 236, 0.48)",
    overlay: "rain",
    conditionEn: "Light rain · Wet city streets · Temp: Not available in prototype",
    conditionUr: "بارش · گیلی سڑکیں · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Rainfall present · Air quality tracked independently — Rain does not guarantee low PM2.5.",
    aqUr: "بارش جاری · فضائی معیار الگ سے ناپا جاتا ہے — بارش کم PM2.5 کی ضمانت نہیں۔",
  },
  smog: {
    id: "smog",
    labelEn: "Smog",
    labelUr: "اسموگ",
    background: "/backgrounds/04-smog.png",
    glassNav: "rgba(44, 34, 24, 0.68)",
    glassCard: "rgba(42, 32, 22, 0.74)",
    glassSoft: "rgba(42, 32, 22, 0.70)",
    pillBg: "rgba(38, 28, 20, 0.72)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(255, 218, 150, 0.90) 0%, rgba(224, 162, 86, 0.82) 55%, rgba(224, 162, 86, 0) 100%)",
    orbShadow: "0 0 36px rgba(244, 190, 120, 0.50)",
    overlay: "haze",
    conditionEn: "Smog & haze · Poor visibility · Temp: Not available in prototype",
    conditionUr: "اسموگ اور دھند · کم حدِ نگاہ · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Elevated PM2.5 · Reduced visibility — Limit prolonged outdoor exertion when hazy.",
    aqUr: "زیادہ PM2.5 · کم حدِ نگاہ — دھند میں طویل بیرونی سرگرمیوں سے گریز کریں۔",
  },
  severe: {
    id: "severe",
    labelEn: "Severe",
    labelUr: "شدید",
    background: "/backgrounds/05-severe.png",
    glassNav: "rgba(48, 28, 20, 0.70)",
    glassCard: "rgba(46, 26, 18, 0.76)",
    glassSoft: "rgba(46, 26, 18, 0.72)",
    pillBg: "rgba(42, 24, 16, 0.74)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(255, 186, 112, 0.92) 0%, rgba(214, 118, 56, 0.84) 55%, rgba(214, 118, 56, 0) 100%)",
    orbShadow: "0 0 40px rgba(244, 150, 80, 0.55)",
    overlay: "haze",
    conditionEn: "Dense urban haze · Severe pollution alert · Temp: Not available in prototype",
    conditionUr: "گھنی شہری اسموگ · شدید آلودگی الرٹ · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Severe PM2.5 threshold (>150 µg/m³ daily mean) — Review school & family guidance.",
    aqUr: "شدید PM2.5 حد (>150 µg/m³ روزانہ اوسط) — اسکول اور فیملی ہدایات دیکھیں۔",
  },
  night: {
    id: "night",
    labelEn: "Night",
    labelUr: "رات",
    background: "/backgrounds/06-night.png",
    glassNav: "rgba(10, 22, 48, 0.66)",
    glassCard: "rgba(10, 22, 48, 0.72)",
    glassSoft: "rgba(10, 22, 48, 0.68)",
    pillBg: "rgba(10, 20, 44, 0.70)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(226, 238, 255, 0.96) 0%, rgba(168, 198, 238, 0.88) 55%, rgba(168, 198, 238, 0) 100%)",
    orbShadow: "0 0 40px rgba(190, 214, 250, 0.55)",
    overlay: null,
    conditionEn: "Clear night · Moonlight & calm air · Temp: Not available in prototype",
    conditionUr: "صاف رات · چاندنی اور پرسکون ہوا · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Nighttime inversion risk · Cool calm nights can trap surface PM2.5.",
    aqUr: "رات کے وقت آلودگی جمع ہونے کا خطرہ · ٹھنڈی راتیں PM2.5 کو روک سکتی ہیں۔",
  },
  sunset: {
    id: "sunset",
    labelEn: "Sunset",
    labelUr: "غروبِ آفتاب",
    background: "/backgrounds/07-sunset.png",
    glassNav: "rgba(38, 20, 48, 0.66)",
    glassCard: "rgba(36, 18, 46, 0.72)",
    glassSoft: "rgba(36, 18, 46, 0.68)",
    pillBg: "rgba(34, 16, 44, 0.70)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(255, 202, 128, 0.96) 0%, rgba(242, 122, 108, 0.88) 55%, rgba(242, 122, 108, 0) 100%)",
    orbShadow: "0 0 40px rgba(250, 160, 120, 0.55)",
    overlay: null,
    conditionEn: "Golden hour · Dusk sky · Temp: Not available in prototype",
    conditionUr: "غروبِ آفتاب · سنہری شام · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Evening transition · PM2.5 forecast remains independent of sunset colors.",
    aqUr: "شام کی تبدیلی · PM2.5 پیش گوئی غروبِ آفتاب کے رنگوں سے آزاد ہے۔",
  },
  thunderstorm: {
    id: "thunderstorm",
    labelEn: "Thunderstorm",
    labelUr: "طوفان",
    background: "/backgrounds/08-thunderstorm.png",
    glassNav: "rgba(14, 22, 46, 0.68)",
    glassCard: "rgba(14, 22, 46, 0.74)",
    glassSoft: "rgba(14, 22, 46, 0.70)",
    pillBg: "rgba(12, 20, 42, 0.72)",
    pillHover: "rgba(10, 42, 86, 0.80)",
    orb: "radial-gradient(circle, rgba(204, 222, 255, 0.94) 0%, rgba(128, 158, 222, 0.86) 55%, rgba(128, 158, 222, 0) 100%)",
    orbShadow: "0 0 38px rgba(160, 190, 250, 0.50)",
    overlay: "rain",
    conditionEn: "Thunderstorm · Heavy cloud & rain · Temp: Not available in prototype",
    conditionUr: "گرج چمک اور طوفان · تیز بارش · درجہ حرارت: پروٹوٹائپ میں دستیاب نہیں",
    aqEn: "Stormy weather · Stay indoors for storm safety; PM2.5 tracked independently.",
    aqUr: "طوفانی موسم · حفاظت کے لیے اندر رہیں؛ PM2.5 الگ سے مانیٹر ہوتا ہے۔",
  },
};

/** Fixed atmospheric backdrop for feature pages, matching the Stitch desktop screens. */
export const FEATURE_ROUTE_ATMOSPHERE: Record<string, AtmosphereState> = {
  "/trends": "sunny",
  "/explain": "cloudy",
  "/planner": "sunset",
  "/alert": "smog",
  "/data": "night",
  "/states": "cloudy",
  "/urdu": "sunny",
};

/** Soft neutral mist gradients used by the explainer, planner, and resilience screens. */
export const MIST_BACKDROPS: Record<string, string> = {
  "/explain":
    "linear-gradient(158deg, #b4c5d8 0%, #d2dde8 42%, #edf0f3 100%)",
  "/states":
    "linear-gradient(158deg, #b4c5d8 0%, #d2dde8 42%, #edf0f3 100%)",
  "/planner":
    "linear-gradient(158deg, #bfc4da 0%, #dcdde8 48%, #f1f0f2 100%)",
};

export function resolveRouteAtmosphere(
  pathname: string,
  homeAtmosphere: AtmosphereState
): { state: AtmosphereState; backgroundOverride?: string } {
  if (pathname === "/") return { state: homeAtmosphere };
  const state = FEATURE_ROUTE_ATMOSPHERE[pathname] ?? "sunny";
  return { state, backgroundOverride: MIST_BACKDROPS[pathname] };
}

export function isAtmosphereState(value: string | null): value is AtmosphereState {
  return !!value && (ATMOSPHERE_ORDER as string[]).includes(value);
}
