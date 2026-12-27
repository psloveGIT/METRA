import { dec, type Locale, type SearchEntry, toPersianDigits } from "@metra/engineering-core";
import {
  calculateBoltTorque,
  calculateIso286Fit,
  calculateSaturatedSteam,
  derivePipeGeometry,
  type FlangeClass,
  type PipeScheduleKey,
  parseIso286Query,
  resolveMetricProofStress,
} from "@metra/engineering-core/mechanical";
import {
  FASTENERS_REF,
  FLANGES_REF,
  findFlangeByNpsAndClass,
  findPipeByNpsOrDn,
  findProfileByDesignation,
  findTubeGauge,
  MSS_SP97_REF,
  PIPES_REF,
  PROFILES_REF,
  STEAM_REF,
  TUBE_GAUGES_REF,
  VALIDATED_BRANCH_OUTLETS,
  VALIDATED_METRIC_FASTENERS,
  VALIDATED_PROPERTY_CLASSES,
  VALIDATED_STEAM_ROWS,
  VALVES_REF,
} from "@metra/standards-data/mechanical";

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
  "٫": ".",
};

function normalizeCommandDigits(raw: string): string {
  return raw.replace(/[۰-۹٠-٩٫]/g, (ch) => FA_AR_DIGITS[ch] ?? ch).trim();
}

export function resolveQuickMechanicalCommand(
  rawQuery: string,
  locale: Locale,
): readonly SearchEntry[] {
  const q = normalizeCommandDigits(rawQuery);
  const results: SearchEntry[] = [];

  // 1) ISO 286 fit lookup: "50 H7/g6", "Ø50 mm H7/p6", "۵۰ H7/g6"
  const parsedFit = parseIso286Query(q);
  if (parsedFit) {
    const res = calculateIso286Fit(parsedFit.nominal, parsedFit.hole, parsedFit.shaft);
    if (res.ok) {
      const clsFa =
        res.classification === "clearance"
          ? "لقی"
          : res.classification === "interference"
            ? "تداخلی"
            : "انتقالی";
      results.push({
        id: `quick-iso286-${parsedFit.nominal}-${parsedFit.hole}-${parsedFit.shaft}`,
        kind: "tool",
        moduleId: "mechanical",
        route: `/mechanical?tab=iso286&d=${encodeURIComponent(parsedFit.nominal)}&hole=${parsedFit.hole}&shaft=${parsedFit.shaft}`,
        code: `${parsedFit.hole}/${parsedFit.shaft}`,
        order: 1,
        title: {
          fa: `Ø${parsedFit.nominal} mm ${parsedFit.hole}/${parsedFit.shaft}: ${res.minClearanceFormatted} تا ${res.maxClearanceFormatted} µm (${clsFa})`,
          en: `Ø${parsedFit.nominal} mm ${parsedFit.hole}/${parsedFit.shaft}: ${res.minClearanceFormatted} to ${res.maxClearanceFormatted} µm (${res.classification})`,
        },
        subtitle: {
          fa: `سوراخ ${res.hole.upperUmFormatted}/${res.hole.lowerUmFormatted} • شفت ${res.shaft.upperUmFormatted}/${res.shaft.lowerUmFormatted} µm`,
          en: `Hole ${res.hole.upperUmFormatted}/${res.hole.lowerUmFormatted} • Shaft ${res.shaft.upperUmFormatted}/${res.shaft.lowerUmFormatted} µm`,
        },
        keywords: [],
        standardRef: {
          standard: "ISO 286-1 / ISO 286-2",
          edition: "2010",
          publisher: "ISO",
          verifiedByTest: true,
        },
      });
    } else {
      results.push({
        id: "quick-iso286-oor",
        kind: "tool",
        moduleId: "mechanical",
        route: "/mechanical?tab=iso286",
        code: "ISO286",
        order: 1,
        title: {
          fa: `قطر خارج از بازه مجاز ISO 286 (${res.validRangeLabel})`,
          en: `Diameter outside ISO 286 valid range (${res.validRangeLabel})`,
        },
        subtitle: {
          fa: "برون‌یابی خارج از جدول رسمی مجاز نیست",
          en: "Extrapolation outside published tables is disabled",
        },
        keywords: [],
        standardRef: {
          standard: "ISO 286-1 / ISO 286-2",
          edition: "2010",
          publisher: "ISO",
          verifiedByTest: true,
        },
      });
    }
    return results;
  }

  // 2) Pipe schedule lookup: "4 in sch 40", "DN100 sch 80"
  const pipeMatch =
    /^(?:nps\s*)?([\d/-]+|dn\s*\d+)\s*(?:in|inch|")?\s*sch(?:edule)?\s*(5s|10s|40s|80s|std|xs|xxs|\d{1,3})$/i.exec(
      q,
    );
  if (pipeMatch) {
    const sizeToken = pipeMatch[1] ?? "";
    const rawSch = (pipeMatch[2] ?? "").toUpperCase() as PipeScheduleKey;
    const pipe = findPipeByNpsOrDn(sizeToken);
    if (pipe) {
      const wt = pipe.schedulesMm[rawSch];
      if (wt) {
        const geom = derivePipeGeometry(pipe.odMm, wt);
        results.push({
          id: `quick-pipe-${pipe.id}-${rawSch}`,
          kind: "tool",
          moduleId: "mechanical",
          route: `/mechanical?tab=pipes&sub=schedules&sch=${rawSch}&nps=${encodeURIComponent(pipe.nps)}`,
          code: `SCH ${rawSch}`,
          order: 2,
          title: {
            fa: `لوله NPS ${pipe.nps} (DN ${pipe.dn}) Sch ${rawSch}: OD ${pipe.odMm} mm، WT ${wt} mm، ID ${geom.idMmFormatted} mm`,
            en: `Pipe NPS ${pipe.nps} (DN ${pipe.dn}) Sch ${rawSch}: OD ${pipe.odMm} mm, WT ${wt} mm, ID ${geom.idMmFormatted} mm`,
          },
          subtitle: {
            fa: `وزن فولاد: ${geom.carbonSteelMassFormatted} kg/m • ASME B36.10M/19M`,
            en: `Steel mass: ${geom.carbonSteelMassFormatted} kg/m • ASME B36.10M/19M`,
          },
          keywords: [],
          standardRef: PIPES_REF,
        });
      }
    }
    return results;
  }

  // 3) Flange lookup: "NPS 6 class 300"
  const flangeMatch =
    /^(?:nps\s*)?([\d/-]+|dn\s*\d+)\s*(?:in|")?\s*(?:class|cl)\s*(150|300|600|900|1500)$/i.exec(q);
  if (flangeMatch) {
    const cls = Number(flangeMatch[2]) as FlangeClass;
    const flange = findFlangeByNpsAndClass(flangeMatch[1] ?? "", cls);
    if (flange) {
      results.push({
        id: `quick-flange-${flange.id}`,
        kind: "tool",
        moduleId: "mechanical",
        route: `/mechanical?tab=pipes&sub=flanges&class=${cls}&nps=${encodeURIComponent(flange.nps)}`,
        code: `CL ${cls}`,
        order: 2,
        title: {
          fa: `فلنج NPS ${flange.nps} Class ${cls}: OD ${flange.odMm} mm، BCD ${flange.bcdMm} mm`,
          en: `Flange NPS ${flange.nps} Class ${cls}: OD ${flange.odMm} mm, BCD ${flange.bcdMm} mm`,
        },
        subtitle: {
          fa: `${flange.boltCount} پیچ ${flange.boltSizeIn} • t_f (بدون RF) ${flange.thicknessMm} mm`,
          en: `${flange.boltCount} bolts ${flange.boltSizeIn} • t_f (excl. RF) ${flange.thicknessMm} mm`,
        },
        keywords: [],
        standardRef: FLANGES_REF,
      });
    }
    return results;
  }

  // 4) Structural Profile lookup: "IPE 200", "HEB 240"
  const profileMatch = /^(ipe|hea|heb|unp)\s*(\d{2,3})$/i.exec(q);
  if (profileMatch) {
    const profile = findProfileByDesignation(`${profileMatch[1]} ${profileMatch[2]}`);
    if (profile) {
      results.push({
        id: `quick-profile-${profile.id}`,
        kind: "tool",
        moduleId: "mechanical",
        route: `/mechanical?tab=profiles&profile=${encodeURIComponent(profile.designation)}`,
        code: profile.designation,
        order: 2,
        title: {
          fa: `${profile.designation}: ${profile.massKgPerM} kg/m • h=${profile.hMm} / b=${profile.bMm} mm`,
          en: `${profile.designation}: ${profile.massKgPerM} kg/m • h=${profile.hMm} / b=${profile.bMm} mm`,
        },
        subtitle: {
          fa: `I_y = ${profile.iyCm4} cm⁴ • W_y = ${profile.wyCm3} cm³ (EN 10365)`,
          en: `I_y = ${profile.iyCm4} cm⁴ • W_y = ${profile.wyCm3} cm³ (EN 10365)`,
        },
        keywords: [],
        standardRef: PROFILES_REF,
      });
    }
    return results;
  }

  // 5) Saturated steam lookup: "steam 10 bar", "steam 10 MPa", "steam 180 C", "بخار 10 bar"
  const steamMatch = /^(?:steam|بخار)\s*(\d+(?:\.\d+)?)\s*(bar|بار|c|°c|mpa)?$/i.exec(q);
  if (steamMatch) {
    const rawNum = steamMatch[1] ?? "";
    const unit = (steamMatch[2] ?? "bar").toLowerCase();
    const isTemp = unit === "c" || unit === "°c";
    const isMpa = unit === "mpa";
    const lookupValue = isMpa ? dec(rawNum).times("10").toString() : rawNum;
    const mode = isTemp ? "temperature" : "pressure";
    const res = calculateSaturatedSteam(mode, lookupValue, VALIDATED_STEAM_ROWS, "1");
    if (res.ok) {
      results.push({
        id: `quick-steam-${unit}-${rawNum}`,
        kind: "tool",
        moduleId: "mechanical",
        route: `/mechanical?tab=steam&mode=${mode}&val=${encodeURIComponent(lookupValue)}`,
        code: "IF97",
        order: 2,
        title: {
          fa: `بخار اشباع ${res.pressureBarFormatted} bar ↔ ${res.tempCFormatted} °C`,
          en: `Saturated Steam ${res.pressureBarFormatted} bar ↔ ${res.tempCFormatted} °C`,
        },
        subtitle: {
          fa: `h_f=${res.hfFormatted} • h_g=${res.hgFormatted} • h_fg=${res.hfgFormatted} kJ/kg`,
          en: `h_f=${res.hfFormatted} • h_g=${res.hgFormatted} • h_fg=${res.hfgFormatted} kJ/kg`,
        },
        keywords: [],
        standardRef: STEAM_REF,
      });
    } else {
      results.push({
        id: `quick-steam-oor-${unit}-${rawNum}`,
        kind: "tool",
        moduleId: "mechanical",
        route: "/mechanical?tab=steam",
        code: "IF97",
        order: 2,
        title: {
          fa: `مقدار خارج از بازه جدول بخار اشباع (${res.validRangeLabel})`,
          en: `Value outside saturated steam table range (${res.validRangeLabel})`,
        },
        subtitle: {
          fa: "برون‌یابی خارج از جدول IAPWS-IF97 مجاز نیست",
          en: "Extrapolation beyond IAPWS-IF97 anchor bounds is disabled",
        },
        keywords: [],
        standardRef: STEAM_REF,
      });
    }
    return results;
  }

  // 6) Bolt / Torque quick lookup: "M16 8.8", "M20 10.9", "M12 12.9"
  const boltMatch = /^(m(?:6|8|10|12|16|20|22|24|27|30|36|42|48))\s+(4\.8|8\.8|10\.9|12\.9)$/i.exec(
    q,
  );
  if (boltMatch) {
    const size = (boltMatch[1] ?? "").toUpperCase();
    const cls = boltMatch[2] ?? "8.8";
    const bolt = VALIDATED_METRIC_FASTENERS.find((b) => b.size === size);
    const prop = VALIDATED_PROPERTY_CLASSES.find((c) => c.propertyClass === cls);
    if (bolt && prop) {
      const effectiveSp = resolveMetricProofStress(prop, bolt.diameterMm);
      const res = calculateBoltTorque({
        diameterMm: bolt.diameterMm,
        stressAreaMm2: bolt.stressAreaMm2,
        proofStressMpa: effectiveSp,
        utilizationPct: "75",
        nutFactorK: "0.20",
      });
      if (res.ok) {
        results.push({
          id: `quick-bolt-${size}-${cls}`,
          kind: "tool",
          moduleId: "mechanical",
          route: `/mechanical?tab=fasteners&size=${encodeURIComponent(size)}&class=${encodeURIComponent(cls)}`,
          code: `${size} ${cls}`,
          order: 2,
          title: {
            fa: `${size} کلاس ${cls}: T = ${res.torqueNmFormatted} N·m • F_p = ${res.preloadKnFormatted} kN`,
            en: `${size} Class ${cls}: T = ${res.torqueNmFormatted} N·m • F_p = ${res.preloadKnFormatted} kN`,
          },
          subtitle: {
            fa: `S_p = ${effectiveSp} MPa • A_s = ${bolt.stressAreaMm2} mm² • 75% Proof, K = 0.20`,
            en: `S_p = ${effectiveSp} MPa • A_s = ${bolt.stressAreaMm2} mm² • 75% Proof, K = 0.20`,
          },
          keywords: [],
          standardRef: FASTENERS_REF,
        });
      }
    }
    return results;
  }

  // 7) Forged branch outlets (MSS SP-97): "weldolet", "sockolet", "threadolet"
  const oletMatch = /^(weldolet|sockolet|threadolet)$/i.exec(q);
  if (oletMatch) {
    const oletKey = (oletMatch[1] ?? "").toLowerCase();
    const olet = VALIDATED_BRANCH_OUTLETS.find((o) => o.id === oletKey);
    if (olet) {
      results.push({
        id: `quick-olet-${olet.id}`,
        kind: "tool",
        moduleId: "mechanical",
        route: "/mechanical?tab=pipes&sub=fittings",
        code: olet.type,
        order: 3,
        title: {
          fa: `${olet.type} (${olet.endConnection.fa}): ${olet.classes}`,
          en: `${olet.type} (${olet.endConnection.en}): ${olet.classes}`,
        },
        subtitle: {
          fa: `${olet.sizeRange} • ${olet.application.fa}`,
          en: `${olet.sizeRange} • ${olet.application.en}`,
        },
        keywords: [],
        standardRef: MSS_SP97_REF,
      });
    }
    return results;
  }

  // 8) Tube Gauge lookup: "BWG 16", "SWG 18"
  const gaugeMatch = /^(bwg|swg)\s*(\d{1,2})$/i.exec(q);
  if (gaugeMatch) {
    const kind = (gaugeMatch[1] ?? "bwg").toUpperCase();
    const gNum = Number(gaugeMatch[2]);
    const row = findTubeGauge(gNum);
    if (row) {
      const mm = kind === "BWG" ? row.bwgMm : row.swgMm;
      const inch = kind === "BWG" ? row.bwgIn : row.swgIn;
      results.push({
        id: `quick-gauge-${kind}-${gNum}`,
        kind: "tool",
        moduleId: "mechanical",
        route: "/mechanical?tab=pipes&sub=gauges",
        code: `${kind} ${gNum}`,
        order: 3,
        title: {
          fa: `${kind} ${locale === "fa" ? toPersianDigits(String(gNum)) : gNum}: ${mm} mm (${inch} in)`,
          en: `${kind} ${gNum}: ${mm} mm (${inch} in)`,
        },
        subtitle: {
          fa: "ضخامت استاندارد تیوب مبدل حرارتی (TEMA / ASME)",
          en: "Standard heat-exchanger tube wall thickness (TEMA / ASME)",
        },
        keywords: [],
        standardRef: TUBE_GAUGES_REF,
      });
    }
    return results;
  }

  // 9) API Valve standards shortcut
  if (/api\s*(?:598|600|602|608|609)/i.test(q)) {
    results.push({
      id: "quick-api-valves",
      kind: "tool",
      moduleId: "mechanical",
      route: "/mechanical?tab=steam&sub=valves",
      code: "API 598",
      order: 3,
      title: {
        fa: "شیرآلات صنعتی و جدول تست فشار API 598",
        en: "API Valve Standards & API 598 Pressure Tests",
      },
      subtitle: {
        fa: "API 600 / 602 / 608 / 609 + زمان و نشتی مجاز",
        en: "API 600 / 602 / 608 / 609 + hold times & leakage",
      },
      keywords: [],
      standardRef: VALVES_REF,
    });
  }

  return results;
}
