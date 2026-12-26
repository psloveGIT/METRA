import { type Locale, type SearchEntry, toLatinDigits } from "@metra/engineering-core";
import {
  calculateSlingRigging,
  decodeBearingCode,
  decodeTemaCode,
  evaluateIso20816Vibration,
} from "@metra/engineering-core/plant-equipment";
import {
  API_526_REF,
  API_610_REF,
  API_650_ASME_REF,
  ASME_B309_REF,
  ISO_15_REF,
  ISO_20816_REF,
  TEMA_EXCHANGER_REF,
  VALIDATED_API_526_ORIFICES,
  VALIDATED_API_610_PUMPS,
} from "@metra/standards-data/plant-equipment";

export function resolveQuickPlantEquipment(rawQuery: string, locale: Locale): SearchEntry | null {
  const q = toLatinDigits(rawQuery).trim();
  const lower = q.toLowerCase();
  const isFa = locale === "fa";

  // 1. TEMA 3-letter code e.g. "TEMA AES"
  const temaMatch = q.match(/\btema\s+([a-z]{3})\b/i);
  if (temaMatch) {
    const code = (temaMatch[1] ?? "").toUpperCase();
    const decoded = decodeTemaCode(code);
    if (decoded.ok) {
      return {
        id: `quick-tema-${code}`,
        kind: "tool",
        moduleId: "plant-equipment",
        route: `/plant-equipment?tab=tema&code=${code}`,
        code: `TEMA ${code}`,
        order: -8,
        title: {
          fa: `مبدل حرارتی TEMA ${code} (${decoded.removableBundle ? "باندل متحرک" : "تیوب‌شیت ثابت"})`,
          en: `TEMA ${code} Exchanger (${decoded.removableBundle ? "Removable Bundle" : "Fixed Tubesheet"})`,
        },
        subtitle: {
          fa: `هد جلو ${decoded.front} • شل ${decoded.shell} • هد عقب ${decoded.rear}`,
          en: `Front ${decoded.front} • Shell ${decoded.shell} • Rear ${decoded.rear}`,
        },
        keywords: ["tema", code],
        standardRef: TEMA_EXCHANGER_REF,
      };
    }
  }

  // 2. API 526 Orifice / PSV lookup e.g. "PSV K" or "API 526 H"
  const psvMatch = q.match(/\b(?:psv|prv|api\s*52[06])(?:\s+([defghjklmnpqrt]))?\b/i);
  if (psvMatch) {
    const letter = (psvMatch[1] ?? "").toUpperCase();
    const orifice = letter
      ? VALIDATED_API_526_ORIFICES.find((o) => o.letter === letter)
      : undefined;
    if (orifice) {
      return {
        id: `quick-psv-${orifice.letter}`,
        kind: "tool",
        moduleId: "plant-equipment",
        route: `/plant-equipment?tab=psv&orifice=${orifice.letter}`,
        code: `PSV ${orifice.letter}`,
        order: -8,
        title: {
          fa: `اوریفیس API 526 حرف ${orifice.letter}: ${orifice.areaMm2} mm² (${orifice.areaIn2} in²)`,
          en: `API 526 Orifice ${orifice.letter}: ${orifice.areaMm2} mm² (${orifice.areaIn2} in²)`,
        },
        subtitle: {
          fa: `فلنج متداول ${orifice.typicalInletOutlet} — باز کردن سایزر PSV`,
          en: `Typical Flange ${orifice.typicalInletOutlet} — Open PSV Sizer`,
        },
        keywords: ["psv", "api 526", orifice.letter],
        standardRef: API_526_REF,
      };
    }
    return {
      id: "quick-psv-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=psv",
      code: "API 520",
      order: -7,
      title: {
        fa: "سایزینگ شیر اطمینان (API 520 / 526)",
        en: "PSV Sizing Calculator (API 520 / 526)",
      },
      subtitle: {
        fa: "گاز/بخار، مایع و انتخاب خودکار اوریفیس D تا T",
        en: "Gas/vapor, liquid & auto API 526 orifice D–T selection",
      },
      keywords: ["psv", "api 520", "api 526"],
      standardRef: API_526_REF,
    };
  }

  // 3. API 610 Pump Type e.g. "OH2", "BB5", "VS6", "API 610"
  const pumpMatch = q.match(/\b(oh[1-6]|bb[1-5]|vs[1-7])\b/i);
  if (pumpMatch) {
    const code = (pumpMatch[1] ?? "").toUpperCase();
    const pump = VALIDATED_API_610_PUMPS.find((p) => p.code === code);
    if (pump) {
      return {
        id: `quick-pump-${code}`,
        kind: "tool",
        moduleId: "plant-equipment",
        route: `/plant-equipment?tab=pumps&q=${code}`,
        code,
        order: -8,
        title: {
          fa: `پمپ API 610 تیپ ${code}: ${pump.title.fa}`,
          en: `API 610 ${code}: ${pump.title.en}`,
        },
        subtitle: pump.typicalService,
        keywords: ["api 610", code],
        standardRef: API_610_REF,
      };
    }
  }
  if (/\b(?:api\s*610|npsh[ar]?)\b/i.test(q)) {
    return {
      id: "quick-pumps-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=pumps",
      code: "API 610",
      order: -7,
      title: {
        fa: "پمپ‌های API 610، قوانین تشابه و NPSHa",
        en: "API 610 Pumps, Affinity Laws & NPSHa",
      },
      subtitle: {
        fa: "۱۸ تیپ پمپ، محاسبه توان شفت و هشدار کاویتاسیون",
        en: "18 pump types, shaft power & cavitation margin check",
      },
      keywords: ["api 610", "npsh"],
      standardRef: API_610_REF,
    };
  }

  // 4. API 650 / ASME VIII
  if (/\b(?:api\s*650|asme\s*viii|ug-?27|ug-?32)\b/i.test(q) || q.includes("مخزن ذخیره")) {
    return {
      id: "quick-vessels-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=vessels",
      code: "VIII / 650",
      order: -7,
      title: {
        fa: "مخازن تحت فشار ASME VIII و مخزن اتمسفریک API 650",
        en: "ASME VIII Vessels & API 650 Tanks (1-Foot)",
      },
      subtitle: {
        fa: "ضخامت پوسته، عدسی و MAWP بر اساس UG-27/32 و API 650",
        en: "Shell/head thickness, MAWP & 1-Foot storage tank sizing",
      },
      keywords: ["api 650", "asme viii"],
      standardRef: API_650_ASME_REF,
    };
  }

  // 5. ISO 20816 Vibration quick check e.g. "ISO 20816 5.2", "vibration 5.2 mm/s", "ارتعاش ۵.۲"
  const vibMatch = q.match(
    /(?:\b(?:iso\s*20816(?:-3)?|vibration|vib)\b|ارتعاش(?:ات)?)(?:\s+([0-9]+(?:\.[0-9]+)?))?/i,
  );
  if (vibMatch) {
    const num = vibMatch?.[1];
    if (num) {
      const ev = evaluateIso20816Vibration({
        velocityRmsMmS: num,
        group: "group1",
        foundation: "rigid",
      });
      if (ev.ok) {
        return {
          id: `quick-vib-${num}`,
          kind: "tool",
          moduleId: "plant-equipment",
          route: `/plant-equipment?tab=vibration&vel=${num}`,
          code: `Zone ${ev.zone}`,
          order: -8,
          title: {
            fa: `ارتعاش ${num} mm/s (گروه ۱ صلب): زون ${ev.zone}`,
            en: `Vibration ${num} mm/s (Group 1 Rigid): Zone ${ev.zone}`,
          },
          subtitle: {
            fa: `حدود ISO 20816-3: A/B=${ev.abLimitMmS} · B/C=${ev.bcLimitMmS} · C/D=${ev.cdLimitMmS} mm/s`,
            en: `ISO 20816-3 limits: A/B=${ev.abLimitMmS} · B/C=${ev.bcLimitMmS} · C/D=${ev.cdLimitMmS} mm/s`,
          },
          keywords: ["iso 20816", num],
          standardRef: ISO_20816_REF,
        };
      }
    }
    return {
      id: "quick-vib-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=vibration",
      code: "ISO 20816",
      order: -7,
      title: {
        fa: "ارزیاب ارتعاشات ISO 20816-3 (زون‌های A–D)",
        en: "ISO 20816-3 Vibration Severity (Zones A–D)",
      },
      subtitle: {
        fa: "ماشین‌آلات صنعتی گروه ۱ و ۲ روی فونداسیون صلب و انعطاف‌پذیر",
        en: "Group 1 & 2 industrial machines on rigid & flexible supports",
      },
      keywords: ["iso 20816", "vibration"],
      standardRef: ISO_20816_REF,
    };
  }

  // 6. ASME B30.9 Sling Rigging e.g. "sling 45" or "اسلینگ"
  const slingMatch = q.match(/(?:sling|rigging|اسلینگ|باربرداری)(?:\s+(\d{1,2}))?/i);
  if (slingMatch || /\basme\s*b30\.9\b/i.test(q)) {
    const angle = slingMatch?.[1];
    if (angle) {
      const calc = calculateSlingRigging({
        loadMassKg: "1000",
        configuration: "2-leg",
        angleDeg: angle,
      });
      if (calc.ok) {
        return {
          id: `quick-sling-${angle}`,
          kind: "tool",
          moduleId: "plant-equipment",
          route: `/plant-equipment?tab=rigging&angle=${angle}`,
          code: `B30.9 ${angle}°`,
          order: -8,
          title: {
            fa: `اسلینگ زاویه ${angle}°: ضریب ${calc.angleMultiplier}× (${calc.status === "prohibited" ? "ممنوع < 30°" : calc.status === "caution" ? "احتیاط" : "ایمن"})`,
            en: `Sling ${angle}°: Multiplier ${calc.angleMultiplier}× (${calc.status === "prohibited" ? "Prohibited < 30°" : calc.status === "caution" ? "Caution" : "Safe"})`,
          },
          subtitle: {
            fa: "باز کردن محاسبه‌گر باربرداری ASME B30.9 با دیاگرام زنده",
            en: "Open ASME B30.9 rigging calculator with live diagram",
          },
          keywords: ["sling", "b30.9", angle],
          standardRef: ASME_B309_REF,
        };
      }
    }
    return {
      id: "quick-sling-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=rigging",
      code: "B30.9",
      order: -7,
      title: {
        fa: "محاسبه‌گر باربرداری و زاویه اسلینگ ASME B30.9",
        en: "ASME B30.9 Sling Rigging Calculator",
      },
      subtitle: {
        fa: "قانون بار صلب ۲ رشته، کشش هر اسلینگ و هشدار زیر ۳۰°",
        en: "Rigid-load 2-leg rule, leg tension & < 30° prohibition",
      },
      keywords: ["sling", "rigging"],
      standardRef: ASME_B309_REF,
    };
  }

  // 7. ISO 15 Bearing Decoder e.g. "6205-2RS", "NU205", "22210", "بلبرینگ 6205"
  const bearingToken = q.replace(/^(?:bearing|بلبرینگ)\s+/i, "").trim();
  const decoded = decodeBearingCode(bearingToken);
  if (decoded.ok && decoded.bearingFamilyKey !== "unknown" && !decoded.hasUnknownSuffix) {
    return {
      id: `quick-bearing-${decoded.rawCode}`,
      kind: "tool",
      moduleId: "plant-equipment",
      route: `/plant-equipment?tab=vibration&bearing=${encodeURIComponent(decoded.rawCode)}`,
      code: decoded.rawCode,
      order: -8,
      title: {
        fa: `بلبرینگ ${decoded.rawCode}: قطر شفت ${decoded.boreDiameterMm} mm`,
        en: `Bearing ${decoded.rawCode}: Bore Ø${decoded.boreDiameterMm} mm`,
      },
      subtitle: {
        fa: `سری ${decoded.seriesCode}${decoded.suffixTokens.length ? ` • پسوند: ${decoded.suffixTokens.join(" / ")}` : ""}`,
        en: `Series ${decoded.seriesCode}${decoded.suffixTokens.length ? ` • Suffix: ${decoded.suffixTokens.join(" / ")}` : ""}`,
      },
      keywords: ["bearing", decoded.rawCode],
      standardRef: ISO_15_REF,
    };
  }

  if (lower.includes("بلبرینگ") || lower.includes("bearing")) {
    return {
      id: "quick-bearing-open",
      kind: "tool",
      moduleId: "plant-equipment",
      route: "/plant-equipment?tab=vibration",
      code: "ISO 15",
      order: -7,
      title: {
        fa: isFa ? "رمزگشای بلبرینگ ISO 15" : "ISO 15 Bearing Code Decoder",
        en: "ISO 15 Bearing Code Decoder",
      },
      subtitle: {
        fa: "شناسایی قطر داخلی شفت، نوع بیرینگ و پسوندهای آب‌بندی/لقی",
        en: "Decode bore diameter, bearing family & seal/clearance suffixes",
      },
      keywords: ["bearing", "iso 15"],
      standardRef: ISO_15_REF,
    };
  }

  return null;
}
