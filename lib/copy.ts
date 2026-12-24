import type { Lang } from "../types/app";

export const COMMON_COPY = {
  en: {
    banner: "Illustrative prototype · Synthetic sample data",
    bannerSubHome: "Forge Hack 2026 · Weather-responsive atmospheric concept",
    bannerSubFeature: "Forge Hack 2026 · Atmospheric Climate Intelligence",
    brandSub: "Climate Intelligence",
    navHome: "Classic Overview",
    navAtmosphericHome: "Atmospheric Home",
    navTrends: "Trends",
    navWhy: "Why this forecast?",
    navPlanner: "Planner",
    navAlert: "Alert Card",
    navData: "Data & Model",
    navUrdu: "اردو",
    navUrduRtl: "اردو RTL",
    navEnglish: "English",
    navStates: "States",
    selectCity: "Select city",
    disclaimer:
      "Forecasts and general health-awareness information only. Not a medical service; future air quality is not guaranteed.",
    footerData: "Data & Model Transparency",
    footerReturn: "Return to Atmospheric Dashboard",
    notAvailable: "Not available in prototype",
    demoNotice:
      "Backend API unreachable — showing clearly labelled synthetic sample data.",
    demoBadge: "Demo mode",
    retry: "Retry API",
    exitPreview: "Exit preview",
    previewing: "Previewing state:",
  },
  ur: {
    banner: "مثالی پروٹوٹائپ · مصنوعی نمونہ ڈیٹا",
    bannerSubHome: "فورج ہیک 2026 · موسم کے مطابق ماحولیاتی ڈیزائن",
    bannerSubFeature: "فورج ہیک 2026 · ماحولیاتی ذہانت",
    brandSub: "ماحولیاتی ذہانت",
    navHome: "کلاسک جائزہ",
    navAtmosphericHome: "موسمی جائزہ",
    navTrends: "رجحانات",
    navWhy: "یہ پیش گوئی کیوں؟",
    navPlanner: "پلانر",
    navAlert: "الرٹ کارڈ",
    navData: "ڈیٹا اور ماڈل",
    navUrdu: "English",
    navUrduRtl: "English",
    navEnglish: "English",
    navStates: "حالتیں",
    selectCity: "شہر منتخب کریں",
    disclaimer:
      "پیش گوئیاں اور عمومی صحت کی آگاہی صرف معلومات کے لیے ہیں۔ یہ طبی سروس نہیں ہے؛ آئندہ کے فضائی معیار کی ضمانت نہیں دی جا سکتی۔",
    footerData: "ڈیٹا اور ماڈل شفافیت",
    footerReturn: "ڈیش بورڈ پر واپس جائیں",
    notAvailable: "پروٹوٹائپ میں دستیاب نہیں",
    demoNotice:
      "بیک اینڈ API دستیاب نہیں — واضح طور پر نشان زد مصنوعی نمونہ ڈیٹا دکھایا جا رہا ہے۔",
    demoBadge: "ڈیمو موڈ",
    retry: "دوبارہ کوشش کریں",
    exitPreview: "پیش نظارہ بند کریں",
    previewing: "حالت کا پیش نظارہ:",
  },
} as const;

export function getCommon(lang: Lang) {
  return COMMON_COPY[lang];
}
