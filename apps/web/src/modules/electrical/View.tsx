import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const ELECTRICAL_STANDARDS = [
  definePlannedStandardRef({
    standard: "IEC 60364-5-52",
    edition: "2009",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "NFPA 70 (NEC)",
    edition: "2023",
    publisher: "NFPA",
    clause: "Table 310.16 & Ch. 9",
  }),
  definePlannedStandardRef({
    standard: "IEC 60034-1",
    edition: "2022",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "IEC 60062",
    edition: "2016",
    publisher: "IEC",
  }),
];

export default function ElectricalModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-05"
      phase={4}
      title={{ fa: "برق صنعتی و قدرت", en: "Electrical & Power" }}
      subtitle={{
        fa: "انتخاب مقطع کابل و افت ولتاژ IEC/NEC، توان سه‌فاز و ضریب قدرت، پرشدگی لوله‌کابل و کد رنگ مقاومت",
        en: "IEC/NEC cable sizing & voltage drop, AC power & PF correction, conduit fill, and resistor color codes",
      }}
      capabilities={[
        {
          fa: "سایزینگ کابل تک‌فاز و سه‌فاز بر اساس افت ولتاژ مجاز و ضرایب کاهش دما و نصب",
          en: "Single & three-phase cable sizing with voltage drop and ambient/installation derating",
        },
        {
          fa: "محاسبه‌گر توان حقیقی، ظاهری و راکتیو (kW/kVA/kVAR)، بانک خازنی و جریان نامی موتور",
          en: "AC power triangle (kW/kVA/kVAR), PF capacitor bank sizing, and IEC 60034 motor FLA",
        },
        {
          fa: "محاسبه درصد پرشدگی کاندوئیت NEC Chapter 9 و رمزگشای گرافیکی SVG مقاومت ۴ و ۵ حلقه",
          en: "NEC Chapter 9 conduit fill gauge and interactive 4/5-band SVG resistor decoder",
        },
      ]}
      standards={ELECTRICAL_STANDARDS}
    />
  );
}
