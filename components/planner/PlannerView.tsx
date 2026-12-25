"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Footprints,
  Languages,
  School,
  Share2,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "../providers/AppProvider";
import { formatPm } from "../../lib/format";

type PlannerMode = "family" | "school";
type PlannerLang = "en" | "ur";

interface PlannerCard {
  Icon: LucideIcon;
  title: string;
  body: string;
  rtl?: boolean;
}

const COPY = {
  en: {
    title: "School & Family Smog Planner",
    desc: "Source-linked general health-awareness guidance for outdoor plans. Not medical advice or a school-closure mandate.",
    familyMode: "Family Mode",
    schoolMode: "School Administrator",
    alertCta: "Create Smog Alert Card",
    forecastUnavailable: "forecast not available in prototype",
    forecastValue: (value: string) => `${value} µg/m³ illustrative`,
    visualEyebrow: "Illustrative visual",
    visualTitle: {
      family: "Everyday routines, planned around the air",
      school: "A calmer morning for students and staff",
    },
    visualCaption: "A visual companion to the guidance below.",
    visualAlt: {
      family: "A parent and child walking together along a foggy road",
      school: "Schoolchildren with backpacks walking to school beneath trees",
    },
    family: {
      playTitle: "Outdoor Play & Exercise",
      playBody: (forecast: string) =>
        `When daily mean PM2.5 is elevated (${forecast}), consider shorter or indoor play sessions, especially for children and sensitive individuals.`,
      commuteTitle: "Commute & Protection",
      commuteBody:
        "Keep windows closed during heavy morning traffic and refer to WHO / Pak-EPA public guidance on well-fitting particulate masks.",
      summaryTitle: "اردو رہنمائی (Urdu Summary)",
      summaryBody:
        "زیادہ PM2.5 کی پیش گوئی کے دوران بچوں اور بزرگوں کے لیے بیرونی سرگرمیوں کا دورانیہ کم رکھنے پر غور کریں۔",
    },
    school: {
      assemblyTitle: "School Recess & PE Planning",
      assemblyBody: (forecast: string) =>
        `Consider moving morning assembly and physical education indoors when forecast PM2.5 is elevated (${forecast}). Decisions remain with school leadership.`,
      protectionTitle: "Campus & Commute Protection",
      protectionBody:
        "Keep classroom windows closed during heavy morning traffic, stagger pick-up queues where possible, and refer to WHO / Pak-EPA public guidance on well-fitting particulate masks.",
      summaryTitle: "اسکول رہنمائی (Urdu Summary)",
      summaryBody:
        "زیادہ PM2.5 کی پیش گوئی کے دوران اسکول کی بیرونی اسمبلی اور کھیل کے اوقات کم کرنے یا اندر منتقل کرنے پر غور کریں۔",
    },
  },
  ur: {
    title: "اسکول اور فیملی سموگ پلانر",
    desc: "بیرونی منصوبوں کے لیے ماخذ سے منسلک عمومی صحت کی آگاہی رہنمائی۔ طبی مشورہ یا اسکول بندش کا حکم نہیں۔",
    familyMode: "فیملی موڈ",
    schoolMode: "اسکول ایڈمنسٹریٹر",
    alertCta: "سموگ الرٹ کارڈ بنائیں",
    forecastUnavailable: "پروٹوٹائپ میں پیش گوئی دستیاب نہیں",
    forecastValue: (value: string) => `${value} µg/m³ مثالی`,
    visualEyebrow: "مثالی تصویر",
    visualTitle: {
      family: "روزمرہ معمولات، ہوا کے مطابق منصوبہ بند",
      school: "طلبہ اور اسٹاف کے لیے پرسکون صبح",
    },
    visualCaption: "نیچے دی گئی رہنمائی کا بصری ساتھی۔",
    visualAlt: {
      family: "دھند بھری سڑک پر والدین اور بچے کی ساتھ چہل قدمی",
      school: "درختوں کے نیچے اسکول جاتے بچے",
    },
    family: {
      playTitle: "بیرونی کھیل اور ورزش",
      playBody: (forecast: string) =>
        `جب یومیہ اوسط PM2.5 زیادہ ہو (${forecast}) تو خاص طور پر بچوں اور حساس افراد کے لیے کھیل کے اوقات مختصر یا اندر منتقل کرنے پر غور کریں۔`,
      commuteTitle: "سفر اور حفاظت",
      commuteBody:
        "صبح کے مصروف ٹریفک کے دوران کھڑکیاں بند رکھیں اور مناسب فٹ والے پارٹیکیولیٹ ماسک کے بارے میں WHO / Pak-EPA کی عوامی رہنمائی دیکھیں۔",
      summaryTitle: "اضافی رہنمائی",
      summaryBody:
        "زیادہ PM2.5 کی پیش گوئی کے دوران بچوں اور بزرگوں کے لیے بیرونی سرگرمیوں کا دورانیہ کم رکھنے پر غور کریں۔",
    },
    school: {
      assemblyTitle: "اسکول کی چھٹی اور PE کی منصوبہ بندی",
      assemblyBody: (forecast: string) =>
        `جب پیش گوئی شدہ PM2.5 زیادہ ہو (${forecast}) تو صبح کی اسمبلی اور جسمانی تعلیم کو اندر منتقل کرنے پر غور کریں۔ فیصلے اسکول قیادت کے پاس رہتے ہیں۔`,
      protectionTitle: "کیمپس اور آمدورفت کا تحفظ",
      protectionBody:
        "صبح کے مصروف ٹریفک کے دوران کلاس روم کی کھڑکیاں بند رکھیں، پک اپ قطاریں ممکن ہو تو الگ کریں، اور مناسب فٹ والے پارٹیکیولیٹ ماسک کے بارے میں WHO / Pak-EPA کی عوامی رہنمائی دیکھیں۔",
      summaryTitle: "اسکول رہنمائی",
      summaryBody:
        "زیادہ PM2.5 کی پیش گوئی کے دوران اسکول کی بیرونی اسمبلی اور کھیل کے اوقات کم کرنے یا اندر منتقل کرنے پر غور کریں۔",
    },
  },
} as const;

const CARD_ICONS: LucideIcon[] = [Footprints, ShieldCheck, Languages];

function buildCards(
  mode: PlannerMode,
  forecastText: string,
  lang: PlannerLang
): PlannerCard[] {
  const t = COPY[lang];
  if (mode === "school") {
    return [
      {
        Icon: School,
        title: t.school.assemblyTitle,
        body: t.school.assemblyBody(forecastText),
      },
      {
        Icon: ShieldCheck,
        title: t.school.protectionTitle,
        body: t.school.protectionBody,
      },
      {
        Icon: Languages,
        title: t.school.summaryTitle,
        body: t.school.summaryBody,
        rtl: lang === "en",
      },
    ];
  }

  return [
    {
      Icon: Footprints,
      title: t.family.playTitle,
      body: t.family.playBody(forecastText),
    },
    {
      Icon: ShieldCheck,
      title: t.family.commuteTitle,
      body: t.family.commuteBody,
    },
    {
      Icon: Languages,
      title: t.family.summaryTitle,
      body: t.family.summaryBody,
      rtl: lang === "en",
    },
  ];
}

export function PlannerView() {
  const { activeCity, lang } = useApp();
  const [mode, setMode] = useState<PlannerMode>("family");
  const t = COPY[lang];
  const forecast = activeCity.forecast.predictedMean;
  const forecastText =
    forecast === null ? t.forecastUnavailable : t.forecastValue(formatPm(forecast));
  const cards = buildCards(mode, forecastText, lang);

  return (
    <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto flex flex-col gap-6 flex-1">
      <section className="sky-glass-card rounded-3xl p-5 sm:p-7 flex flex-wrap items-center justify-between gap-6 anim-rise">
        <div className="flex flex-col gap-1.5 max-w-[680px]">
          <h1 className="font-headline text-display-md text-white">{t.title}</h1>
          <p className="font-body text-body-md sky-muted-text">{t.desc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={mode === "family"}
            onClick={() => setMode("family")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              mode === "family" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            {t.familyMode}
          </button>
          <button
            type="button"
            aria-pressed={mode === "school"}
            onClick={() => setMode("school")}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-label text-label-sm ${
              mode === "school" ? "sky-pill-active" : "sky-pill"
            }`}
          >
            {t.schoolMode}
          </button>
          <Link
            href="/alert"
            className="cta-shine min-h-[44px] px-4 py-2 rounded-xl bg-mint text-on-mint font-label text-label-sm inline-flex items-center gap-1.5 hover:opacity-95 transition"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.alertCta}</span>
          </Link>
        </div>
      </section>

      <section
        key={`visual-${mode}-${lang}`}
        className="visual-card reveal-scale grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl"
      >
        <div className="relative min-h-[250px] sm:min-h-[290px] md:min-h-[330px] md:col-span-5 overflow-hidden">
          <img
            src={
              mode === "school"
                ? "/images/planner-school-walk.webp"
                : "/images/planner-family-fog.webp"
            }
            alt={t.visualAlt[mode]}
            loading="lazy"
            decoding="async"
            style={{
              objectPosition: mode === "school" ? "center 40%" : "center 50%",
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="relative z-10 md:col-span-7 p-5 sm:p-8 flex flex-col justify-center gap-1.5 sm:gap-2">
          <span className="font-label text-label-sm sky-accent-text">
            {t.visualEyebrow}
          </span>
          <h2 className="font-headline text-headline-md sm:text-headline-lg text-white">
            {t.visualTitle[mode]}
          </h2>
          <p className="font-body text-body-sm sm:text-body-md sky-muted-text">
            {t.visualCaption}
          </p>
        </div>
      </section>

      <section
        key={`${mode}-${lang}`}
        id="planner-cards"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {cards.map((card, index) => {
          const Icon = card.Icon ?? CARD_ICONS[index];
          return (
            <article
              key={card.title}
              className="sky-glass-card rounded-2xl p-6 flex flex-col gap-3 anim-rise"
              style={{ animationDelay: `${index * 0.07}s` }}
            >
              <Icon className="h-6 w-6 sky-accent-text" aria-hidden="true" />
              <h2
                className="font-headline text-title-md text-white"
                dir={card.rtl ? "rtl" : undefined}
              >
                {card.title}
              </h2>
              <p
                className="font-body text-body-sm sky-muted-text"
                dir={card.rtl ? "rtl" : undefined}
              >
                {card.body}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
