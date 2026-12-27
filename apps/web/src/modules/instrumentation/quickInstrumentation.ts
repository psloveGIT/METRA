import { type Locale, type SearchEntry, toPersianDigits } from "@metra/engineering-core";
import {
  normalizeCodeDigits,
  parseAtexMarking,
  parseIkCode,
  parseIpCode,
  parseIsa51Tag,
  parseKksCode,
  RTD_MAX_C,
  RTD_MIN_C,
  type RtdType,
  rtdResistanceToTemp,
  rtdTempToResistance,
  SIGNAL_LOOP_STANDARD_REF,
  scaleSignalToProcess,
  type ThermocoupleType,
  thermocoupleMvToTemp,
  thermocoupleTempToMv,
} from "@metra/engineering-core/instrumentation";
import {
  findAtexProtection,
  findIsaLetter,
  findKksEquipment,
  findKksSystem,
  findThermocoupleSpec,
  HAZLOC_REF,
  IK_REF,
  IP_REF,
  ISA51_REF,
  KKS_REF,
  RTD_REF,
  TC_REF,
  VALIDATED_IK_RATINGS,
  VALIDATED_IP_FIRST,
  VALIDATED_IP_SECOND,
} from "@metra/standards-data/instrumentation";

const CONVERSION_CONNECTOR_RE = /(?:\b(?:to|in)\b|->|→|به|در)/i;

export function resolveQuickInstrumentationCommand(
  rawQuery: string,
  locale: Locale,
): readonly SearchEntry[] {
  const query = normalizeCodeDigits(rawQuery).trim();
  const results: SearchEntry[] = [];

  // 1. RTD quick lookup: "PT100 100 C", "PT100 138.51 ohm", "PT1000 50 C", "PT100 950 C"
  const rtdMatch = /\b(PT\s*(?:100|500|1000))\s*([-+]?\d+(?:\.\d+)?)\s*(c|°c|ohm|Ω)?\b/i.exec(
    query,
  );
  if (rtdMatch) {
    const rtdType = rtdMatch[1]?.replace(/\s+/g, "").toUpperCase() as RtdType;
    const numStr = rtdMatch[2] ?? "0";
    const unit = (rtdMatch[3] ?? "c").toLowerCase();
    const isOhm = unit === "ohm" || unit === "ω";
    const res = isOhm ? rtdResistanceToTemp(rtdType, numStr) : rtdTempToResistance(rtdType, numStr);
    if (res.ok) {
      results.push({
        id: `quick-rtd-${rtdType}-${numStr}-${unit}`,
        kind: "tool",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=rtd&type=${rtdType}&mode=${isOhm ? "r2t" : "t2r"}&val=${encodeURIComponent(numStr)}`,
        code: rtdType,
        order: 4,
        title: {
          fa: `${rtdType}: ${isOhm ? `${numStr} Ω ← ${res.tempCFormatted} °C` : `${numStr} °C ← ${res.resistanceFormatted} Ω`}`,
          en: `${rtdType}: ${isOhm ? `${numStr} Ω → ${res.tempCFormatted} °C` : `${numStr} °C → ${res.resistanceFormatted} Ω`}`,
        },
        subtitle: {
          fa: `IEC 60751 • بازه ${RTD_MIN_C.toString()} تا ${RTD_MAX_C.toString()} °C`,
          en: `IEC 60751 • Class B: ±${res.tolerances[2]?.tolCFormatted ?? "0.3"} °C`,
        },
        keywords: [rtdType, numStr, "RTD", "IEC 60751"],
        standardRef: RTD_REF,
      });
    } else {
      results.push({
        id: `quick-rtd-oor-${rtdType}-${numStr}`,
        kind: "tool",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=rtd&type=${rtdType}`,
        code: "OOR",
        order: 5,
        title: {
          fa: `${rtdType} (${numStr}) خارج از بازه مجاز`,
          en: `${rtdType} (${numStr}) out of valid range`,
        },
        subtitle: {
          fa: `بازه مجاز: ${res.validRangeLabel}`,
          en: `Valid range: ${res.validRangeLabel}`,
        },
        keywords: [rtdType, "range", "IEC 60751"],
        standardRef: RTD_REF,
      });
    }
    return results;
  }

  // 2. Thermocouple quick lookup: "Type K 400 C", "TC K 16.397 mV", "Type K 1500 C"
  const tcMatch = /\b(?:type|tc)\s*([kjtenrsb])\s*([-+]?\d+(?:\.\d+)?)\s*(c|°c|mv)?\b/i.exec(query);
  if (tcMatch) {
    const tcType = (tcMatch[1] ?? "K").toUpperCase() as ThermocoupleType;
    const numStr = tcMatch[2] ?? "0";
    const unit = (tcMatch[3] ?? "c").toLowerCase();
    const isMv = unit === "mv";
    const spec = findThermocoupleSpec(tcType);
    if (spec) {
      const res = isMv
        ? thermocoupleMvToTemp(spec, numStr, "0")
        : thermocoupleTempToMv(spec, numStr, "0");
      if (res.ok) {
        results.push({
          id: `quick-tc-${tcType}-${numStr}-${unit}`,
          kind: "tool",
          moduleId: "instrumentation",
          route: `/instrumentation?tab=tc&type=${tcType}&mode=${isMv ? "mv2t" : "t2mv"}&val=${encodeURIComponent(numStr)}`,
          code: `TC-${tcType}`,
          order: 4,
          title: {
            fa: `ترموکوپل تیپ ${tcType}: ${isMv ? `${numStr} mV ← ${res.hotTempCFormatted} °C` : `${numStr} °C ← ${res.measuredMvFormatted} mV`}`,
            en: `Type ${tcType}: ${isMv ? `${numStr} mV → ${res.hotTempCFormatted} °C` : `${numStr} °C → ${res.measuredMvFormatted} mV`}`,
          },
          subtitle: {
            fa: `NIST ITS-90 • CJC = 0 °C • ${res.seebeckFormatted} µV/°C`,
            en: `NIST ITS-90 • CJC = 0 °C • ${res.seebeckFormatted} µV/°C`,
          },
          keywords: [tcType, "thermocouple", "ITS-90"],
          standardRef: TC_REF,
        });
      } else {
        results.push({
          id: `quick-tc-oor-${tcType}-${numStr}`,
          kind: "tool",
          moduleId: "instrumentation",
          route: `/instrumentation?tab=tc&type=${tcType}`,
          code: "OOR",
          order: 5,
          title: {
            fa: `تیپ ${tcType} (${numStr}) خارج از بازه مجاز`,
            en: `Type ${tcType} (${numStr}) out of valid range`,
          },
          subtitle: {
            fa: `بازه معتبر: ${res.validRangeLabel}`,
            en: `Valid range: ${res.validRangeLabel}`,
          },
          keywords: [tcType, "ITS-90", "range"],
          standardRef: TC_REF,
        });
      }
      return results;
    }
  }

  // 3. 4–20 mA quick lookup: "12 mA", "3.4 mA" (skip MOD-01 conversions like "5 mA to A")
  const maMatch = /\b([-+]?\d+(?:\.\d+)?)\s*ma\b/i.exec(query);
  if (maMatch && !CONVERSION_CONNECTOR_RE.test(query)) {
    const maStr = maMatch[1] ?? "12";
    const res = scaleSignalToProcess({
      signalType: "4-20mA",
      signalValue: maStr,
      lrv: "0",
      urv: "100",
      mode: "linear",
    });
    if (res.ok) {
      results.push({
        id: `quick-ma-${maStr}`,
        kind: "tool",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=signal&sig=${encodeURIComponent(maStr)}`,
        code: "4-20mA",
        order: 6,
        title: {
          fa: `سیگنال ${maStr} mA ← ${res.pctSpanFormatted}% (NAMUR: ${res.namurStatus ?? "normal"})`,
          en: `${maStr} mA → ${res.pctSpanFormatted}% span (NAMUR: ${res.namurStatus ?? "normal"})`,
        },
        subtitle: {
          fa: "کالیبراسیون خطی 4–20 mA و تشخیص خطای NAMUR NE 43",
          en: "Linear 4–20 mA scaling & NAMUR NE 43 diagnostics",
        },
        keywords: ["4-20 mA", "NAMUR", maStr],
        standardRef: SIGNAL_LOOP_STANDARD_REF,
      });
      return results;
    }
  }

  // 4. IP Code: "IP67", "IP69K"
  const ipMatch = /\b(IP[0-6X][0-9X]K?[A-D]?[HMSW]?)\b/i.exec(query);
  if (ipMatch?.[1]) {
    const parsed = parseIpCode(ipMatch[1]);
    if (parsed) {
      const solid = VALIDATED_IP_FIRST.find((d) => d.code === parsed.solidDigit);
      const liquid = VALIDATED_IP_SECOND.find((d) => d.code === parsed.liquidDigit);
      results.push({
        id: `quick-ip-${parsed.code}`,
        kind: "standard",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=enclosure&ip=${encodeURIComponent(parsed.code)}`,
        code: parsed.code,
        order: 6,
        title: {
          fa: `${parsed.code} — ${solid?.title.fa ?? parsed.solidDigit} / ${liquid?.title.fa ?? parsed.liquidDigit}`,
          en: `${parsed.code} — ${solid?.title.en ?? parsed.solidDigit} / ${liquid?.title.en ?? parsed.liquidDigit}`,
        },
        subtitle: {
          fa: "درجه حفاظت بدنه IEC 60529",
          en: "IEC 60529 ingress protection rating",
        },
        keywords: [parsed.code, "IP", "IEC 60529"],
        standardRef: IP_REF,
      });
      return results;
    }
  }

  // 5. IK Code: "IK08"
  const ikMatch = /\b(IK(?:0[0-9]|10))\b/i.exec(query);
  if (ikMatch?.[1]) {
    const parsed = parseIkCode(ikMatch[1]);
    if (parsed) {
      const spec = VALIDATED_IK_RATINGS.find((i) => i.code === parsed.code);
      if (spec) {
        results.push({
          id: `quick-ik-${spec.code}`,
          kind: "standard",
          moduleId: "instrumentation",
          route: `/instrumentation?tab=enclosure&ik=${encodeURIComponent(spec.code)}`,
          code: spec.code,
          order: 6,
          title: {
            fa: `${spec.code} — انرژی ضربه ${spec.energyJ} J`,
            en: `${spec.code} — Impact Energy ${spec.energyJ} J`,
          },
          subtitle: {
            fa: spec.description.fa,
            en: spec.description.en,
          },
          keywords: [spec.code, "IK", "IEC 62262"],
          standardRef: IK_REF,
        });
        return results;
      }
    }
  }

  // 6. ATEX/IECEx: "Ex d IIC T4", "II 2G Ex db IIC T4 Gb", "II 2D Ex tb IIIC T135°C Db"
  if (/\bEx\b/i.test(query)) {
    const parsed = parseAtexMarking(query);
    if (parsed) {
      const prot = parsed.protection ? findAtexProtection(parsed.protection) : undefined;
      const hasConflict = parsed.warnings.length > 0;
      const firstWarn = parsed.warnings[0];
      results.push({
        id: `quick-atex-${parsed.raw}`,
        kind: "standard",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=enclosure&atex=${encodeURIComponent(parsed.raw)}`,
        code: hasConflict ? "ATEX ⚠" : "ATEX",
        order: 6,
        title: {
          fa: `${hasConflict ? "⚠ " : ""}${parsed.raw} — ${prot?.title.fa ?? "رمزگشایی ضدانفجار"}`,
          en: `${hasConflict ? "⚠ " : ""}${parsed.raw} — ${prot?.title.en ?? "Hazardous-area marking"}`,
        },
        subtitle: {
          fa:
            hasConflict && firstWarn
              ? `ناسازگاری: ${firstWarn.message.fa}`
              : "IEC 60079 / ATEX 2014/34/EU",
          en:
            hasConflict && firstWarn
              ? `Conflict: ${firstWarn.message.en}`
              : "IEC 60079 / ATEX 2014/34/EU",
        },
        keywords: ["ATEX", "IECEx", "Ex", parsed.gasGroup ?? ""],
        standardRef: HAZLOC_REF,
      });
      return results;
    }
  }

  // 7. KKS code: "10LBA10AA001"
  const kksMatch = /\b(\d{1,2}[A-Z]{3}\d{2}[A-Z]{2}\d{3})\b/i.exec(query);
  if (kksMatch?.[1]) {
    const parsed = parseKksCode(kksMatch[1]);
    if (parsed) {
      const sys = findKksSystem(parsed.systemKey);
      const eq = findKksEquipment(parsed.equipmentKey);
      results.push({
        id: `quick-kks-${parsed.raw}`,
        kind: "standard",
        moduleId: "instrumentation",
        route: `/instrumentation?tab=tags&kks=${encodeURIComponent(parsed.raw)}`,
        code: "KKS",
        order: 7,
        title: {
          fa: `${parsed.raw}: ${sys?.title.fa ?? parsed.systemKey} / ${eq?.title.fa ?? parsed.equipmentKey}`,
          en: `${parsed.raw}: ${sys?.title.en ?? parsed.systemKey} / ${eq?.title.en ?? parsed.equipmentKey}`,
        },
        subtitle: {
          fa: `واحد ${locale === "fa" ? toPersianDigits(parsed.unitPrefix || "-") : parsed.unitPrefix || "-"} • VGB-B 105`,
          en: `Unit ${parsed.unitPrefix || "-"} • VGB-B 105 (KKS)`,
        },
        keywords: ["KKS", parsed.systemKey, parsed.equipmentKey],
        standardRef: KKS_REF,
      });
      return results;
    }
  }

  // 8. ISA-5.1 tag: "PT-101A" (skip known engineering standards prefixes)
  const NON_ISA_PREFIXES = new Set([
    "ISO",
    "IEC",
    "DIN",
    "API",
    "MSS",
    "MOD",
    "ASTM",
    "ASME",
    "ANSI",
    "NEMA",
    "ATEX",
    "IEEE",
    "NFPA",
    "VGB",
    "ITS",
    "EIA",
    "AWG",
    "NACE",
    "TEMA",
    "ISIRI",
    "BWG",
    "SWG",
    "SAE",
    "AISI",
    "UNS",
    "AWS",
    "SSPC",
    "RAL",
    "GOST",
    "BS",
    "JIS",
    "EN",
  ]);
  const isaMatch = /\b([A-Za-z]{2,4})-(\d{2,5}[A-Za-z]?)\b/.exec(query);
  if (isaMatch?.[1] && !NON_ISA_PREFIXES.has(isaMatch[1].toUpperCase())) {
    const rawIsa = `${isaMatch[1]}-${isaMatch[2] ?? ""}`;
    const parsed = parseIsa51Tag(rawIsa);
    if (parsed) {
      const first = findIsaLetter(parsed.firstLetter);
      if (first) {
        results.push({
          id: `quick-isa-${parsed.raw}`,
          kind: "standard",
          moduleId: "instrumentation",
          route: `/instrumentation?tab=tags&isa=${encodeURIComponent(parsed.raw)}`,
          code: "ISA-5.1",
          order: 7,
          title: {
            fa: `${parsed.raw} — ${first.firstMeaning.fa} (لوپ ${parsed.loopNumber})`,
            en: `${parsed.raw} — ${first.firstMeaning.en} (Loop ${parsed.loopNumber})`,
          },
          subtitle: {
            fa: "رمزگشای تگ ابزار دقیق ISA-5.1",
            en: "ISA-5.1 instrument loop tag decoder",
          },
          keywords: ["ISA-5.1", parsed.raw, parsed.letters],
          standardRef: ISA51_REF,
        });
        return results;
      }
    }
  }

  return results;
}
