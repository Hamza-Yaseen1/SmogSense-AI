import type { Lang } from "../types/app";

export const COMMON_COPY = {
  en: {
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

const DATA_TEXT_UR: Record<string, string> = {
  "Not available in prototype": "پروٹوٹائپ میں دستیاب نہیں",
  "Not available": "دستیاب نہیں",
  "Placeholder (next-day)": "عارضی (اگلا دن)",
  Unavailable: "دستیاب نہیں",
  "Backend API": "بیک اینڈ API",
  "Model Town": "ماڈل ٹاؤن",
  "Model Town Lahore": "ماڈل ٹاؤن",
  "Model Town, Lahore (Illustrative)": "ماڈل ٹاؤن، لاہور (مثالی)",
  "Islamabad (Illustrative)": "اسلام آباد (مثالی)",
};

/** Translate known demo/API placeholder strings while keeping real data intact. */
export function localizeDataText(lang: Lang, value: string): string {
  if (lang === "en" || !value) return value;
  return DATA_TEXT_UR[value] ?? value;
}
