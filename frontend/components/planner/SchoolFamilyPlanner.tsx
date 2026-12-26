"use client";

import { useState } from "react";
import { ShieldCheck, Sun, Clock, Users, Info } from "lucide-react";

interface SchoolFamilyPlannerProps {
  lang: "en" | "ur";
  city?: string;
}

type PlannerMode = "family" | "school";

interface PlannerItem {
  id: string;
  level: "safe" | "caution" | "avoid";
  titleEn: string;
  titleUr: string;
  descEn: string;
  descUr: string;
}

const FAMILY_ITEMS: PlannerItem[] = [
  {
    id: "f1",
    level: "caution",
    titleEn: "Check latest readings before going out",
    titleUr: "باہر نکلنے سے پہلے تازہ ریڈنگ چیک کریں",
    descEn:
      "Review the latest PM2.5 reading and tomorrow's forecast for Lahore before scheduling walks or outdoor errands.",
    descUr:
      "چلنے پھرنے یا بیرونی کاموں کی منصوبہ بندی سے پہلے لاہور کی تازہ PM2.5 ریڈنگ اور کل کی پیشگوئی دیکھیں۔",
  },
  {
    id: "f2",
    level: "avoid",
    titleEn: "Keep outdoor plans flexible",
    titleUr: "بیرونی منصوبوں میں لچک رکھیں",
    descEn:
      "Final family guidance text will be added here by the team before demo.",
    descUr:
      "فیملی کے لیے حتمی رہنمائی کا متن ڈیمو سے پہلے ٹیم یہاں شامل کرے گی۔",
  },
  {
    id: "f3",
    level: "safe",
    titleEn: "Follow official public updates",
    titleUr: "سرکاری اعلانات پر نظر رکھیں",
    descEn:
      "Pair forecast estimates with updates from local environmental and education authorities.",
    descUr:
      "پیشگوئی کے اندازوں کو مقامی ماحولیاتی اور تعلیمی اداروں کے اعلانات کے ساتھ دیکھیں۔",
  },
];

const SCHOOL_ITEMS: PlannerItem[] = [
  {
    id: "s1",
    level: "caution",
    titleEn: "Morning assembly & recess scheduling",
    titleUr: "مارننگ اسمبلی اور بریک کا شیڈول",
    descEn:
      "Review tomorrow's daily mean PM2.5 forecast when planning outdoor assemblies or break times.",
    descUr:
      "آؤٹ ڈور اسمبلی یا بریک کے وقت کی منصوبہ بندی کرتے وقت کل کی متوقع PM2.5 اوسط دیکھیں۔",
  },
  {
    id: "s2",
    level: "avoid",
    titleEn: "Outdoor sports & PE periods",
    titleUr: "بیرونی کھیل اور پی ای پیریڈ",
    descEn:
      "Final school guidance text will be added here by the team before demo.",
    descUr:
      "اسکول کے لیے حتمی رہنمائی کا متن ڈیمو سے پہلے ٹیم یہاں شامل کرے گی۔",
  },
  {
    id: "s3",
    level: "safe",
    titleEn: "Parent communication",
    titleUr: "والدین کو آگاہی",
    descEn:
      "Share tomorrow's Lahore forecast card with parents and staff using the Alert Card tab.",
    descUr:
      "الرٹ کارڈ ٹیب کے ذریعے کل کی لاہور پیشگوئی والدین اور عملے کے ساتھ شیئر کریں۔",
  },
];

const LEVEL_STYLES: Record<
  PlannerItem["level"],
  { bg: string; labelEn: string; labelUr: string }
> = {
  safe: {
    bg: "bg-emerald-500/90 text-white",
    labelEn: "Safe",
    labelUr: "محفوظ",
  },
  caution: {
    bg: "bg-amber-400 text-[#0f2942]",
    labelEn: "Caution",
    labelUr: "احتیاط",
  },
  avoid: {
    bg: "bg-rose-500/90 text-white",
    labelEn: "Avoid",
    labelUr: "اجتناب",
  },
};

export function SchoolFamilyPlanner({
  lang,
  city = "Lahore",
}: SchoolFamilyPlannerProps) {
  const [mode, setMode] = useState<PlannerMode>("family");
  const isUrdu = lang === "ur";
  const items = mode === "family" ? FAMILY_ITEMS : SCHOOL_ITEMS;

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0f2942]">
            {isUrdu
              ? "سموگ سینس کے ساتھ دن کی منصوبہ بندی"
              : "Plan Your Day with SmogSense"}
          </h2>
          <p className="mt-1 text-sm text-[#0f2942]/75">
            {isUrdu
              ? "خاندانوں اور اسکولوں کے لیے سادہ آؤٹ ڈور پلاننگ معلومات۔"
              : "Simple planning information for families and schools."}
          </p>
        </div>

        <span className="glass-pill rounded-full px-4 py-1.5 text-xs font-semibold text-[#0f2942]">
          {city} · Model Town
        </span>
      </div>

      {/* Mode Switcher Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("family")}
          className={`glass-card flex items-start gap-3.5 rounded-3xl p-5 text-start transition ${
            mode === "family"
              ? "ring-2 ring-[#0f2942]/40 bg-white/60"
              : "hover:bg-white/50"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-sky-600 shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#0f2942]">
              {isUrdu ? "فیملی پلانر" : "Family Planner"}
            </h3>
            <p className="mt-1 text-xs text-[#0f2942]/75">
              {isUrdu
                ? "گھر والوں کی بیرونی سرگرمیوں کے لیے سادہ معلومات۔"
                : "General planning overview for family outdoor activities."}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode("school")}
          className={`glass-card flex items-start gap-3.5 rounded-3xl p-5 text-start transition ${
            mode === "school"
              ? "ring-2 ring-[#0f2942]/40 bg-white/60"
              : "hover:bg-white/50"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-amber-500 shadow-sm">
            <Sun className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#0f2942]">
              {isUrdu ? "اسکول پلانر" : "School Planner"}
            </h3>
            <p className="mt-1 text-xs text-[#0f2942]/75">
              {isUrdu
                ? "اسکول بریک اور بیرونی سرگرمیوں کی منصوبہ بندی۔"
                : "General planning overview for school recess and outdoor activities."}
            </p>
          </div>
        </button>
      </div>

      {/* Guidance List Card */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[#0f2942]">
            {mode === "family"
              ? isUrdu
                ? `فیملی پلاننگ — ${city}`
                : `Family Planning — ${city}`
              : isUrdu
              ? `اسکول پلاننگ — ${city}`
              : `School Planning — ${city}`}
          </h3>

          <div className="flex items-center gap-2 text-[11px] font-semibold">
            {(["safe", "caution", "avoid"] as const).map((lvl) => (
              <span
                key={lvl}
                className={`rounded-full px-2.5 py-0.5 ${LEVEL_STYLES[lvl].bg}`}
              >
                {isUrdu ? LEVEL_STYLES[lvl].labelUr : LEVEL_STYLES[lvl].labelEn}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const Icon = idx === 0 ? Clock : idx === 1 ? Users : Info;
            const badge = LEVEL_STYLES[item.level];
            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-white/60 bg-white/45 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/75 text-[#0f2942]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#0f2942]">
                      {isUrdu ? item.titleUr : item.titleEn}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#0f2942]/75">
                      {isUrdu ? item.descUr : item.descEn}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${badge.bg}`}
                >
                  {isUrdu ? badge.labelUr : badge.labelEn}
                </span>
              </div>
            );
          })}
        </div>

        <p className="border-t border-[#0f2942]/10 pt-3 text-[11px] text-[#0f2942]/65">
          {isUrdu
            ? "نوٹ: یہ صرف عمومی آگاہی اور منصوبہ بندی کے لیے ہے، طبی مشورہ نہیں ہے۔ حتمی متن ٹیم کی جانب سے اپڈیٹ کیا جائے گا۔"
            : "Note: This section is for general planning awareness only, not medical advice. Final copy will be supplied by the team."}
        </p>
      </section>
    </div>
  );
}