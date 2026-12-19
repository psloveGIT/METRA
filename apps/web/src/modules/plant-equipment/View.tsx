import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const PLANT_EQUIPMENT_STANDARDS = [
  definePlannedStandardRef({
    standard: "TEMA Standards",
    edition: "10th Ed. (2019)",
    publisher: "TEMA",
  }),
  definePlannedStandardRef({
    standard: "API 520 / API 526",
    edition: "10th / 7th Ed.",
    publisher: "API",
  }),
  definePlannedStandardRef({
    standard: "API 610",
    edition: "12th Ed. (2021)",
    publisher: "API",
  }),
  definePlannedStandardRef({
    standard: "API 650",
    edition: "13th Ed. (2020)",
    publisher: "API",
  }),
  definePlannedStandardRef({
    standard: "ASME BPVC Section VIII, Div. 1",
    edition: "2023",
    publisher: "ASME",
  }),
  definePlannedStandardRef({
    standard: "ISO 20816-1 / 20816-3",
    edition: "2016 / 2022",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "ISO 15",
    edition: "2017",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "IAPWS-IF97",
    edition: "R7-97 (2012)",
    publisher: "IAPWS",
  }),
  definePlannedStandardRef({
    standard: "ASME B30.9",
    edition: "2021",
    publisher: "ASME",
  }),
];

export default function PlantEquipmentModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-09"
      phase={5.5}
      title={{
        fa: "تجهیزات فرآیندی، نیروگاهی و کارخانه‌ای",
        en: "Process, Power-Plant & Factory Equipment",
      }}
      subtitle={{
        fa: "مبدل‌های حرارتی TEMA، شیرهای اطمینان API 520/526، پمپ‌های API 610، مخازن، ارتعاش، بلبرینگ، بخار اشباع و باربرداری",
        en: "TEMA heat exchangers, API 520/526 PSVs, API 610 pumps, tanks & vessels, vibration zones, bearings, steam tables, and rigging",
      }}
      capabilities={[
        {
          fa: "رمزگشای سه‌حرفی تعاملی SVG مبدل‌های حرارتی پوسته-لوله TEMA (مانند AES و BEM) به همراه ضرایب رسوب (Fouling Factors)",
          en: "Interactive SVG 3-letter TEMA shell-and-tube heat exchanger decoder (e.g. AES, BEM) with fouling factors",
        },
        {
          fa: "جدول و راهنمای اریفیس‌های استاندارد شیرهای اطمینان PSV بر اساس API 520 / API 526 (حروف D تا T)",
          en: "API 520 / API 526 standard PSV orifice letter reference table (D through T) and effective area lookup",
        },
        {
          fa: "محاسبه‌گر قوانین تشابه پمپ‌های گریز از مرکز (Affinity Laws) و مرجع پمپ‌های API 610 / حاشیه NPSH",
          en: "API 610 centrifugal pump reference and Affinity Laws solver (flow, head, shaft power) with NPSH margin notes",
        },
        {
          fa: "مرجع مقدماتی ضخامت دیواره مخازن ذخیره اتمسفریک API 650 و مخازن تحت فشار ASME BPVC Section VIII, Div. 1",
          en: "Preliminary wall-thickness reference for API 650 atmospheric tanks and ASME BPVC Sec. VIII Div. 1 pressure vessels",
        },
        {
          fa: "ماتریس مناطق شدت ارتعاشات ماشین‌های دوار (A تا D) بر اساس ISO 20816 برحسب سرعت RMS",
          en: "ISO 20816 vibration severity evaluation zones (A–D) in mm/s RMS across machine classes",
        },
        {
          fa: "رمزگشای کد بلبرینگ و رولبرینگ‌های ISO 15 (سری، قطر داخلی و پسوندهای لقی و آب‌بندی)",
          en: "ISO 15 rolling bearing designation decoder (series, bore code, clearance, and seal suffixes)",
        },
        {
          fa: "جداول مرجع بخار اشباع IAPWS-IF97 و محاسبه‌گر ضریب افزایش کشش اسلینگ‌های باربرداری ASME B30.9",
          en: "IAPWS-IF97 saturated steam property reference and ASME B30.9 rigging sling angle tension factor solver",
        },
      ]}
      standards={PLANT_EQUIPMENT_STANDARDS}
    />
  );
}
