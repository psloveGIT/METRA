import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const MATERIALS_STANDARDS = [
  definePlannedStandardRef({
    standard: "ASTM A240 / A312",
    edition: "2024",
    publisher: "ASTM",
  }),
  definePlannedStandardRef({
    standard: "ASTM E140",
    edition: "2023",
    publisher: "ASTM",
    clause: "Hardness Conversion Tables",
  }),
  definePlannedStandardRef({
    standard: "EN 10088 / EN 10025",
    edition: "2023",
    publisher: "EN",
  }),
];

export default function MaterialsModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-02"
      phase={2}
      title={{ fa: "مواد، متالورژی و پلیمرها", en: "Materials, Metallurgy & Polymers" }}
      subtitle={{
        fa: "پایگاه داده خواص مکانیکی و حرارتی آلیاژها، پلیمرها، معادل‌یاب استانداردها و تبدیل سختی",
        en: "Alloy & polymer properties, cross-standard lookup (ASTM/EN/DIN/JIS), and ASTM E140 hardness",
      }}
      capabilities={[
        {
          fa: "مرجع فولادهای کربنی و زنگ‌نزن، آلومینیوم، مس، تیتانیوم، سوپرآلیاژهای نیکل و الاستومرها",
          en: "Carbon & stainless steels, aluminum, copper, titanium, nickel superalloys, and elastomers",
        },
        {
          fa: "تبدیل دوطرفه سختی ASTM E140 (HRC / HRB / HBW / HV / UTS)",
          en: "Bidirectional ASTM E140 hardness converter (HRC / HRB / HBW / HV / UTS)",
        },
        {
          fa: "حالت مقایسه جانبی (Side-by-Side Diff) برای تا ۳ متریال با برجسته‌سازی اختلاف",
          en: "Side-by-Side Diff comparison for up to 3 materials with property delta highlights",
        },
      ]}
      standards={MATERIALS_STANDARDS}
    />
  );
}
