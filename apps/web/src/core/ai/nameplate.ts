import type { CalculationSnapshotDraft } from "@core/workbench";
import {
  type BilingualText,
  type CalculationFieldItem,
  hasPersianOrArabic,
  ISO_7200_STANDARD_REF,
  normalizeNumericInput,
} from "@metra/engineering-core";
import {
  extractJsonObjectFromText,
  NAMEPLATE_EQUIPMENT_TYPES,
  type NameplateEquipmentType,
  type NameplateExtraction,
  NameplateExtractionSchema,
  type ParseNameplateResult,
  parseNameplateExtractionJson,
} from "@metra/engineering-core/ai";

export {
  extractJsonObjectFromText,
  NAMEPLATE_EQUIPMENT_TYPES,
  type NameplateEquipmentType,
  type NameplateExtraction,
  NameplateExtractionSchema,
  type ParseNameplateResult,
  parseNameplateExtractionJson,
};

export const MAX_NAMEPLATE_FILE_BYTES = 20 * 1024 * 1024;
const IMAGE_EXT_RE = /\.(?:jpe?g|png|webp|heic|heif|bmp|gif)$/i;

export function validateNameplateImageFile(
  file: File,
):
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: "invalid-type" | "file-too-large" } {
  const isImageMime = file.type.startsWith("image/");
  const isImageExt = file.type === "" && IMAGE_EXT_RE.test(file.name);
  if (!isImageMime && !isImageExt) {
    return { ok: false, reason: "invalid-type" };
  }
  if (file.size > MAX_NAMEPLATE_FILE_BYTES) {
    return { ok: false, reason: "file-too-large" };
  }
  return { ok: true };
}

function cleanOpt(val: string | null): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function cleanNumericParam(val: string | null): string | null {
  const raw = cleanOpt(val);
  if (!raw) return null;
  const normalized = normalizeNumericInput(raw);
  return /^\d+(?:\.\d+)?$/.test(normalized) ? normalized : null;
}

export interface CompressedImageResult {
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
  readonly approxBytes: number;
}

export async function compressImageFileToJpegDataUrl(
  file: File,
  maxDim = 1600,
  quality = 0.85,
): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image file."));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable.");
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.drawImage(img, 0, 0, dstW, dstH);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const base64Len = dataUrl.split(",")[1]?.length ?? 0;
    const approxBytes = Math.round((base64Len * 3) / 4);
    return { dataUrl, width: dstW, height: dstH, approxBytes };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface NameplateHandoffTarget {
  readonly id: string;
  readonly moduleCode: string;
  readonly route: string;
  readonly label: BilingualText;
}

const VALID_TEMA_CODE_RE = /\b([ABCND][EFGHJKX][LMNPSTUW])\b/i;

function extractFlangeClass(raw: string | null): string | null {
  if (!raw) return null;
  const match = raw.match(/(150|300|600|900|1500)/);
  return match?.[1] ?? null;
}

export function buildNameplateHandoffTargets(data: NameplateExtraction): NameplateHandoffTarget[] {
  const targets: NameplateHandoffTarget[] = [];
  const powerKw = cleanNumericParam(data.powerKw);
  const voltageV = cleanNumericParam(data.voltageV);
  const currentA = cleanNumericParam(data.currentA);
  const powerFactor = cleanNumericParam(data.powerFactor);
  const rpm = cleanNumericParam(data.rpm);
  const flowM3h = cleanNumericParam(data.flowM3h);
  const headM = cleanNumericParam(data.headM);
  const ipRating = cleanOpt(data.ipRating);
  const atexMarking = cleanOpt(data.atexMarking);
  const materialGrade = cleanOpt(data.materialGrade);
  const pressureClass = cleanOpt(data.pressureClass);
  const nps = cleanOpt(data.nps);
  const model = cleanOpt(data.model);

  if (data.equipmentType === "motor" || powerKw || voltageV || currentA || powerFactor) {
    const params = new URLSearchParams({ tab: "power" });
    if (powerKw) params.set("kw", powerKw);
    if (voltageV) params.set("v", voltageV);
    if (currentA) params.set("i", currentA);
    if (powerFactor) params.set("pf", powerFactor);
    targets.push({
      id: "electrical",
      moduleCode: "MOD-05",
      route: `/electrical?${params.toString()}`,
      label: { fa: "محاسبه‌گر توان و موتور", en: "Power & Motor Calculator" },
    });
  }

  if (ipRating || atexMarking) {
    const params = new URLSearchParams({ tab: "enclosure" });
    if (ipRating) params.set("ip", ipRating);
    if (atexMarking) params.set("atex", atexMarking);
    targets.push({
      id: "enclosure",
      moduleCode: "MOD-04",
      route: `/instrumentation?${params.toString()}`,
      label: { fa: "دیکودر IP / ATEX", en: "IP / ATEX Decoder" },
    });
  }

  if (data.equipmentType === "pump" || flowM3h || headM) {
    const params = new URLSearchParams({ tab: "pumps" });
    if (flowM3h) params.set("q", flowM3h);
    if (headM) params.set("h", headM);
    if (rpm) params.set("n", rpm);
    if (powerKw) params.set("p", powerKw);
    targets.push({
      id: "pumps",
      moduleCode: "MOD-09",
      route: `/plant-equipment?${params.toString()}`,
      label: { fa: "محاسبه‌گر پمپ API 610", en: "API 610 Pump Calculator" },
    });
  }

  if (materialGrade) {
    const params = new URLSearchParams({ tab: "explorer", q: materialGrade });
    targets.push({
      id: "materials",
      moduleCode: "MOD-02",
      route: `/materials?${params.toString()}`,
      label: { fa: "جستجوی متریال", en: "Materials Lookup" },
    });
  }

  const flangeClass = extractFlangeClass(pressureClass);
  if (flangeClass) {
    const params = new URLSearchParams({ tab: "pipes", sub: "flanges", class: flangeClass });
    if (nps) params.set("nps", nps);
    targets.push({
      id: "mechanical",
      moduleCode: "MOD-03",
      route: `/mechanical?${params.toString()}`,
      label: { fa: "جدول فلنج ASME B16.5", en: "ASME B16.5 Flange Table" },
    });
  } else if (data.equipmentType === "valve") {
    targets.push({
      id: "mechanical",
      moduleCode: "MOD-03",
      route: "/mechanical?tab=steam&sub=valves",
      label: { fa: "مرجع شیرآلات API 598", en: "API 598 Valves Reference" },
    });
  } else if (nps) {
    const params = new URLSearchParams({ tab: "pipes", sub: "schedules", nps });
    targets.push({
      id: "mechanical",
      moduleCode: "MOD-03",
      route: `/mechanical?${params.toString()}`,
      label: { fa: "جدول لوله ASME B36.10M", en: "ASME B36.10M Pipe Table" },
    });
  }

  if (data.equipmentType === "exchanger") {
    const params = new URLSearchParams({ tab: "tema" });
    const searchPool = [model ?? "", ...data.standardCodes].join(" ");
    const temaMatch = searchPool.match(VALID_TEMA_CODE_RE);
    if (temaMatch?.[1]) {
      params.set("code", temaMatch[1].toUpperCase());
    }
    targets.push({
      id: "exchanger",
      moduleCode: "MOD-09",
      route: `/plant-equipment?${params.toString()}`,
      label: { fa: "دیکودر مبدل TEMA", en: "TEMA Exchanger Decoder" },
    });
  }

  return targets;
}

export const EQUIPMENT_LABELS: Readonly<Record<NameplateEquipmentType, BilingualText>> = {
  motor: { fa: "الکتروموتور", en: "Electric Motor" },
  pump: { fa: "پمپ", en: "Pump" },
  valve: { fa: "شیر صنعتی", en: "Industrial Valve" },
  flange: { fa: "فلنج", en: "Flange" },
  instrument: { fa: "ابزار دقیق", en: "Instrument" },
  exchanger: { fa: "مبدل حرارتی", en: "Heat Exchanger" },
  general: { fa: "تجهیز صنعتی", en: "Industrial Equipment" },
};

export function buildNameplateSnapshotDraft(data: NameplateExtraction): CalculationSnapshotDraft {
  const inputs: CalculationFieldItem[] = [
    {
      label: { fa: "نوع تجهیز", en: "Equipment Type" },
      value: EQUIPMENT_LABELS[data.equipmentType],
      isCode: false,
    },
  ];
  const pushInput = (fa: string, en: string, val: string | null) => {
    const cleaned = cleanOpt(val);
    if (!cleaned) return;
    inputs.push({ label: { fa, en }, value: cleaned, isCode: !hasPersianOrArabic(cleaned) });
  };
  pushInput("تگ تجهیز", "Tag No.", data.tagNo);
  pushInput("سازنده", "Manufacturer", data.manufacturer);
  pushInput("مدل", "Model", data.model);
  pushInput("شماره سریال", "Serial No.", data.serialNo);
  if (data.standardCodes.length > 0) {
    const joined = data.standardCodes
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ");
    if (joined) {
      inputs.push({
        label: { fa: "استانداردهای پلاک", en: "Nameplate Standards" },
        value: joined,
        isCode: !hasPersianOrArabic(joined),
      });
    }
  }

  const outputs: CalculationFieldItem[] = [];
  const pushOut = (
    fa: string,
    en: string,
    val: string | null,
    unit?: string,
    highlight = false,
  ) => {
    const cleaned = cleanOpt(val);
    if (!cleaned) return;
    outputs.push({
      label: { fa, en },
      value: cleaned,
      unit,
      highlight,
      isCode: !hasPersianOrArabic(cleaned),
    });
  };
  pushOut("توان", "Power", data.powerKw, "kW", true);
  pushOut("ولتاژ", "Voltage", data.voltageV, "V");
  pushOut("جریان", "Current", data.currentA, "A");
  pushOut("فرکانس", "Frequency", data.frequencyHz, "Hz");
  pushOut("ضریب قدرت (cosφ)", "Power Factor", data.powerFactor);
  pushOut("دور نامی", "Speed", data.rpm, "rpm");
  pushOut("درجه حفاظت IP", "IP Rating", data.ipRating);
  pushOut("نشانه‌گذاری ATEX", "ATEX Marking", data.atexMarking);
  pushOut("دبی", "Flow Rate", data.flowM3h, "m³/h", data.equipmentType === "pump");
  pushOut("هد", "Head", data.headM, "m");
  pushOut("فشار", "Pressure", data.pressureBar, "bar");
  pushOut("دما", "Temperature", data.temperatureC, "°C");
  pushOut("سایز اسمی NPS", "NPS", data.nps);
  pushOut("کلاس فشار", "Pressure Class", data.pressureClass);
  pushOut("گرید متریال", "Material Grade", data.materialGrade);

  if (outputs.length === 0) {
    outputs.push({
      label: { fa: "وضعیت استخراج", en: "Extraction Status" },
      value: { fa: "اطلاعات شناسایی ثبت شد", en: "Identification details recorded" },
      isCode: false,
    });
  }

  const label = EQUIPMENT_LABELS[data.equipmentType];
  const cleanedTag = cleanOpt(data.tagNo);
  const tagSuffix = cleanedTag ? ` (${cleanedTag})` : "";
  const handoffs = buildNameplateHandoffTargets(data);

  return {
    moduleId: "workbench",
    toolTitle: {
      fa: `شناسنامه پلاک ${label.fa}${tagSuffix}`,
      en: `${label.en} Nameplate Sheet${tagSuffix}`,
    },
    route: handoffs[0]?.route ?? "/workbench?tab=projects",
    standardRefs: [ISO_7200_STANDARD_REF],
    inputs,
    outputs,
  };
}
