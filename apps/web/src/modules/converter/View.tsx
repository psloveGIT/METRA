import { ModuleBlueprintView } from "@core/ui";
import { BIPM_SI_9TH, CODATA_2022, NIST_SP_811 } from "@metra/standards-data";

const CONVERTER_STANDARDS = [BIPM_SI_9TH, NIST_SP_811, CODATA_2022] as const;

export default function ConverterModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-01"
      phase={1}
      title={{ fa: "مبدل جامع واحدها", en: "Universal Unit Converter" }}
      subtitle={{
        fa: "تبدیل قطعی یکاها با موتور Decimal.js در بیش از ۱۸ کمیت مهندسی و صنعتی",
        en: "Deterministic Decimal.js unit conversion across 18+ physical and industrial quantities",
      }}
      capabilities={[
        {
          fa: "جدول تبدیل زنده چندیکایی با کنترل ارقام بامعنی (۲ تا ۸ رقم)",
          en: "Live multi-unit readout grid with configurable significant figures (2–8)",
        },
        {
          fa: "تبدیل دقیق دماهای آفست‌دار (°C / °F / K / °R) و یکاهای ترکیبی صنعتی",
          en: "Exact offset temperature conversions (°C / °F / K / °R) and compound industrial units",
        },
        {
          fa: "تجزیه‌گر سریع دستور از Ctrl+K (مانند 25 bar to psi) و تاریخچه محلی Dexie",
          en: "Quick conversion parser via Ctrl+K (e.g. 25 bar to psi) with offline Dexie history",
        },
      ]}
      standards={CONVERTER_STANDARDS}
    />
  );
}
