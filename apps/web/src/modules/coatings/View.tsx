import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const COATINGS_STANDARDS = [
  definePlannedStandardRef({
    standard: "ISO 2808",
    edition: "2019",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "ISO 8501-1",
    edition: "2007",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "SSPC-SP / NACE",
    edition: "2020",
    publisher: "SSPC",
  }),
  definePlannedStandardRef({
    standard: "ISO 12944",
    edition: "2018",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "RAL Classic Registry",
    edition: "213 Standard Colors",
    publisher: "RAL gGmbH",
  }),
];

export default function CoatingsModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-06"
      phase={5}
      title={{ fa: "پوشش‌ها، ۲۱۳ رنگ RAL و خوردگی", en: "Coatings, 213 RAL Classic & Corrosion" }}
      subtitle={{
        fa: "محاسبه‌گر ضخامت فیلم DFT/WFT و مصرف رنگ، آماده‌سازی سطح ISO 8501 / SSPC و کاتالوگ کامل ۲۱۳ رنگ RAL Classic",
        en: "ISO 2808 DFT/WFT paint consumption, ISO 8501-1 / SSPC surface prep, and complete 213 RAL Classic catalog",
      }}
      capabilities={[
        {
          fa: "محاسبه دقیق DFT ↔ WFT بر اساس درصد جامدات حجمی، رقیق‌کننده و ضریب اتلاف کارگاهی",
          en: "Exact DFT ↔ WFT calculation with volume solids %, thinner addition, and practical loss factor",
        },
        {
          fa: "کاتالوگ تعاملی کامل ۲۱۳ رنگ رسمی RAL Classic با کد سه‌گانه، Hex/RGB و مقایسه کناری",
          en: "Complete 213 RAL Classic interactive swatch catalog with sRGB Hex/RGB and side-by-side compare",
        },
        {
          fa: "کد رنگ لوله‌کشی ASME A13.1 / DIN 2403 و ماتریس سازگاری خوردگی گالوانیک ASTM G82",
          en: "ASME A13.1 / DIN 2403 pipe identification colors and ASTM G82 galvanic compatibility matrix",
        },
      ]}
      standards={COATINGS_STANDARDS}
    />
  );
}
