import { describe, expect, it } from "vitest";
import {
  abs,
  add,
  affineConvert,
  approxEqual,
  dec,
  div,
  formatEngineering,
  formatPercent,
  linearScale,
  mul,
  neg,
  pow,
  roundDecimal,
  roundSigFigs,
  sqrt,
  sub,
  sum,
  tryDec,
} from "../math/decimal.js";

describe("Decimal.js engineering arithmetic", () => {
  it("avoids IEEE 754 floating-point drift on decimal arithmetic", () => {
    expect(add("0.1", "0.2").toString()).toBe("0.3");
    expect(sub("1.005", "0.005").toString()).toBe("1");
    expect(mul("0.0254", 12).toString()).toBe("0.3048");
    expect(sum(["0.1", "0.2", "0.3", "0.4"]).toString()).toBe("1");
  });

  it("maintains 40-digit configured precision", () => {
    const product = mul("6.02214076e23", "1.380649e-23");
    expect(product.toString()).toBe("8.31446261815324");
    const root = sqrt(2);
    expect(root.toPrecision(35)).toMatch(/^1\.414213562373095048801688724209698/);
  });

  it("normalizes Persian/Arabic digits, decimal commas, and negative zero", () => {
    expect(dec("۱۲٬۳۴۵٫۶۷").toString()).toBe("12345.67");
    expect(dec("−٤٢.٥").toString()).toBe("-42.5");
    expect(dec("0,5").toString()).toBe("0.5");
    expect(dec("-0").toString()).toBe("0");
    expect(Object.is(dec("-0").toNumber(), 0)).toBe(true);
    expect(tryDec("")).toBeNull();
    expect(tryDec("abc")).toBeNull();
    expect(() => dec("   ")).toThrow();
    expect(() => dec(Number.NaN)).toThrow();
  });

  it("guards division by zero and negative square roots", () => {
    expect(() => div(10, 0)).toThrow(RangeError);
    expect(() => div(10, "۰")).toThrow(RangeError);
    expect(() => sqrt(-4)).toThrow(RangeError);
  });

  it("formats engineering outputs without double-rounding and preserves fixed sigFigs trailing zeros", () => {
    expect(neg(0).toString()).toBe("0");
    expect(roundDecimal("-0.00001", 2).toString()).toBe("0");
    expect(formatEngineering("-0.0001", { decimalPlaces: 2 })).toBe("0");
    expect(formatEngineering("12.3400", { decimalPlaces: 4 })).toBe("12.34");
    expect(formatEngineering("12.3400", { decimalPlaces: 4, trimTrailingZeros: false })).toBe(
      "12.3400",
    );
    // Avoid double rounding when both sigFigs and decimalPlaces are passed (1.449 -> 1.45, not 1.4 -> 1.40)
    expect(formatEngineering("1.449", { sigFigs: 2, decimalPlaces: 2 })).toBe("1.45");
    // Preserve trailing zeros in fixed notation with sigFigs
    expect(
      formatEngineering("1.2", { sigFigs: 4, notation: "fixed", trimTrailingZeros: false }),
    ).toBe("1.200");
    expect(
      formatEngineering("0.0012", { sigFigs: 4, notation: "fixed", trimTrailingZeros: false }),
    ).toBe("0.001200");
    expect(roundSigFigs("1234.56", 3).toString()).toBe("1230");
    expect(formatEngineering("299792458", { notation: "scientific", sigFigs: 4 })).toBe("2.998e+8");
    expect(formatPercent("0.985", 2, true)).toBe("98.5%");

    // Preserve significant trailing zeros in auto mode for inexact rounded values
    expect(formatEngineering("14.5037737730209222", { sigFigs: 4, notation: "auto" })).toBe(
      "14.50",
    );
    expect(formatEngineering("0.00019749460043196544", { sigFigs: 8, notation: "auto" })).toBe(
      "0.00019749460",
    );
    // Keep exact terminating values clean in auto mode
    expect(formatEngineering("100000", { sigFigs: 4, notation: "auto" })).toBe("100000");
    expect(formatEngineering("0.01", { sigFigs: 4, notation: "auto" })).toBe("0.01");
    // Preserve N significant figures in scientific notation
    expect(formatEngineering("100000", { sigFigs: 4, notation: "scientific" })).toBe("1.000e+5");
    expect(formatEngineering("100000", { sigFigs: 8, notation: "scientific" })).toBe(
      "1.0000000e+5",
    );
    // Guard extreme magnitudes in fixed notation
    expect(formatEngineering("1e500", { notation: "fixed", decimalPlaces: 2 })).toBe("1e+500");
    expect(
      formatEngineering("1e500", {
        notation: "fixed",
        decimalPlaces: 2,
        trimTrailingZeros: false,
      }),
    ).toBe("1.00e+500");
  });

  it("supports hybrid relative/absolute tolerances and rejects negative tolerance in approxEqual", () => {
    expect(approxEqual("6.62607015e-34", 0)).toBe(false);
    expect(approxEqual("1.0000000000001", 1)).toBe(true);
    expect(approxEqual("1.001", "1.002", { relTol: "1e-2", absTol: 0 })).toBe(true);
    expect(approxEqual("1e-15", 0, { relTol: 0, absTol: "1e-12" })).toBe(true);
    expect(() => approxEqual(1, 1, -1e-6)).toThrow(RangeError);
    expect(() => approxEqual(1, 1, { relTol: -1 })).toThrow(RangeError);
  });

  it("executes exact affine conversions and 4-20 mA linear scaling", () => {
    // 0 °C to Kelvin and 100 °C to °F
    expect(affineConvert(0, 1, 273.15, 0).toString()).toBe("273.15");
    expect(affineConvert(100, div(9, 5), 0, 32).toString()).toBe("212");

    // 4-20 mA scaling: 12 mA -> 50%
    expect(linearScale(12, 4, 20, 0, 100).toString()).toBe("50");
    expect(approxEqual(linearScale(16, 4, 20, 0, 100), 75, "1e-12")).toBe(true);
  });

  it("normalizes -0 to +0 across all arithmetic helpers", () => {
    const cases = [
      mul(-1, 0),
      mul(0, -5),
      div(0, -5),
      add("-0", "-0"),
      sub("-0", 0),
      sub(5, 5),
      neg(0),
      sum(["-0", 0, -0]),
      pow(0, 3),
      sqrt("-0"),
      abs("-0"),
      affineConvert(0, -1, 0, 0),
    ];
    for (const result of cases) {
      expect(result.toString()).toBe("0");
      expect(Object.is(result.toNumber(), 0)).toBe(true);
    }
  });
});
