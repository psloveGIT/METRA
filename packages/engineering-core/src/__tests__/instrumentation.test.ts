import {
  calculateLoopLoadBudget,
  parseAtexMarking,
  parseIkCode,
  parseIpCode,
  parseIsa51Tag,
  parseKksCode,
  resolveIsaSucceedingRole,
  rtdResistanceToTemp,
  rtdTempToResistance,
  scaleProcessToSignal,
  scaleSignalToProcess,
} from "@metra/engineering-core/instrumentation";
import { describe, expect, it } from "vitest";

describe("MOD-04 Instrumentation Calculators", () => {
  describe("Signal Loop 4–20 mA, Sqrt, NAMUR NE 43 & Load Budget", () => {
    it("scales linear 4–20 mA accurately", () => {
      const res = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "12",
        lrv: "0",
        urv: "200",
        mode: "linear",
      });
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.processValue.toNumber()).toBeCloseTo(100, 6);
      expect(res.pctSpan.toNumber()).toBeCloseTo(50, 6);
      expect(res.namurStatus).toBe("normal");
    });

    it("handles square-root DP flow scaling bidirectionally", () => {
      const fwd = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "8",
        lrv: "0",
        urv: "100",
        mode: "sqrt",
      });
      expect(fwd.ok).toBe(true);
      if (!fwd.ok) return;
      expect(fwd.pctSignal.toNumber()).toBeCloseTo(25, 6);
      expect(fwd.pctSpan.toNumber()).toBeCloseTo(50, 6);

      const inv = scaleProcessToSignal({
        signalType: "4-20mA",
        processValue: "50",
        lrv: "0",
        urv: "100",
        mode: "sqrt",
      });
      expect(inv.ok).toBe(true);
      if (!inv.ok) return;
      expect(inv.signalValue.toNumber()).toBeCloseTo(8, 6);
    });

    it("classifies NAMUR NE 43 diagnostic bands", () => {
      const under = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "3.4",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(under.ok && under.namurStatus).toBe("under-fault");

      const lowW = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "3.7",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(lowW.ok && lowW.namurStatus).toBe("low-warning");

      const hiW = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "20.8",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(hiW.ok && hiW.namurStatus).toBe("high-warning");

      const over = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "21.5",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(over.ok && over.namurStatus).toBe("over-fault");
    });

    it("computes 2-wire loop load budget and rejects individual negative resistances", () => {
      const budget = calculateLoopLoadBudget({
        supplyV: "24",
        minTxV: "12",
        cableResistanceOhm: "25",
        loadResistanceOhm: "250",
      });
      expect(budget.ok).toBe(true);
      if (!budget.ok) return;
      expect(budget.totalResistanceOhm.toNumber()).toBe(275);
      expect(budget.rMax20MaOhm.toNumber()).toBeCloseTo(600, 6);
      expect(budget.rMaxFault215MaOhm.toNumber()).toBeCloseTo(558.1395, 2);
      expect(budget.vAtTx20Ma.toNumber()).toBeCloseTo(18.5, 6);
      expect(budget.pass20Ma).toBe(true);
      expect(budget.passFault215Ma).toBe(true);

      const negCable = calculateLoopLoadBudget({
        supplyV: "24",
        minTxV: "12",
        cableResistanceOhm: "-50",
        loadResistanceOhm: "250",
      });
      expect(negCable.ok).toBe(false);
      if (!negCable.ok) {
        expect(negCable.field).toBe("cable");
      }

      const negLoad = calculateLoopLoadBudget({
        supplyV: "24",
        minTxV: "12",
        cableResistanceOhm: "25",
        loadResistanceOhm: "-10",
      });
      expect(negLoad.ok).toBe(false);
      if (!negLoad.ok) {
        expect(negLoad.error).toBe("must-be-non-negative");
        expect(negLoad.field).toBe("load");
      }

      const zeroSupply = calculateLoopLoadBudget({
        supplyV: "0",
        minTxV: "12",
        cableResistanceOhm: "25",
        loadResistanceOhm: "250",
      });
      expect(zeroSupply.ok).toBe(false);
      if (!zeroSupply.ok) {
        expect(zeroSupply.error).toBe("supply-must-be-positive");
        expect(zeroSupply.field).toBe("supply");
      }

      const negCableOne = calculateLoopLoadBudget({
        supplyV: "24",
        minTxV: "12",
        cableResistanceOhm: "-1",
        loadResistanceOhm: "250",
      });
      expect(negCableOne.ok).toBe(false);
      if (!negCableOne.ok) {
        expect(negCableOne.error).toBe("must-be-non-negative");
        expect(negCableOne.field).toBe("cable");
      }
    });

    it("enforces exact NAMUR NE 43 boundaries, reverse-acting spans, and negative-sqrt guard", () => {
      const exactLow = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "3.6",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(exactLow.ok && exactLow.namurStatus).toBe("under-fault");

      const aboveLow = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "3.61",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(aboveLow.ok && aboveLow.namurStatus).toBe("low-warning");

      const belowHigh = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "20.99",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(belowHigh.ok && belowHigh.namurStatus).toBe("high-warning");

      const exactHigh = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "21.0",
        lrv: "0",
        urv: "100",
        mode: "linear",
      });
      expect(exactHigh.ok && exactHigh.namurStatus).toBe("over-fault");

      // Reverse-acting span (URV < LRV)
      const rev = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "8",
        lrv: "100",
        urv: "0",
        mode: "linear",
      });
      expect(rev.ok && rev.processValue.toNumber()).toBeCloseTo(75, 6);

      // Under-range sqrt guard
      const negSqrt = scaleSignalToProcess({
        signalType: "4-20mA",
        signalValue: "3.5",
        lrv: "0",
        urv: "100",
        mode: "sqrt",
      });
      expect(negSqrt.ok).toBe(false);
      if (!negSqrt.ok) {
        expect(negSqrt.error).toBe("negative-sqrt");
        expect(negSqrt.field).toBe("signal");
      }
    });
  });

  describe("IEC 60751 RTD Solver", () => {
    it("matches published PT100 golden anchor points", () => {
      const cases = [
        [-200, 18.52],
        [0, 100.0],
        [100, 138.506],
        [500, 280.978],
        [850, 390.481],
      ] as const;

      for (const [tempC, expectedOhm] of cases) {
        const fwd = rtdTempToResistance("PT100", tempC);
        expect(fwd.ok).toBe(true);
        if (!fwd.ok) continue;
        expect(fwd.resistanceOhm.toNumber()).toBeCloseTo(expectedOhm, 2);

        const inv = rtdResistanceToTemp("PT100", fwd.resistanceOhm.toString());
        expect(inv.ok).toBe(true);
        if (!inv.ok) continue;
        expect(inv.tempC.toNumber()).toBeCloseTo(tempC, 6);
      }
    });

    it("scales PT1000 proportionally and guards out-of-range inputs", () => {
      const pt1000 = rtdTempToResistance("PT1000", "100");
      expect(pt1000.ok).toBe(true);
      if (pt1000.ok) {
        expect(pt1000.resistanceOhm.toNumber()).toBeCloseTo(1385.055, 2);
      }
      const oor = rtdTempToResistance("PT100", "950");
      expect(oor.ok).toBe(false);
      if (!oor.ok) {
        expect(oor.error).toBe("out-of-range");
      }
    });
  });

  describe("Deterministic Decoders (IP, IK, ATEX, ISA-5.1, KKS)", () => {
    it("parses IP69K, IK08, ATEX, ISA-5.1, and KKS codes with Persian digits", () => {
      const ip = parseIpCode("IP۶۹K");
      expect(ip?.solidDigit).toBe("6");
      expect(ip?.liquidDigit).toBe("9K");

      expect(parseIkCode("IK۰۸")?.level).toBe(8);

      const atex = parseAtexMarking("II 2G Ex db IIC T4 Gb");
      expect(atex?.category).toBe("2G");
      expect(atex?.protection).toBe("db");
      expect(atex?.gasGroup).toBe("IIC");
      expect(atex?.tempClass).toBe("T4");

      const isa = parseIsa51Tag("PT-101A");
      expect(isa?.firstLetter).toBe("P");
      expect(isa?.succeedingLetters).toEqual(["T"]);
      expect(isa?.loopNumber).toBe("101");
      expect(isa?.suffix).toBe("A");

      const kks = parseKksCode("10LBA10AA001");
      expect(kks?.unitPrefix).toBe("10");
      expect(kks?.systemKey).toBe("LBA");
      expect(kks?.equipmentKey).toBe("AA");
    });

    it("flags ATEX gas/dust conflicts and parses dust surface temperatures", () => {
      const bad = parseAtexMarking("II 2G Ex tb IIIC T4 Db");
      expect(bad).not.toBeNull();
      expect(bad?.warnings.length).toBeGreaterThan(0);

      const dust = parseAtexMarking("II 2D Ex tb IIIC T135°C Db");
      expect(dust?.dustTempC).toBe("T135°C");
      expect(dust?.tempClass).toBeUndefined();
      expect(dust?.warnings).toEqual([]);
    });

    it("resolves ISA-5.1 L/S roles correctly for LSL, PALL, PSV, and ZL tags", () => {
      const lsl = parseIsa51Tag("LSL-201");
      expect(lsl?.firstLetter).toBe("L");
      expect(lsl?.modifierLetter).toBeUndefined();
      expect(lsl?.succeedingLetters).toEqual(["S", "L"]);
      expect(resolveIsaSucceedingRole("S", 0, ["S", "L"])).toBe("output");
      expect(resolveIsaSucceedingRole("L", 1, ["S", "L"])).toBe("modifier");

      const pall = parseIsa51Tag("PALL-101");
      expect(pall?.succeedingLetters).toEqual(["A", "L", "L"]);
      expect(resolveIsaSucceedingRole("L", 1, ["A", "L", "L"])).toBe("modifier");

      const psv = parseIsa51Tag("PSV-301");
      expect(psv?.modifierLetter).toBe("S");
      expect(psv?.succeedingLetters).toEqual(["V"]);

      const zl = parseIsa51Tag("ZL-101");
      expect(zl?.succeedingLetters).toEqual(["L"]);
      expect(resolveIsaSucceedingRole("L", 0, ["L"])).toBe("readout");
    });
  });
});
