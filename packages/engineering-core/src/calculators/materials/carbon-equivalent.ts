import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "AWS D1.1 / API 5L",
  edition: "2020 / 46th Ed.",
  publisher: "AWS",
  clause: "Annex H & Annex B (CE_IIW, Pcm)",
  clauseFa: "پیوست H و پیوست B (CE_IIW و Pcm)",
  notes:
    "IIW Carbon Equivalent (CE_IIW) and Ito-Bessyo weld cracking parameter (Pcm) for carbon, structural, and HSLA line-pipe steels.",
  notesFa:
    "معادل کربن IIW (CE_IIW) و پارامتر ترک‌خوردگی جوش ایتو-بسیو (Pcm) برای فولادهای کربنی، ساختمانی و خط لوله HSLA.",
  verifiedByTest: true,
});

export interface CarbonEquivalentInput {
  readonly c: DecimalInput;
  readonly mn: DecimalInput;
  readonly si?: DecimalInput;
  readonly cr?: DecimalInput;
  readonly mo?: DecimalInput;
  readonly v?: DecimalInput;
  readonly ni?: DecimalInput;
  readonly cu?: DecimalInput;
  readonly b?: DecimalInput;
}

export type WeldabilityBand = "excellent" | "good" | "moderate" | "difficult";

export interface CarbonEquivalentResult {
  readonly ok: true;
  readonly ceIiw: Decimal;
  readonly ceIiwFormatted: string;
  readonly pcm: Decimal;
  readonly pcmFormatted: string;
  readonly recommendedFormula: "pcm" | "ce-iiw";
  readonly outOfEnvelope: boolean;
  readonly weldabilityBand: WeldabilityBand;
}

export interface CarbonEquivalentFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "negative-value" | "exceeds-100";
}

export type CarbonEquivalentOutput = CarbonEquivalentResult | CarbonEquivalentFailure;

function parseOptionalElement(value: DecimalInput | undefined): Decimal | null {
  if (value === undefined || (typeof value === "string" && value.trim() === "")) return dec("0");
  return tryDec(value);
}

export function calculateCarbonEquivalent(input: CarbonEquivalentInput): CarbonEquivalentOutput {
  const c = tryDec(input.c);
  const mn = tryDec(input.mn);
  const si = parseOptionalElement(input.si);
  const cr = parseOptionalElement(input.cr);
  const mo = parseOptionalElement(input.mo);
  const v = parseOptionalElement(input.v);
  const ni = parseOptionalElement(input.ni);
  const cu = parseOptionalElement(input.cu);
  const b = parseOptionalElement(input.b);

  if (!c || !mn || !si || !cr || !mo || !v || !ni || !cu || !b) {
    return { ok: false, error: "invalid-number" };
  }

  const elements = [c, mn, si, cr, mo, v, ni, cu, b];
  if (elements.some((el) => el.isNegative())) {
    return { ok: false, error: "negative-value" };
  }
  const total = elements.reduce((acc, el) => acc.plus(el), dec("0"));
  if (total.gt(100)) {
    return { ok: false, error: "exceeds-100" };
  }

  // CE_IIW = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15
  const ceIiw = c.plus(mn.div("6")).plus(cr.plus(mo).plus(v).div("5")).plus(ni.plus(cu).div("15"));

  // Pcm = C + Si/30 + (Mn + Cu + Cr)/20 + Ni/60 + Mo/15 + V/10 + 5×B
  const pcm = c
    .plus(si.div("30"))
    .plus(mn.plus(cu).plus(cr).div("20"))
    .plus(ni.div("60"))
    .plus(mo.div("15"))
    .plus(v.div("10"))
    .plus(b.times("5"));

  // AWS D1.1 Annex H / Ito-Bessyo Pcm applies only to low-carbon HSLA steels
  // within Cr <= 1.5% and Mo <= 0.6%. High-alloy Cr-Mo steels (e.g. P22, P91) are outside envelope.
  const outOfEnvelope = cr.gt("1.5") || mo.gt("0.6");
  const recommendedFormula: "pcm" | "ce-iiw" = !outOfEnvelope && c.lte("0.12") ? "pcm" : "ce-iiw";

  const weldabilityBand: WeldabilityBand = outOfEnvelope
    ? "difficult"
    : recommendedFormula === "pcm"
      ? pcm.lte("0.20")
        ? "excellent"
        : pcm.lte("0.25")
          ? "good"
          : pcm.lte("0.30")
            ? "moderate"
            : "difficult"
      : ceIiw.lte("0.35")
        ? "excellent"
        : ceIiw.lte("0.45")
          ? "good"
          : ceIiw.lte("0.55")
            ? "moderate"
            : "difficult";

  return {
    ok: true,
    ceIiw,
    ceIiwFormatted: formatEngineering(ceIiw, { decimalPlaces: 3, trimTrailingZeros: false }),
    pcm,
    pcmFormatted: formatEngineering(pcm, { decimalPlaces: 3, trimTrailingZeros: false }),
    recommendedFormula,
    outOfEnvelope,
    weldabilityBand,
  };
}
