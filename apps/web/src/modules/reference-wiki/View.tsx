import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const WIKI_STANDARDS = [
  definePlannedStandardRef({
    standard: "ASME Y14.5",
    edition: "2018",
    publisher: "ASME",
    clause: "GD&T Characteristic Symbols",
  }),
  definePlannedStandardRef({
    standard: "AWS D1.1",
    edition: "2020",
    publisher: "AWS",
  }),
  definePlannedStandardRef({
    standard: "ISO 2553",
    edition: "2019",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "ISO 9712",
    edition: "2021",
    publisher: "ISO",
  }),
];

export default function ReferenceWikiModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-07"
      phase={5}
      title={{ fa: "دانشنامه مرجع کارگاهی", en: "Workshop Reference Wiki" }}
      subtitle={{
        fa: "مرجع سریع تصویری SVG برای تلرانس‌های هندسی GD&T، علائم جوشکاری و روش‌های آزمون غیرمخرب NDT",
        en: "Interactive SVG visual guides for ASME Y14.5 GD&T, AWS/ISO welding symbols, and NDT methods",
      }}
      capabilities={[
        {
          fa: "۱۴ نماد کنترل هندسی GD&T (ASME Y14.5) همراه با راهنمای دیتام و کادر کنترل مشخصه",
          en: "14 ASME Y14.5 GD&T geometric symbols with datum and feature control frame guides",
        },
        {
          fa: "علائم استاندارد جوشکاری AWS/ISO 2553 و طبقه‌بندی الکترودهای پرکاربرد",
          en: "AWS/ISO 2553 welding symbol reference and common electrode classification",
        },
        {
          fa: "ماتریس مقایسه روش‌های آزمون غیرمخرب NDT (VT, PT, MT, UT, RT, ET)",
          en: "NDT methods comparison matrix (VT, PT, MT, UT, RT, ET) with application limits",
        },
      ]}
      standards={WIKI_STANDARDS}
    />
  );
}
