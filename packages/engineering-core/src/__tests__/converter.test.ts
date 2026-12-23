import { describe, expect, it } from "vitest";
import {
  convertToAllUnits,
  convertUnit,
  createUnitRegistry,
  formatConversionEquation,
  formatConversionValue,
  getPi,
  hasSiPrefixCaseConflict,
  isCaseSensitiveSiSymbol,
  parseAndConvert,
  parseConversionQuery,
  type QuantityDefinition,
  QuantityDefinitionSchema,
  tryConvertUnit,
} from "../converters/index.js";
import { approxEqual } from "../math/decimal.js";
import { defineStandardRef } from "../standards.js";

const TEST_REF_NIST = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B",
  verifiedByTest: true,
});

const TEST_REF_BIPM = defineStandardRef({
  standard: "BIPM SI Brochure",
  edition: "9th Ed. (2019)",
  publisher: "BIPM",
  clause: "Section 2.2.1",
  verifiedByTest: true,
});

const FIXTURE_QUANTITIES: readonly QuantityDefinition[] = [
  QuantityDefinitionSchema.parse({
    id: "length",
    group: "general",
    name: { fa: "طول", en: "Length" },
    baseUnitId: "m",
    defaultFromId: "mm",
    defaultToId: "in",
    standardRef: TEST_REF_NIST,
    units: [
      { id: "m", symbol: "m", name: { fa: "متر", en: "meter" }, factor: { num: "1" }, aliases: [] },
      {
        id: "mm",
        symbol: "mm",
        name: { fa: "میلی‌متر", en: "millimeter" },
        factor: { num: "0.001" },
        aliases: ["میلیمتر"],
      },
      {
        id: "cm",
        symbol: "cm",
        name: { fa: "سانتی‌متر", en: "centimeter" },
        factor: { num: "0.01" },
        aliases: [],
      },
      {
        id: "in",
        symbol: "in",
        name: { fa: "اینچ", en: "inch" },
        factor: { num: "0.0254" },
        aliases: ["inch"],
      },
    ],
  }),
  QuantityDefinitionSchema.parse({
    id: "force",
    group: "mechanical",
    name: { fa: "نیرو", en: "Force" },
    baseUnitId: "N",
    defaultFromId: "kN",
    defaultToId: "mN",
    standardRef: TEST_REF_NIST,
    units: [
      { id: "N", symbol: "N", name: { fa: "نیوتن", en: "newton" }, factor: { num: "1" } },
      {
        id: "kN",
        symbol: "kN",
        name: { fa: "کیلونیوتن", en: "kilonewton" },
        factor: { num: "1000" },
      },
      {
        id: "MN",
        symbol: "MN",
        name: { fa: "مگانیوتن", en: "meganewton" },
        factor: { num: "1e6" },
      },
      {
        id: "mN",
        symbol: "mN",
        name: { fa: "میلی‌نیوتن", en: "millinewton" },
        factor: { num: "0.001" },
      },
    ],
  }),
  QuantityDefinitionSchema.parse({
    id: "pressure",
    group: "mechanical",
    name: { fa: "فشار و تنش", en: "Pressure & Stress" },
    baseUnitId: "Pa",
    defaultFromId: "bar",
    defaultToId: "psi",
    standardRef: TEST_REF_NIST,
    units: [
      { id: "Pa", symbol: "Pa", name: { fa: "پاسکال", en: "pascal" }, factor: { num: "1" } },
      { id: "bar", symbol: "bar", name: { fa: "بار", en: "bar" }, factor: { num: "100000" } },
      {
        id: "psi",
        symbol: "psi",
        name: { fa: "پوند بر اینچ مربع", en: "pound-force per square inch" },
        factor: { num: "4.4482216152605", den: "0.00064516" },
      },
      {
        id: "atm",
        symbol: "atm",
        name: { fa: "اتمسفر", en: "atmosphere" },
        factor: { num: "101325" },
      },
    ],
  }),
  QuantityDefinitionSchema.parse({
    id: "temperature",
    group: "thermal",
    name: { fa: "دما", en: "Temperature" },
    baseUnitId: "K",
    defaultFromId: "C",
    defaultToId: "F",
    supportsDelta: true,
    standardRef: TEST_REF_NIST,
    units: [
      {
        id: "C",
        symbol: "°C",
        name: { fa: "درجه سلسیوس", en: "degree Celsius" },
        factor: { num: "1" },
        offsetBefore: "273.15",
        aliases: ["C"],
      },
      {
        id: "F",
        symbol: "°F",
        name: { fa: "درجه فارنهایت", en: "degree Fahrenheit" },
        factor: { num: "5", den: "9" },
        offsetBefore: "459.67",
        aliases: ["F"],
      },
      {
        id: "K",
        symbol: "K",
        name: { fa: "کلوین", en: "kelvin" },
        factor: { num: "1" },
        offsetBefore: "0",
      },
      {
        id: "R",
        symbol: "°R",
        name: { fa: "درجه رانکین", en: "degree Rankine" },
        factor: { num: "5", den: "9" },
        offsetBefore: "0",
        aliases: ["R"],
      },
    ],
  }),
  QuantityDefinitionSchema.parse({
    id: "angle",
    group: "kinematics",
    name: { fa: "زاویه", en: "Plane Angle" },
    baseUnitId: "rad",
    defaultFromId: "deg",
    defaultToId: "rad",
    standardRef: TEST_REF_BIPM,
    units: [
      { id: "rad", symbol: "rad", name: { fa: "رادیان", en: "radian" }, factor: { num: "1" } },
      {
        id: "deg",
        symbol: "°",
        name: { fa: "درجه", en: "degree" },
        factor: { num: "1", den: "180", piPow: "1" },
        aliases: ["deg"],
      },
      {
        id: "grad",
        symbol: "grad",
        name: { fa: "گراد", en: "gradian" },
        factor: { num: "1", den: "200", piPow: "1" },
      },
    ],
  }),
  QuantityDefinitionSchema.parse({
    id: "frequency",
    group: "kinematics",
    name: { fa: "فرکانس", en: "Frequency" },
    baseUnitId: "Hz",
    defaultFromId: "rpm",
    defaultToId: "Hz",
    standardRef: TEST_REF_BIPM,
    units: [
      { id: "Hz", symbol: "Hz", name: { fa: "هرتز", en: "hertz" }, factor: { num: "1" } },
      {
        id: "rpm",
        symbol: "rpm",
        name: { fa: "دور بر دقیقه", en: "rpm" },
        factor: { num: "1", den: "60" },
      },
      {
        id: "rad_s",
        symbol: "rad/s",
        name: { fa: "رادیان بر ثانیه", en: "radian per second" },
        factor: { num: "1", den: "2", piPow: "-1" },
      },
    ],
  }),
];

const REGISTRY = createUnitRegistry(FIXTURE_QUANTITIES);

describe("@metra/engineering-core unit conversion engine", () => {
  it("computes exact linear conversions and 40-digit π derivations", () => {
    const length = REGISTRY.getQuantity("length");
    const pressure = REGISTRY.getQuantity("pressure");
    const angle = REGISTRY.getQuantity("angle");
    const freq = REGISTRY.getQuantity("frequency");
    expect(length && pressure && angle && freq).toBeTruthy();
    if (!length || !pressure || !angle || !freq) return;

    expect(convertUnit("1", length, "in", "m").value.toString()).toBe("0.0254");
    expect(convertUnit("25", pressure, "bar", "psi", { sigFigs: 6 }).formatted).toBe("362.594");
    expect(convertUnit("0", length, "m", "in").formatted).toBe("0");
    expect(convertUnit("-0", length, "m", "in").formatted).toBe("0");

    // π derived at 40-digit precision
    const pi = getPi();
    expect(pi.toString().startsWith("3.141592653589793238462643383279502884197")).toBe(true);
    expect(
      approxEqual(convertUnit("180", angle, "deg", "rad").value, pi, { relTol: "1e-38" }),
    ).toBe(true);
    expect(convertUnit("90", angle, "deg", "grad").value.toString()).toBe("100");
    expect(convertUnit("60", freq, "rpm", "Hz").value.toString()).toBe("1");
    expect(
      approxEqual(convertUnit("1", freq, "Hz", "rad_s").value, pi.times(2), { relTol: "1e-38" }),
    ).toBe(true);

    // Unknown unit safety
    expect(tryConvertUnit("1", length, "unknown", "m")).toBeNull();
    expect(() => convertUnit("1", length, "m", "unknown")).toThrow(RangeError);
  });

  it("handles exact affine temperatures, ΔT mode, and below-absolute-zero flags", () => {
    const temp = REGISTRY.getQuantity("temperature");
    expect(temp).toBeDefined();
    if (!temp) return;

    expect(convertUnit("-40", temp, "C", "F").value.toString()).toBe("-40");
    expect(convertUnit("0", temp, "C", "F").value.toString()).toBe("32");
    expect(convertUnit("0", temp, "C", "K").value.toString()).toBe("273.15");
    expect(convertUnit("0", temp, "C", "R").value.toString()).toBe("491.67");
    expect(convertUnit("100", temp, "C", "F").value.toString()).toBe("212");
    expect(convertUnit("100", temp, "C", "K").value.toString()).toBe("373.15");

    expect(convertUnit("-300", temp, "C", "K").belowAbsoluteZero).toBe(true);
    expect(convertUnit("-273.15", temp, "C", "K").belowAbsoluteZero).toBe(false);

    // ΔT mode
    expect(convertUnit("10", temp, "C", "F", { mode: "delta" }).value.toString()).toBe("18");
    expect(convertUnit("10", temp, "C", "K", { mode: "delta" }).value.toString()).toBe("10");
    expect(convertUnit("18", temp, "F", "C", { mode: "delta" }).value.toString()).toBe("10");
    expect(convertUnit("10", temp, "K", "R", { mode: "delta" }).value.toString()).toBe("18");
    expect(convertUnit("-300", temp, "C", "K", { mode: "delta" }).belowAbsoluteZero).toBe(false);
  });

  it("formats sigFigs, notation toggles, equations, and multi-unit matrix rows", () => {
    const pressure = REGISTRY.getQuantity("pressure");
    const temp = REGISTRY.getQuantity("temperature");
    const angle = REGISTRY.getQuantity("angle");
    expect(pressure && temp && angle).toBeTruthy();
    if (!pressure || !temp || !angle) return;

    const p25 = convertUnit("25", pressure, "bar", "psi");
    expect(formatConversionValue(p25.value, { sigFigs: 3, notation: "auto" })).toBe("363");
    expect(formatConversionValue(p25.value, { sigFigs: 3, notation: "scientific" })).toBe(
      "3.63e+2",
    );
    expect(formatConversionValue(p25.value, { sigFigs: 6, notation: "fixed" })).toBe("362.594344");
    expect(
      formatConversionValue(p25.value, { sigFigs: "full", notation: "auto" }).startsWith(
        "362.594344",
      ),
    ).toBe(true);

    // 1 bar -> psi sig figs progression preserving trailing significant zeros
    const p1 = convertUnit("1", pressure, "bar", "psi");
    expect(formatConversionValue(p1.value, { sigFigs: 2, notation: "auto" })).toBe("15");
    expect(formatConversionValue(p1.value, { sigFigs: 3, notation: "auto" })).toBe("14.5");
    expect(formatConversionValue(p1.value, { sigFigs: 4, notation: "auto" })).toBe("14.50");
    expect(formatConversionValue(p1.value, { sigFigs: 5, notation: "auto" })).toBe("14.504");
    expect(formatConversionValue(p1.value, { sigFigs: 6, notation: "auto" })).toBe("14.5038");

    // Fixed vs Auto distinction and Full + Fixed non-exponential output
    expect(formatConversionValue("100000", { sigFigs: 4, notation: "auto" })).toBe("100000");
    expect(formatConversionValue("100000", { sigFigs: 4, notation: "fixed" })).toBe("100000.0000");
    expect(formatConversionValue(p1.value, { sigFigs: 4, notation: "fixed" })).toBe("14.5038");
    expect(formatConversionValue("1e-9", { sigFigs: "full", notation: "fixed" })).toBe(
      "0.000000001",
    );

    // Scientific notation preserves N significant figures
    expect(formatConversionValue("100000", { sigFigs: 4, notation: "scientific" })).toBe(
      "1.000e+5",
    );
    expect(formatConversionValue(p1.value, { sigFigs: 4, notation: "scientific" })).toBe(
      "1.450e+1",
    );
    expect(formatConversionValue("100000", { sigFigs: 8, notation: "scientific" })).toBe(
      "1.0000000e+5",
    );
    expect(formatConversionValue("100000", { sigFigs: "full", notation: "scientific" })).toBe(
      "1e+5",
    );

    const bar = pressure.units.find((u) => u.id === "bar");
    const pa = pressure.units.find((u) => u.id === "Pa");
    const psi = pressure.units.find((u) => u.id === "psi");
    const c = temp.units.find((u) => u.id === "C");
    const f = temp.units.find((u) => u.id === "F");
    const deg = angle.units.find((u) => u.id === "deg");
    const rad = angle.units.find((u) => u.id === "rad");
    expect(bar && pa && psi && c && f && deg && rad).toBeTruthy();
    if (!bar || !pa || !psi || !c || !f || !deg || !rad) return;

    expect(formatConversionEquation(pressure, bar, pa, "linear")).toBe("1 bar = 100000 Pa");
    expect(formatConversionEquation(pressure, bar, psi, "linear")).toContain("≈");
    expect(formatConversionEquation(angle, deg, rad, "linear")).toContain("≈");
    expect(formatConversionEquation(temp, c, f, "absolute")).toBe("T(°F) = T(°C) × 9/5 + 32");
    expect(formatConversionEquation(temp, c, f, "delta")).toBe("Δ(°F) = Δ(°C) × 9/5");

    const rows = convertToAllUnits("1", pressure, "bar");
    expect(rows).toHaveLength(4);
    expect(rows.find((r) => r.unit.id === "bar")?.isSource).toBe(true);
    expect(rows.find((r) => r.unit.id === "Pa")?.formatted).toBe("100000");
  });

  it("parses bilingual quick conversion expressions and preserves case sensitivity", () => {
    const q1 = parseAndConvert("25 bar to psi", REGISTRY);
    expect(q1?.quantity.id).toBe("pressure");
    expect(q1?.formatted).toBe("362.594");

    const q2 = parseAndConvert("100 C to F", REGISTRY);
    expect(q2?.formatted).toBe("212");

    const q3 = parseAndConvert("-40 °F -> °C", REGISTRY);
    expect(q3?.formatted).toBe("-40");

    const q4 = parseAndConvert("۵۰ اینچ به میلی‌متر", REGISTRY);
    expect(q4?.quantity.id).toBe("length");
    expect(q4?.formatted).toBe("1270");

    const q5 = parseAndConvert("1,000 mm -> m", REGISTRY);
    expect(q5?.formatted).toBe("1");

    const q6 = parseAndConvert("Δ10 C to F", REGISTRY);
    expect(q6?.mode).toBe("delta");
    expect(q6?.formatted).toBe("18");

    // Case-sensitive exact symbol matching: MN vs mN
    const qMN = parseAndConvert("5 MN to kN", REGISTRY);
    expect(qMN?.fromUnit.id).toBe("MN");
    expect(qMN?.formatted).toBe("5000");

    const qmN = parseAndConvert("5 mN to N", REGISTRY);
    expect(qmN?.fromUnit.id).toBe("mN");
    expect(qmN?.formatted).toBe("0.005");

    // Ambiguous English "in" connector with inch symbol "in"
    const qIn1 = parseAndConvert("50 in in cm", REGISTRY);
    expect(qIn1?.fromUnit.id).toBe("in");
    expect(qIn1?.toUnit.id).toBe("cm");
    expect(qIn1?.formatted).toBe("127");

    const qIn2 = parseAndConvert("100 mm in in", REGISTRY);
    expect(qIn2?.fromUnit.id).toBe("mm");
    expect(qIn2?.toUnit.id).toBe("in");

    // Reject invalid / non-conversion queries
    expect(parseConversionQuery("converter", REGISTRY)).toBeNull();
    expect(parseConversionQuery("25 bar", REGISTRY)).toBeNull();
    expect(parseConversionQuery("25 bar to m", REGISTRY)).toBeNull();
    expect(parseConversionQuery("25 foo to bar", REGISTRY)).toBeNull();
    expect(parseConversionQuery("", REGISTRY)).toBeNull();
  });

  it("blocks SI-prefix case conflicts and supports spaced/negative ΔT and leading-dot decimals", () => {
    expect(isCaseSensitiveSiSymbol("mPa")).toBe(true);
    expect(isCaseSensitiveSiSymbol("MPa")).toBe(true);
    expect(isCaseSensitiveSiSymbol("nm")).toBe(true);
    expect(isCaseSensitiveSiSymbol("NM")).toBe(true);
    expect(isCaseSensitiveSiSymbol("pa")).toBe(false);
    expect(isCaseSensitiveSiSymbol("psi")).toBe(false);
    expect(hasSiPrefixCaseConflict("mPa", "MPa")).toBe(true);
    expect(hasSiPrefixCaseConflict("MPa·s", "mPa·s")).toBe(true);
    expect(hasSiPrefixCaseConflict("nm", "NM")).toBe(true);
    expect(hasSiPrefixCaseConflict("nm", "Nm")).toBe(true);
    expect(hasSiPrefixCaseConflict("kw", "kW")).toBe(false);
    expect(hasSiPrefixCaseConflict("PSI", "psi")).toBe(false);

    // Opposite-case tokens must never resolve to wrong-order-of-magnitude units
    const siFixture = createUnitRegistry([
      ...FIXTURE_QUANTITIES,
      QuantityDefinitionSchema.parse({
        id: "si-guard-pressure",
        group: "mechanical",
        name: { fa: "فشار تست", en: "Test Pressure" },
        baseUnitId: "Pa",
        defaultFromId: "MPa",
        defaultToId: "Pa",
        standardRef: TEST_REF_NIST,
        units: [
          { id: "Pa", symbol: "Pa", name: { fa: "پاسکال", en: "pascal" }, factor: { num: "1" } },
          {
            id: "MPa",
            symbol: "MPa",
            name: { fa: "مگاپاسکال", en: "megapascal" },
            factor: { num: "1e6" },
          },
        ],
      }),
      QuantityDefinitionSchema.parse({
        id: "si-guard-torque",
        group: "mechanical",
        name: { fa: "گشتاور تست", en: "Test Torque" },
        baseUnitId: "N_m",
        defaultFromId: "N_m",
        defaultToId: "lbf_ft",
        standardRef: TEST_REF_NIST,
        units: [
          {
            id: "N_m",
            symbol: "N·m",
            name: { fa: "نیوتن-متر", en: "newton meter" },
            factor: { num: "1" },
            aliases: ["Nm"],
          },
          {
            id: "lbf_ft",
            symbol: "lbf·ft",
            name: { fa: "پوند-فوت", en: "pound-force foot" },
            factor: { num: "1.3558179483314004" },
          },
        ],
      }),
    ]);

    expect(parseAndConvert("5 mPa to Pa", siFixture)).toBeNull();
    expect(parseAndConvert("1 Mm to m", siFixture)).toBeNull();
    expect(parseAndConvert("10 nm to m", siFixture)).toBeNull();
    expect(parseAndConvert("10 Nm to lbf·ft", siFixture)?.quantity.id).toBe("si-guard-torque");
    expect(parseAndConvert("1000 pa to bar", siFixture)?.formatted).toBe("0.01");
    expect(parseAndConvert("25 BAR to PSI", siFixture)?.formatted).toBe("362.594");
    expect(parseAndConvert("100 c to f", siFixture)?.formatted).toBe("212");

    // Spaced & signed ΔT queries
    const d1 = parseAndConvert("Δ 10 C to F", REGISTRY);
    expect(d1?.mode).toBe("delta");
    expect(d1?.formatted).toBe("18");

    const d2 = parseAndConvert("Δ-15 C to F", REGISTRY);
    expect(d2?.mode).toBe("delta");
    expect(d2?.formatted).toBe("-27");

    const d3 = parseAndConvert("delta -15 C to F", REGISTRY);
    expect(d3?.mode).toBe("delta");
    expect(d3?.formatted).toBe("-27");

    const d4 = parseAndConvert("تفاوت دما -۱۰ C به F", REGISTRY);
    expect(d4?.mode).toBe("delta");
    expect(d4?.formatted).toBe("-18");

    // Leading-dot and leading-comma decimals
    const dot1 = parseAndConvert(".5 bar to psi", REGISTRY);
    expect(dot1?.formatted).toBe("7.25189");

    const dot2 = parseAndConvert("-.5 C to F", REGISTRY);
    expect(dot2?.formatted).toBe("31.1");

    const comma1 = parseAndConvert(",5 bar to psi", REGISTRY);
    expect(comma1?.formatted).toBe("7.25189");
  });

  it("rejects invalid schema definitions", () => {
    expect(() =>
      QuantityDefinitionSchema.parse({
        id: "bad-qty",
        group: "general",
        name: { fa: "تست", en: "Test" },
        baseUnitId: "missing",
        defaultFromId: "a",
        defaultToId: "b",
        standardRef: TEST_REF_NIST,
        units: [
          { id: "a", symbol: "a", name: { fa: "الف", en: "a" }, factor: { num: "1" } },
          { id: "b", symbol: "b", name: { fa: "ب", en: "b" }, factor: { num: "0" } },
        ],
      }),
    ).toThrow();
  });
});
