import { type Locale, type SearchEntry, toPersianDigits } from "@metra/engineering-core";
import { calculateElectricalPower, decodeSmdResistor } from "@metra/engineering-core/electrical";
import {
  CABLE_REF,
  EIA96_REF,
  findCableGland,
  findVectorGroup,
  GLAND_REF,
  NEC_CABLE_REF,
  POWER_REF,
  RESISTOR_REF,
  TRANSFORMER_REF,
  VALIDATED_EIA96,
  VALIDATED_IEC_CABLES,
  VALIDATED_NEC_AMPACITY,
} from "@metra/standards-data/electrical";

const FA_AR_DIGITS: Readonly<Record<string, string>> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

function norm(raw: string): string {
  return raw.replace(/[۰-۹٠-٩]/g, (ch) => FA_AR_DIGITS[ch] ?? ch).trim();
}

export function resolveQuickElectricalCommand(
  rawQuery: string,
  locale: Locale,
): readonly SearchEntry[] {
  const query = norm(rawQuery);
  const results: SearchEntry[] = [];

  // 1. 3-phase power: "30 kW 400V"
  const pwrMatch = /\b(\d+(?:\.\d+)?)\s*kw\s*(\d+(?:\.\d+)?)\s*v\b/i.exec(query);
  if (pwrMatch?.[1] && pwrMatch[2]) {
    const kw = pwrMatch[1];
    const v = pwrMatch[2];
    const res = calculateElectricalPower({
      system: "3ph",
      solveFor: "current",
      voltageV: v,
      powerKw: kw,
      powerFactor: "0.85",
      efficiencyPct: "93",
    });
    if (res.ok) {
      results.push({
        id: `quick-pwr-${kw}-${v}`,
        kind: "tool",
        moduleId: "electrical",
        route: `/electrical?tab=power&kw=${encodeURIComponent(kw)}&v=${encodeURIComponent(v)}`,
        code: "3PH-I",
        order: 5,
        title: {
          fa: `${kw} kW در ${v} V ← جریان ${res.currentFormatted} A (cosφ=0.85, η=93%)`,
          en: `${kw} kW @ ${v} V → ${res.currentFormatted} A (cosφ=0.85, η=93%)`,
        },
        subtitle: {
          fa: `توان ظاهری ${res.apparentPowerFormatted} kVA • IEC 60034-1`,
          en: `Apparent ${res.apparentPowerFormatted} kVA • IEC 60034-1`,
        },
        keywords: [kw, v, "kW", "FLC", "3ph"],
        standardRef: POWER_REF,
      });
      return results;
    }
  }

  // 2. Transformer vector group: "Dyn11"
  const vecMatch = /\b(dyn11|dyn5|yd11|yd1|yyn0|dd0|dz0|ynd11|ynyn0)\b/i.exec(query);
  if (vecMatch?.[1]) {
    const vg = findVectorGroup(vecMatch[1]);
    if (vg) {
      results.push({
        id: `quick-vg-${vg.code}`,
        kind: "standard",
        moduleId: "electrical",
        route: `/electrical?tab=transformer&vg=${encodeURIComponent(vg.code)}`,
        code: vg.code,
        order: 5,
        title: {
          fa: `گروه برداری ${vg.code} — ساعت ${locale === "fa" ? toPersianDigits(String(vg.clockNumber)) : vg.clockNumber} (${vg.phaseShiftDeg}°)، گروه پارالل ${vg.parallelGroup}`,
          en: `Vector Group ${vg.code} — Clock ${vg.clockNumber} (${vg.phaseShiftDeg}°), Parallel Group ${vg.parallelGroup}`,
        },
        subtitle: {
          fa: vg.application.fa,
          en: vg.application.en,
        },
        keywords: [vg.code, "transformer", "IEC 60076"],
        standardRef: TRANSFORMER_REF,
      });
      return results;
    }
  }

  // 3. IEC Cable size: "25 mm2 cable" or "25 mm² cable"
  const cblMatch = /\b(\d+(?:\.\d+)?)\s*mm[2²]\s*cable\b/i.exec(query);
  if (cblMatch?.[1]) {
    const sz = cblMatch[1];
    const row = VALIDATED_IEC_CABLES.find((c) => c.sizeMm2 === sz);
    if (row) {
      results.push({
        id: `quick-cbl-${sz}`,
        kind: "standard",
        moduleId: "electrical",
        route: `/electrical?tab=cables&size=${encodeURIComponent(sz)}`,
        code: `${sz} mm²`,
        order: 6,
        title: {
          fa: `کابل مس ${sz} mm² — XLPE 3ph روش C: ${row.cuXlpe3.C} A / PVC: ${row.cuPvc3.C} A`,
          en: `Cu ${sz} mm² — XLPE 3ph Method C: ${row.cuXlpe3.C} A / PVC: ${row.cuPvc3.C} A`,
        },
        subtitle: {
          fa: `R₂₀ = ${row.cuR20OhmKm} Ω/km • IEC 60364-5-52`,
          en: `R₂₀ = ${row.cuR20OhmKm} Ω/km • IEC 60364-5-52`,
        },
        keywords: [sz, "cable", "IEC 60364"],
        standardRef: CABLE_REF,
      });
      return results;
    }
  }

  // 4. NEC AWG lookup: "AWG 10"
  const awgMatch = /\bawg\s*(\d+(?:\/0)?)\b/i.exec(query);
  if (awgMatch?.[1]) {
    const target = `${awgMatch[1]} AWG`;
    const row = VALIDATED_NEC_AMPACITY.find(
      (r) => r.sizeAwg.toUpperCase() === target.toUpperCase(),
    );
    if (row) {
      results.push({
        id: `quick-awg-${awgMatch[1]}`,
        kind: "standard",
        moduleId: "electrical",
        route: `/electrical?tab=cables&sub=nec&awg=${encodeURIComponent(row.sizeAwg)}`,
        code: row.sizeAwg,
        order: 6,
        title: {
          fa: `${row.sizeAwg} (${row.areaMm2} mm²) — Cu 75 °C: ${row.cu75A} A / 90 °C: ${row.cu90A} A`,
          en: `${row.sizeAwg} (${row.areaMm2} mm²) — Cu 75 °C: ${row.cu75A} A / 90 °C: ${row.cu90A} A`,
        },
        subtitle: {
          fa: "جدول جریان مجاز NEC NFPA 70 Table 310.16",
          en: "NEC NFPA 70 Table 310.16 allowable ampacity",
        },
        keywords: [row.sizeAwg, "NEC", "310.16"],
        standardRef: NEC_CABLE_REF,
      });
      return results;
    }
  }

  // 5. SMD / EIA-96: "SMD 472", "EIA 01C", "SMD 68S"
  const smdMatch = /\b(?:smd|eia)\s*([0-9rkmxyzsabhcdef]{2,4})\b/i.exec(query);
  if (smdMatch?.[1]) {
    const code = smdMatch[1].toUpperCase();
    const res = decodeSmdResistor(code, VALIDATED_EIA96);
    if (res.ok) {
      results.push({
        id: `quick-smd-${code}`,
        kind: "tool",
        moduleId: "electrical",
        route: `/electrical?tab=resistor&smd=${encodeURIComponent(code)}`,
        code: `SMD ${code}`,
        order: 6,
        title: {
          fa: `مقاومت SMD ${code} ← ${res.formatted} (${res.scheme}, ${res.toleranceLabel})`,
          en: `SMD ${code} → ${res.formatted} (${res.scheme}, ${res.toleranceLabel})`,
        },
        subtitle: {
          fa: res.scheme === "EIA-96" ? "رمزگشای دقیق EIA-96" : "رمزگشای IEC 60062",
          en: res.scheme === "EIA-96" ? "EIA-96 1% SMD decoder" : "IEC 60062 SMD decoder",
        },
        keywords: [code, "SMD", "EIA-96", "resistor"],
        standardRef: res.scheme === "EIA-96" ? EIA96_REF : RESISTOR_REF,
      });
      return results;
    }
  }

  // 6. Cable gland: "M20 gland" or "PG13.5"
  const glandMatch =
    /\b(m(?:12|16|20|25|32|40|50|63))\s*gland\b|\b(pg(?:7|9|11|13\.5|16|21|29|36|42|48))\b/i.exec(
      query,
    );
  const glandToken = glandMatch?.[1] ?? glandMatch?.[2];
  if (glandToken) {
    const gland = findCableGland(glandToken);
    if (gland) {
      results.push({
        id: `quick-gland-${gland.id}`,
        kind: "standard",
        moduleId: "electrical",
        route: `/electrical?tab=earthing&gland=${encodeURIComponent(gland.id)}`,
        code: gland.thread,
        order: 7,
        title: {
          fa: `گلند ${gland.thread} — سوراخ پنل ${gland.clearanceHoleMm} mm، آچار ${gland.wrenchAfMm} mm، کابل ${gland.cableOdRangeMm} mm`,
          en: `Gland ${gland.thread} — Hole ${gland.clearanceHoleMm} mm, AF ${gland.wrenchAfMm} mm, Cable ${gland.cableOdRangeMm} mm`,
        },
        subtitle: {
          fa: gland.standard,
          en: gland.standard,
        },
        keywords: [gland.thread, "gland", "EN 62444", "DIN 40430"],
        standardRef: GLAND_REF,
      });
      return results;
    }
  }

  return results;
}
