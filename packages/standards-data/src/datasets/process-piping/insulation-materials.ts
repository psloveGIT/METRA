import { defineStandardRef } from "@metra/engineering-core";
import type {
  InsulationMaterialEntry,
  JacketingEmissivityEntry,
} from "@metra/engineering-core/process-piping";

export const INSULATION_MATERIALS_REF = defineStandardRef({
  standard: "ASTM C680 / C1055",
  edition: "2019 / 2020",
  publisher: "ASTM",
  clause: "Table 1 (Surface Emissivity) & ASTM C547 / C533 / C552 / C591 / C534 / C1728",
  clauseFa: "جدول 1 (ضریب گسیل جکت) و منحنی هدایت حرارتی ۶ عایق صنعتی ASTM",
  notes:
    "Curated industrial piping insulation thermal conductivity curves k(T_m) in W/(m·K) (pure decimal strings) and jacketing surface emissivities for ASTM C680 heat-transfer calculations.",
  notesFa:
    "منحنی‌های ضریب هدایت حرارتی k(T_m) برحسب W/(m·K) و ضریب گسیل سطوح جکت بر اساس استانداردهای ASTM برای محاسبات عایق‌کاری خطوط لوله.",
  verifiedByTest: true,
});

export const STANDARD_REF = INSULATION_MATERIALS_REF;

const COMMERCIAL_THICKNESSES: string[] = ["25", "38", "50", "65", "75", "100", "125", "150"];

export const INSULATION_MATERIALS: readonly InsulationMaterialEntry[] = [
  {
    id: "mineral-wool",
    designation: "Mineral Wool / Rockwool",
    astmSpec: "ASTM C547",
    title: {
      fa: "پشم سنگ / پشم معدنی (ASTM C547)",
      en: "Mineral Wool / Rockwool (ASTM C547)",
    },
    service: "hot",
    minTempC: "0",
    maxTempC: "650",
    kCurve: [
      { meanTempC: "0", kWmK: "0.033" },
      { meanTempC: "24", kWmK: "0.036" },
      { meanTempC: "93", kWmK: "0.045" },
      { meanTempC: "149", kWmK: "0.054" },
      { meanTempC: "204", kWmK: "0.064" },
      { meanTempC: "260", kWmK: "0.077" },
      { meanTempC: "316", kWmK: "0.092" },
      { meanTempC: "371", kWmK: "0.111" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "پرکاربردترین عایق خطوط بخار و فرآیند گرم با مقاومت عالی در برابر حرارت و آتش.",
      en: "Workhorse fibrous pipe insulation for steam and hot process lines up to 650 °C.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "calcium-silicate",
    designation: "Calcium Silicate Type I",
    astmSpec: "ASTM C533",
    title: {
      fa: "کلسیم سیلیکات تیپ I (ASTM C533)",
      en: "Calcium Silicate Type I (ASTM C533)",
    },
    service: "hot",
    minTempC: "25",
    maxTempC: "650",
    kCurve: [
      { meanTempC: "20", kWmK: "0.053" },
      { meanTempC: "38", kWmK: "0.055" },
      { meanTempC: "93", kWmK: "0.061" },
      { meanTempC: "149", kWmK: "0.066" },
      { meanTempC: "204", kWmK: "0.072" },
      { meanTempC: "260", kWmK: "0.078" },
      { meanTempC: "316", kWmK: "0.085" },
      { meanTempC: "371", kWmK: "0.095" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "عایق صلب با استحکام فشاری بالا؛ مناسب خطوط تردد و سرویس‌های دما بالای پالایشگاهی.",
      en: "Rigid, abuse-resistant high-temperature insulation suited for heavy industrial traffic.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "cellular-glass",
    designation: "Cellular Glass",
    astmSpec: "ASTM C552",
    title: {
      fa: "شیشه سلولی / فوم‌گلس (ASTM C552)",
      en: "Cellular Glass / Foamglas (ASTM C552)",
    },
    service: "dual",
    minTempC: "-268",
    maxTempC: "482",
    kCurve: [
      { meanTempC: "-157", kWmK: "0.023" },
      { meanTempC: "-129", kWmK: "0.025" },
      { meanTempC: "-100", kWmK: "0.029" },
      { meanTempC: "-20", kWmK: "0.038" },
      { meanTempC: "24", kWmK: "0.043" },
      { meanTempC: "93", kWmK: "0.054" },
      { meanTempC: "149", kWmK: "0.065" },
      { meanTempC: "260", kWmK: "0.090" },
      { meanTempC: "316", kWmK: "0.106" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "کاملاً غیرقابل‌نفوذ به بخار آب؛ گزینه برتر برای سرویس‌های کرایوژنیک، سرد و دوجانبه.",
      en: "Impermeable closed-cell glass ideal for cryogenic, cold, and cyclic dual-temp piping.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "pir",
    designation: "Polyisocyanurate (PIR)",
    astmSpec: "ASTM C591",
    title: {
      fa: "پلی‌ایزوسیانورات PIR (ASTM C591)",
      en: "Polyisocyanurate / PIR (ASTM C591)",
    },
    service: "cold",
    minTempC: "-180",
    maxTempC: "150",
    kCurve: [
      { meanTempC: "-100", kWmK: "0.017" },
      { meanTempC: "-20", kWmK: "0.021" },
      { meanTempC: "10", kWmK: "0.023" },
      { meanTempC: "24", kWmK: "0.025" },
      { meanTempC: "60", kWmK: "0.029" },
      { meanTempC: "100", kWmK: "0.034" },
      { meanTempC: "120", kWmK: "0.037" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "ضریب هدایت بسیار پایین برای خطوط سرد، چیلد واتر و LNG (با مانع بخار مناسب).",
      en: "Very low thermal conductivity rigid foam for chilled water, cold, and LNG lines.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "elastomeric-foam",
    designation: "Elastomeric Foam",
    astmSpec: "ASTM C534",
    title: {
      fa: "فوم الاستومری سلول بسته (ASTM C534)",
      en: "Closed-Cell Elastomeric Foam (ASTM C534)",
    },
    service: "cold",
    minTempC: "-50",
    maxTempC: "105",
    kCurve: [
      { meanTempC: "-30", kWmK: "0.032" },
      { meanTempC: "0", kWmK: "0.035" },
      { meanTempC: "24", kWmK: "0.038" },
      { meanTempC: "50", kWmK: "0.041" },
      { meanTempC: "80", kWmK: "0.045" },
      { meanTempC: "95", kWmK: "0.048" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "انعطاف‌پذیر و مقاوم در برابر نفوذ بخار آب؛ پرمصرف در تأسیسات HVAC و خطوط آب سرد.",
      en: "Flexible closed-cell insulation widely used in HVAC and chilled-water piping.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "aerogel",
    designation: "Hydrophobic Aerogel Blanket",
    astmSpec: "ASTM C1728",
    title: {
      fa: "پتوی آئروژل آب‌گریز (ASTM C1728)",
      en: "Hydrophobic Aerogel Blanket (ASTM C1728)",
    },
    service: "dual",
    minTempC: "-200",
    maxTempC: "650",
    kCurve: [
      { meanTempC: "-100", kWmK: "0.014" },
      { meanTempC: "24", kWmK: "0.016" },
      { meanTempC: "100", kWmK: "0.018" },
      { meanTempC: "200", kWmK: "0.022" },
      { meanTempC: "300", kWmK: "0.028" },
      { meanTempC: "400", kWmK: "0.038" },
    ],
    standardThicknessesMm: COMMERCIAL_THICKNESSES,
    notes: {
      fa: "فوق‌العاده نازک با کمترین هدایت حرارتی؛ عالی برای فضاهای تنگ و کاهش ریسک CUI.",
      en: "Ultra-low-k flexible blanket ideal for space-constrained hot/cold lines and CUI mitigation.",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
];

export const JACKETING_EMISSIVITIES: readonly JacketingEmissivityEntry[] = [
  {
    id: "oxidized-aluminum",
    emissivity: "0.10",
    title: {
      fa: "آلومینیوم اکسیدشده (ε = 0.10)",
      en: "Oxidized Aluminum (ε = 0.10)",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "bright-ss",
    emissivity: "0.25",
    title: {
      fa: "فولاد زنگ‌نزن براق (ε = 0.25)",
      en: "Bright Stainless Steel (ε = 0.25)",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "galvanized-steel",
    emissivity: "0.28",
    title: {
      fa: "فولاد گالوانیزه اکسیدشده (ε = 0.28)",
      en: "Oxidized Galvanized Steel (ε = 0.28)",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "bare-carbon-steel",
    emissivity: "0.80",
    title: {
      fa: "فولاد کربنی بدون روکش (ε = 0.80)",
      en: "Bare Carbon Steel (ε = 0.80)",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
  {
    id: "pvc-painted-mastic",
    emissivity: "0.90",
    title: {
      fa: "PVC / رنگ‌شده / ماستیک (ε = 0.90)",
      en: "PVC / Painted / Mastic (ε = 0.90)",
    },
    standardRef: INSULATION_MATERIALS_REF,
  },
];
