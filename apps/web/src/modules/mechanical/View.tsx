import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const MECHANICAL_STANDARDS = [
  definePlannedStandardRef({
    standard: "ASME B36.10M / B36.19M",
    edition: "2022",
    publisher: "ASME",
  }),
  definePlannedStandardRef({
    standard: "ASME B16.5",
    edition: "2020",
    publisher: "ASME",
  }),
  definePlannedStandardRef({
    standard: "ISO 286-1 / 286-2",
    edition: "2010",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "Crane Technical Paper 410",
    edition: "2018 Ed.",
    publisher: "CRANE",
  }),
];

export default function MechanicalModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-03"
      phase={3}
      title={{ fa: "مکانیک، پایپینگ و سیالات", en: "Mechanical, Piping & Fluids" }}
      subtitle={{
        fa: "جداول لوله و فلنج ASME، پیچ و گشتاور، پروفیل‌های ساختمانی، انطباقات ISO 286 و افت فشار",
        en: "ASME pipe/flange tables, fasteners & torque, structural sections, ISO 286 fits, and fluid flow",
      }}
      capabilities={[
        {
          fa: "جداول لوله ASME B36.10M/19M و فلنج‌های ASME B16.5 همراه با دیاگرام SVG تعاملی",
          en: "ASME B36.10M/19M pipe schedules & ASME B16.5 flanges with interactive SVG diagrams",
        },
        {
          fa: "محاسبه‌گر انطباقات و تلرانس‌های ISO 286-1/2 (مانند H7/g6) و پروفیل‌های IPE/HEB",
          en: "ISO 286-1/2 fits & tolerance solver (e.g. H7/g6) plus EN 10365 IPE/HEB profiles",
        },
        {
          fa: "محاسبات جریان سیالات Crane TP-410 (عدد رینولدز، دارسی-ویسباخ و سایزینگ شیر Cv/Kv)",
          en: "Crane TP-410 fluid flow solver (Reynolds, Colebrook-White, Darcy-Weisbach, Cv/Kv)",
        },
      ]}
      standards={MECHANICAL_STANDARDS}
    />
  );
}
