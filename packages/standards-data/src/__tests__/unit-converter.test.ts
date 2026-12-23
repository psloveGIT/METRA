import {
  approxEqual,
  dec,
  hasPersianOrArabic,
  StandardReferenceSchema,
} from "@metra/engineering-core";
import {
  convertUnit,
  createUnitRegistry,
  getPi,
  parseAndConvert,
} from "@metra/engineering-core/converters";
import { describe, expect, it } from "vitest";
import {
  getQuantityById,
  QUANTITY_GROUP_ORDER,
  UNIT_QUANTITIES,
  unitConverterDataset,
} from "../datasets/unit-converter/index.js";
import { LAZY_DATASET_IDS } from "../index.js";

const REGISTRY = createUnitRegistry(UNIT_QUANTITIES);

describe("@metra/standards-data 21-quantity unit converter verification", () => {
  it("contains 21 unique quantities, 157 units, all 5 groups, and valid StandardReference metadata", () => {
    expect(LAZY_DATASET_IDS).toContain(unitConverterDataset.id);
    expect(UNIT_QUANTITIES).toHaveLength(21);

    const groups = new Set(UNIT_QUANTITIES.map((q) => q.group));
    for (const g of QUANTITY_GROUP_ORDER) {
      expect(groups.has(g)).toBe(true);
    }

    const qIds = new Set<string>();
    let totalUnits = 0;

    for (const qty of UNIT_QUANTITIES) {
      expect(qIds.has(qty.id)).toBe(false);
      qIds.add(qty.id);
      expect(StandardReferenceSchema.safeParse(qty.standardRef).success).toBe(true);
      expect(qty.standardRef.verifiedByTest).toBe(true);
      expect(hasPersianOrArabic(qty.name.fa)).toBe(true);
      expect(hasPersianOrArabic(qty.name.en)).toBe(false);

      const uIds = new Set<string>();
      for (const unit of qty.units) {
        totalUnits += 1;
        expect(uIds.has(unit.id)).toBe(false);
        uIds.add(unit.id);
        expect(hasPersianOrArabic(unit.symbol)).toBe(false);
        expect(hasPersianOrArabic(unit.name.en)).toBe(false);
        expect(hasPersianOrArabic(unit.name.fa)).toBe(true);
        expect(typeof unit.factor.num).toBe("string");
        if (unit.factor.den !== undefined) {
          expect(typeof unit.factor.den).toBe("string");
        }
        if (unit.standardRef) {
          expect(StandardReferenceSchema.safeParse(unit.standardRef).success).toBe(true);
          expect(unit.standardRef.verifiedByTest).toBe(true);
        }
      }
    }

    expect(totalUnits).toBe(157);
  });

  it("declares explicit reference temperatures for conventional mercury and water pressure units", () => {
    const pressure = getQuantityById("pressure");
    expect(pressure).toBeDefined();
    if (!pressure) return;

    for (const unitId of ["mmHg", "inHg"]) {
      const unit = pressure.units.find((u) => u.id === unitId);
      expect(unit?.referenceCondition?.en).toMatch(/0\s*°C/);
      expect(unit?.referenceCondition?.fa).toMatch(/0\s*°C/);
    }
    for (const unitId of ["mmH2O", "inH2O"]) {
      const unit = pressure.units.find((u) => u.id === unitId);
      expect(unit?.referenceCondition?.en).toMatch(/4\s*°C/);
      expect(unit?.referenceCondition?.fa).toMatch(/4\s*°C/);
    }
  });

  it("matches NIST SP 811, BIPM SI Brochure, and CODATA 2022 golden reference vectors across all 21 quantities", () => {
    const mustGet = (id: string) => {
      const q = getQuantityById(id);
      expect(q).toBeDefined();
      if (!q) throw new Error(`Missing quantity: ${id}`);
      return q;
    };

    const pi = getPi();

    // 1. Length
    const length = mustGet("length");
    expect(convertUnit("1", length, "in", "m").value.toString()).toBe("0.0254");
    expect(convertUnit("1", length, "ft", "m").value.toString()).toBe("0.3048");
    expect(convertUnit("1", length, "mi", "ft").value.toString()).toBe("5280");
    expect(convertUnit("1", length, "nmi", "m").value.toString()).toBe("1852");
    expect(convertUnit("1000", length, "mil", "in").value.toString()).toBe("1");

    // 2. Area
    const area = mustGet("area");
    expect(convertUnit("1", area, "acre", "ft2").value.toString()).toBe("43560");
    expect(convertUnit("1", area, "ha", "m2").value.toString()).toBe("10000");

    // 3. Volume
    const volume = mustGet("volume");
    expect(convertUnit("1", volume, "gal_us", "L").value.toString()).toBe("3.785411784");
    expect(convertUnit("1", volume, "gal_us", "in3").value.toString()).toBe("231");
    expect(convertUnit("1", volume, "bbl_oil", "gal_us").value.toString()).toBe("42");
    expect(convertUnit("1", volume, "gal_uk", "L").value.toString()).toBe("4.54609");

    // 4. Mass
    const mass = mustGet("mass");
    expect(convertUnit("1", mass, "lb", "kg").value.toString()).toBe("0.45359237");
    expect(convertUnit("1", mass, "ton_us", "lb").value.toString()).toBe("2000");
    expect(convertUnit("1", mass, "ton_uk", "lb").value.toString()).toBe("2240");

    // 5. Density
    const density = mustGet("density");
    expect(
      approxEqual(convertUnit("1", density, "lb_ft3", "kg_m3").value, "16.01846337396014", {
        relTol: "1e-14",
      }),
    ).toBe(true);

    // 6. Force
    const force = mustGet("force");
    expect(convertUnit("1", force, "lbf", "N").value.toString()).toBe("4.4482216152605");
    expect(convertUnit("1", force, "kgf", "N").value.toString()).toBe("9.80665");
    expect(convertUnit("1", force, "kip", "lbf").value.toString()).toBe("1000");

    // 7. Pressure & Stress (including NIST SP 811 B.8 7-digit conventional values)
    const pressure = mustGet("pressure");
    expect(convertUnit("1", pressure, "atm", "Pa").value.toString()).toBe("101325");
    expect(convertUnit("1", pressure, "bar", "Pa").value.toString()).toBe("100000");
    expect(
      approxEqual(convertUnit("1", pressure, "psi", "Pa").value, "6894.757293168361", {
        relTol: "1e-15",
      }),
    ).toBe(true);
    expect(convertUnit("25", pressure, "bar", "psi", { sigFigs: 6 }).formatted).toBe("362.594");
    expect(convertUnit("1", pressure, "bar", "psi", { sigFigs: 2 }).formatted).toBe("15");
    expect(convertUnit("1", pressure, "bar", "psi", { sigFigs: 3 }).formatted).toBe("14.5");
    expect(convertUnit("1", pressure, "bar", "psi", { sigFigs: 4 }).formatted).toBe("14.50");
    expect(convertUnit("1", pressure, "bar", "psi", { sigFigs: 5 }).formatted).toBe("14.504");
    expect(convertUnit("1", pressure, "bar", "psi", { sigFigs: 6 }).formatted).toBe("14.5038");
    expect(
      convertUnit("1", pressure, "bar", "Pa", { sigFigs: 4, notation: "auto" }).formatted,
    ).toBe("100000");
    expect(
      convertUnit("1", pressure, "bar", "Pa", { sigFigs: 4, notation: "fixed" }).formatted,
    ).toBe("100000.0000");
    expect(
      convertUnit("1", pressure, "bar", "Pa", { sigFigs: 4, notation: "scientific" }).formatted,
    ).toBe("1.000e+5");
    expect(
      convertUnit("1", pressure, "bar", "Pa", { sigFigs: 8, notation: "scientific" }).formatted,
    ).toBe("1.0000000e+5");
    expect(
      convertUnit("1", pressure, "Pa", "GPa", { sigFigs: "full", notation: "fixed" }).formatted,
    ).toBe("0.000000001");
    expect(
      convertUnit("1.2", length, "ft", "nmi", { sigFigs: 8, notation: "auto" }).formatted,
    ).toBe("0.00019749460");
    expect(convertUnit("760", pressure, "Torr", "atm").value.toString()).toBe("1");
    expect(convertUnit("1", pressure, "mmHg", "Pa", { sigFigs: 7 }).formatted).toBe("133.3224");
    expect(convertUnit("1", pressure, "inHg", "Pa", { sigFigs: 7 }).formatted).toBe("3386.389");
    expect(convertUnit("1", pressure, "inHg", "mmHg").value.toString()).toBe("25.4");
    expect(convertUnit("1", pressure, "mmH2O", "Pa").value.toString()).toBe("9.80665");
    expect(convertUnit("1", pressure, "inH2O", "Pa", { sigFigs: 7 }).formatted).toBe("249.0889");
    expect(convertUnit("1", pressure, "inH2O", "mmH2O").value.toString()).toBe("25.4");

    // 8. Torque
    const torque = mustGet("torque");
    expect(convertUnit("1", torque, "lbf_ft", "N_m").value.toString()).toBe("1.3558179483314004");
    expect(convertUnit("1", torque, "lbf_ft", "lbf_in").value.toString()).toBe("12");

    // 9. Energy & Work
    const energy = mustGet("energy");
    expect(convertUnit("1", energy, "BTU_IT", "J").value.toString()).toBe("1055.05585262");
    expect(convertUnit("1", energy, "therm_US", "J").value.toString()).toBe("105480400");
    const eVUnit = energy.units.find((u) => u.id === "eV");
    expect(eVUnit?.standardRef?.publisher).toBe("CODATA");
    expect(convertUnit("1", energy, "eV", "J").value.toString()).toBe("1.602176634e-19");

    // 10. Power
    const power = mustGet("power");
    expect(convertUnit("1", power, "hp_mech", "W").value.toString()).toBe("745.69987158227022");
    expect(convertUnit("1", power, "hp_metric", "W").value.toString()).toBe("735.49875");
    expect(convertUnit("1", power, "TR", "BTU_h").value.toString()).toBe("12000");
    expect(convertUnit("1", power, "kcal_h", "W").value.toString()).toBe("1.163");

    // 11. Temperature (Absolute & Delta)
    const temperature = mustGet("temperature");
    expect(convertUnit("-40", temperature, "C", "F").value.toString()).toBe("-40");
    expect(convertUnit("0", temperature, "C", "F").value.toString()).toBe("32");
    expect(convertUnit("0", temperature, "C", "K").value.toString()).toBe("273.15");
    expect(convertUnit("0", temperature, "C", "R").value.toString()).toBe("491.67");
    expect(convertUnit("100", temperature, "C", "F").value.toString()).toBe("212");
    expect(convertUnit("100", temperature, "C", "K").value.toString()).toBe("373.15");
    expect(convertUnit("10", temperature, "C", "F", { mode: "delta" }).value.toString()).toBe("18");
    expect(convertUnit("10", temperature, "C", "K", { mode: "delta" }).value.toString()).toBe("10");

    // 12. Velocity
    const velocity = mustGet("velocity");
    expect(convertUnit("1", velocity, "mph", "m_s").value.toString()).toBe("0.44704");
    expect(convertUnit("3.6", velocity, "km_h", "m_s").value.toString()).toBe("1");
    expect(convertUnit("1", velocity, "kn", "km_h").value.toString()).toBe("1.852");

    // 13. Acceleration
    const acceleration = mustGet("acceleration");
    expect(convertUnit("1", acceleration, "g_n", "m_s2").value.toString()).toBe("9.80665");

    // 14. Volumetric Flow
    const volFlow = mustGet("volumetric-flow");
    expect(convertUnit("1", volFlow, "cfm", "cfs").value.toString()).toBe(
      dec("1").div("60").toString(),
    );
    expect(convertUnit("1", volFlow, "gpm_us", "m3_s").value.toString()).toBe("0.0000630901964");

    // 15. Mass Flow
    const massFlow = mustGet("mass-flow");
    expect(convertUnit("3600", massFlow, "kg_h", "kg_s").value.toString()).toBe("1");
    expect(convertUnit("1", massFlow, "t_h", "kg_h").value.toString()).toBe("1000");

    // 16. Dynamic Viscosity
    const dynVisc = mustGet("dynamic-viscosity");
    expect(convertUnit("1", dynVisc, "cP", "mPa_s").value.toString()).toBe("1");
    expect(convertUnit("1", dynVisc, "P", "Pa_s").value.toString()).toBe("0.1");

    // 17. Kinematic Viscosity
    const kinVisc = mustGet("kinematic-viscosity");
    expect(convertUnit("1", kinVisc, "cSt", "mm2_s").value.toString()).toBe("1");
    expect(convertUnit("1", kinVisc, "St", "m2_s").value.toString()).toBe("0.0001");

    // 18. Thermal Conductivity
    const thermCond = mustGet("thermal-conductivity");
    expect(
      approxEqual(convertUnit("1", thermCond, "BTU_h_ft_F", "W_mK").value, "1.730734666371391", {
        relTol: "1e-14",
      }),
    ).toBe(true);
    expect(convertUnit("1", thermCond, "kcal_h_m_C", "W_mK").value.toString()).toBe("1.163");

    // 19. Heat Transfer Coefficient
    const heatTransfer = mustGet("heat-transfer");
    expect(
      approxEqual(
        convertUnit("1", heatTransfer, "BTU_h_ft2_F", "W_m2K").value,
        "5.678263341113488",
        { relTol: "1e-14" },
      ),
    ).toBe(true);
    expect(convertUnit("1", heatTransfer, "kcal_h_m2_C", "W_m2K").value.toString()).toBe("1.163");

    // 20. Plane Angle
    const angle = mustGet("angle");
    expect(
      approxEqual(convertUnit("180", angle, "deg", "rad").value, pi, { relTol: "1e-38" }),
    ).toBe(true);
    expect(convertUnit("90", angle, "deg", "grad").value.toString()).toBe("100");
    expect(convertUnit("1", angle, "rev", "deg").value.toString()).toBe("360");

    // 21. Frequency & Angular Speed
    const frequency = mustGet("frequency");
    expect(convertUnit("60", frequency, "rpm", "Hz").value.toString()).toBe("1");
    expect(
      approxEqual(convertUnit("1", frequency, "Hz", "rad_s").value, pi.times(2), {
        relTol: "1e-38",
      }),
    ).toBe(true);
  });

  it("satisfies A -> B -> A round-trip accuracy across all 21 quantities without floating-point drift", () => {
    const testValue = "123.456";
    for (const qty of UNIT_QUANTITIES) {
      for (const unit of qty.units) {
        const mode = qty.supportsDelta ? "absolute" : "linear";
        const forward = convertUnit(testValue, qty, qty.baseUnitId, unit.id, { mode });
        const back = convertUnit(forward.value, qty, unit.id, qty.baseUnitId, { mode });
        expect(approxEqual(back.value, testValue, { relTol: "1e-30" })).toBe(true);

        if (qty.supportsDelta) {
          const dFwd = convertUnit(testValue, qty, qty.baseUnitId, unit.id, { mode: "delta" });
          const dBack = convertUnit(dFwd.value, qty, unit.id, qty.baseUnitId, { mode: "delta" });
          expect(approxEqual(dBack.value, testValue, { relTol: "1e-30" })).toBe(true);
        }
      }
    }
  });

  it("resolves real bilingual quick expressions against the 21-quantity registry", () => {
    expect(parseAndConvert("25 bar to psi", REGISTRY)?.formatted).toBe("362.594");
    expect(parseAndConvert("12.5 kW in hp", REGISTRY)?.fromUnit.id).toBe("kW");
    expect(parseAndConvert("12.5 kW in hp", REGISTRY)?.toUnit.id).toBe("hp_mech");
    expect(parseAndConvert("12.5 kw in hp", REGISTRY)?.fromUnit.id).toBe("kW");
    expect(parseAndConvert("۵۰ اینچ به میلی‌متر", REGISTRY)?.formatted).toBe("1270");
    expect(parseAndConvert("100 g to kg", REGISTRY)?.quantity.id).toBe("mass");
    expect(parseAndConvert("2 g to m/s²", REGISTRY)?.quantity.id).toBe("acceleration");
    expect(parseAndConvert("50 mmH2O to Pa", REGISTRY)?.formatted).toBe("490.332");
    expect(parseAndConvert("10 Nm to lbf·ft", REGISTRY)?.quantity.id).toBe("torque");
    expect(parseAndConvert("10 NM to km", REGISTRY)?.fromUnit.id).toBe("nmi");
    expect(parseAndConvert("1000 pa to bar", REGISTRY)?.formatted).toBe("0.01");

    // Leading-dot and spaced/negative ΔT
    expect(parseAndConvert(".5 bar to psi", REGISTRY)?.formatted).toBe("7.25189");
    expect(parseAndConvert("-.5 C to F", REGISTRY)?.formatted).toBe("31.1");
    expect(parseAndConvert("Δ 10 C to F", REGISTRY)?.formatted).toBe("18");
    expect(parseAndConvert("Δ-15 C to F", REGISTRY)?.formatted).toBe("-27");
    expect(parseAndConvert("delta -15 C to F", REGISTRY)?.formatted).toBe("-27");
  });

  it("blocks opposite-case SI-prefix misconversions and removed kg/m alias", () => {
    const blockedExpressions = [
      "5 mPa to Pa",
      "10 mJ to J",
      "50 mHz to Hz",
      "500 mWh to Wh",
      "1 Mm to m",
      "1 Mg to kg",
      "1 ML to L",
      "1 MPa·s to Pa·s",
      "10 nm to m",
      "10 kg/m to kg/s",
    ];
    for (const expr of blockedExpressions) {
      expect(parseAndConvert(expr, REGISTRY), `Expected null for "${expr}"`).toBeNull();
    }
  });
});
