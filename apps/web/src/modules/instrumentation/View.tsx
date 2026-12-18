import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const INSTRUMENTATION_STANDARDS = [
  definePlannedStandardRef({
    standard: "IEC 60751",
    edition: "2022 (Ed. 3.0)",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "NIST ITS-90",
    edition: "Monograph 175 (1993)",
    publisher: "NIST",
  }),
  definePlannedStandardRef({
    standard: "IEC 60584-1",
    edition: "2013 (Ed. 3.0)",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "IEC 60529",
    edition: "2013",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "IEC 60079 Series",
    edition: "2020",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "Directive 2014/34/EU (ATEX)",
    edition: "2014",
    publisher: "EU",
  }),
];

export default function InstrumentationModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-04"
      phase={4}
      title={{ fa: "ابزار دقیق و کنترل", en: "Instrumentation & Control" }}
      subtitle={{
        fa: "مقیاس‌دهی حلقه 4–20 mA، چندجمله‌ای دقیق RTD و ترموکوپل و رمزگشای IP/NEMA/ATEX",
        en: "4–20 mA loop scaling, exact IEC 60751 RTD / ITS-90 thermocouple solvers, and IP/ATEX decoders",
      }}
      capabilities={[
        {
          fa: "مقیاس‌دهنده دوطرفه 4–20 mA و 0–10 V با استخراج جذر و جدول کالیبراسیون ۵ نقطه‌ای",
          en: "Bidirectional 4–20 mA / 0–10 V scaler with square-root mode and 5-point calibration sheet",
        },
        {
          fa: "محاسبه‌گر دقیق RTD (PT100/PT1000) و ترموکوپل (K/J/T/E/N/R/S/B) همراه با جبران CJC",
          en: "Exact Callendar–Van Dusen RTD & ITS-90 Thermocouple solvers with cold-junction compensation",
        },
        {
          fa: "رمزگشای تعاملی کدهای حفاظتی IP67/IP69K، NEMA 250 و نواحی ضدانفجار ATEX/IECEx",
          en: "Interactive token decoders for IEC 60529 IP, NEMA 250, and ATEX/IECEx markings",
        },
      ]}
      standards={INSTRUMENTATION_STANDARDS}
    />
  );
}
