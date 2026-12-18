import { BilingualTextSchema, StandardReferenceSchema } from "@metra/engineering-core";
import { z } from "zod";
import { NIST_SP_811 } from "../references.js";
import { defineDataset } from "../registry.js";

export const STANDARD_REF = NIST_SP_811;

export const ReferenceUnitFactorItemSchema = z.object({
  id: z.string().trim().min(1),
  quantity: BilingualTextSchema,
  fromName: BilingualTextSchema,
  fromSymbol: z.string().trim().min(1),
  toSymbol: z.string().trim().min(1),
  factor: z.string().trim().min(1),
  exact: z.boolean(),
  standardRef: StandardReferenceSchema,
});

export type ReferenceUnitFactorItem = z.infer<typeof ReferenceUnitFactorItemSchema>;

export const referenceUnitFactorsDataset = defineDataset({
  id: "reference-unit-factors",
  title: {
    fa: "ضرایب تبدیل دقیق مرجع (NIST SP 811)",
    en: "Exact Reference Conversion Factors (NIST SP 811)",
  },
  description: {
    fa: "ضرایب تبدیل دقیق تعریف‌شده برای طول، جرم، فشار و حجم بدون خطای ممیز شناور",
    en: "Exact defined conversion multipliers for length, mass, pressure, and volume.",
  },
  moduleId: "converter",
  standardRef: STANDARD_REF,
  schemaVersion: "1.0.0",
  itemSchema: ReferenceUnitFactorItemSchema,
  records: [
    {
      id: "in-to-m",
      quantity: { fa: "طول", en: "Length" },
      fromName: { fa: "اینچ", en: "inch" },
      fromSymbol: "in",
      toSymbol: "m",
      factor: "0.0254",
      exact: true,
      standardRef: NIST_SP_811,
    },
    {
      id: "ft-to-m",
      quantity: { fa: "طول", en: "Length" },
      fromName: { fa: "فوت", en: "foot" },
      fromSymbol: "ft",
      toSymbol: "m",
      factor: "0.3048",
      exact: true,
      standardRef: NIST_SP_811,
    },
    {
      id: "lb-to-kg",
      quantity: { fa: "جرم", en: "Mass" },
      fromName: { fa: "پوند", en: "pound (avoirdupois)" },
      fromSymbol: "lb",
      toSymbol: "kg",
      factor: "0.45359237",
      exact: true,
      standardRef: NIST_SP_811,
    },
    {
      id: "atm-to-pa",
      quantity: { fa: "فشار", en: "Pressure" },
      fromName: { fa: "اتمسفر استاندارد", en: "standard atmosphere" },
      fromSymbol: "atm",
      toSymbol: "Pa",
      factor: "101325",
      exact: true,
      standardRef: NIST_SP_811,
    },
    {
      id: "bar-to-pa",
      quantity: { fa: "فشار", en: "Pressure" },
      fromName: { fa: "بار", en: "bar" },
      fromSymbol: "bar",
      toSymbol: "Pa",
      factor: "100000",
      exact: true,
      standardRef: NIST_SP_811,
    },
    {
      id: "liter-to-m3",
      quantity: { fa: "حجم", en: "Volume" },
      fromName: { fa: "لیتر", en: "liter" },
      fromSymbol: "L",
      toSymbol: "m³",
      factor: "0.001",
      exact: true,
      standardRef: NIST_SP_811,
    },
  ],
});
