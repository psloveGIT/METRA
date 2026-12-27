import { calculateTapDrill, decodeAwsElectrode } from "@metra/engineering-core/reference-wiki";
import { describe, expect, it } from "vitest";

describe("MOD-07 Reference Wiki Calculators", () => {
  it("decodes AWS A5.1 / A5.5 SMAW electrode classifications accurately", () => {
    const e7018 = decodeAwsElectrode("E7018-1");
    expect(e7018.ok).toBe(true);
    if (e7018.ok) {
      expect(e7018.tensileKsi).toBe("70");
      expect(e7018.tensileMpaFormatted).toBe("482.6");
      expect(e7018.positionDigit).toBe("1");
      expect(e7018.coatingDigit).toBe("8");
      expect(e7018.currentPolarity).toBe("AC / DCEP");
      expect(e7018.suffixes[0]?.token).toBe("1");
    }

    const e8018B2 = decodeAwsElectrode("E8018-B2");
    expect(e8018B2.ok).toBe(true);
    if (e8018B2.ok) {
      expect(e8018B2.currentPolarity).toBe("DCEP");
    }

    const e9018 = decodeAwsElectrode("e9018-b3");
    expect(e9018.ok).toBe(true);
    if (e9018.ok) {
      expect(e9018.tensileKsi).toBe("90");
      expect(e9018.tensileMpaFormatted).toBe("620.5");
      expect(e9018.currentPolarity).toBe("DCEP");
      expect(e9018.suffixes[0]?.token).toBe("B3");
      expect(e9018.suffixes[0]?.meaning.en).toContain("2.25% Cr");
    }

    const e6010 = decodeAwsElectrode("E۶۰۱۰");
    expect(e6010.ok).toBe(true);
    if (e6010.ok) {
      expect(e6010.tensileKsi).toBe("60");
      expect(e6010.tensileMpaFormatted).toBe("413.7");
      expect(e6010.currentPolarity).toBe("DCEP");
    }

    expect(decodeAwsElectrode("INVALID")).toMatchObject({
      ok: false,
      error: "invalid-electrode-code",
    });

    // Reject non-existent AWS A5.1 / A5.5 position + coating combinations
    for (const invalidCode of ["E7023", "E7025", "E7021", "E7026", "E7040", "E7043", "E7017"]) {
      expect(decodeAwsElectrode(invalidCode), invalidCode).toMatchObject({
        ok: false,
        error: "invalid-electrode-code",
      });
    }

    // Accept valid position 2 / 4 & compact hydrogen/moisture suffixes
    const e7018H4r = decodeAwsElectrode("E7018H4R");
    expect(e7018H4r.ok).toBe(true);
    if (e7018H4r.ok) {
      expect(e7018H4r.suffixes.map((s) => s.token)).toEqual(["H4R"]);
    }

    const e70181H4r = decodeAwsElectrode("E7018-1H4R");
    expect(e70181H4r.ok).toBe(true);
    if (e70181H4r.ok) {
      expect(e70181H4r.suffixes.map((s) => s.token)).toEqual(["1", "H4R"]);
    }

    const e9018B91 = decodeAwsElectrode("E9018-B91");
    expect(e9018B91.ok).toBe(true);
    if (e9018B91.ok) {
      expect(e9018B91.tensileMpaFormatted).toBe("620.5");
      expect(e9018B91.currentPolarity).toBe("DCEP");
      expect(e9018B91.suffixes.map((s) => s.token)).toEqual(["B91"]);
    }

    expect(decodeAwsElectrode("E7048").ok).toBe(true);
    expect(decodeAwsElectrode("E6027").ok).toBe(true);
    expect(decodeAwsElectrode("E6022").ok).toBe(true);
  });

  it("calculates tap drill diameters and enforces strict thread-% bounds", () => {
    const m10 = calculateTapDrill({ majorDiaMm: "10", pitchMm: "1.5", threadPct: "75" });
    expect(m10.ok).toBe(true);
    if (m10.ok) {
      expect(m10.exactDrillMm.toNumber()).toBeCloseTo(8.5386, 3);
      expect(m10.nearestTenthFormatted).toBe("8.5");
      expect(m10.isoStandardDrillFormatted).toBe("8.50");
    }

    expect(calculateTapDrill({ majorDiaMm: "10", pitchMm: "1.5", threadPct: "40" })).toMatchObject({
      ok: false,
      error: "out-of-range",
      field: "threadPct",
    });
    expect(calculateTapDrill({ majorDiaMm: "10", pitchMm: "1.5", threadPct: "95" })).toMatchObject({
      ok: false,
      error: "out-of-range",
      field: "threadPct",
    });
    expect(calculateTapDrill({ majorDiaMm: "6", pitchMm: "8" })).toMatchObject({
      ok: false,
      error: "pitch-exceeds-dia",
      field: "pitch",
    });
  });
});
