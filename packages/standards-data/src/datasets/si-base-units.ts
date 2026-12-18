import { BilingualTextSchema, StandardReferenceSchema } from "@metra/engineering-core";
import { z } from "zod";
import { BIPM_SI_9TH } from "../references.js";
import { defineDataset } from "../registry.js";

export const STANDARD_REF = BIPM_SI_9TH;

export const SiBaseUnitItemSchema = z.object({
  id: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  dimension: z.string().trim().min(1),
  quantity: BilingualTextSchema,
  name: BilingualTextSchema,
  definingConstant: z.string().trim().min(1),
  standardRef: StandardReferenceSchema,
});

export type SiBaseUnitItem = z.infer<typeof SiBaseUnitItemSchema>;

export const siBaseUnitsDataset = defineDataset({
  id: "si-base-units",
  title: {
    fa: "هفت یکای پایه دستگاه بین‌المللی (SI)",
    en: "Seven SI Base Units",
  },
  description: {
    fa: "واحدهای پایه طول، جرم، زمان، جریان الکتریکی، دمای ترمودینامیکی، مقدار ماده و شدت روشنایی",
    en: "Base units for length, mass, time, electric current, thermodynamic temperature, amount of substance, and luminous intensity.",
  },
  moduleId: "converter",
  standardRef: STANDARD_REF,
  schemaVersion: "1.0.0",
  itemSchema: SiBaseUnitItemSchema,
  records: [
    {
      id: "meter",
      symbol: "m",
      dimension: "L",
      quantity: { fa: "طول", en: "Length" },
      name: { fa: "متر", en: "meter" },
      definingConstant: "c, Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "kilogram",
      symbol: "kg",
      dimension: "M",
      quantity: { fa: "جرم", en: "Mass" },
      name: { fa: "کیلوگرم", en: "kilogram" },
      definingConstant: "h, c, Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "second",
      symbol: "s",
      dimension: "T",
      quantity: { fa: "زمان", en: "Time" },
      name: { fa: "ثانیه", en: "second" },
      definingConstant: "Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "ampere",
      symbol: "A",
      dimension: "I",
      quantity: { fa: "جریان الکتریکی", en: "Electric current" },
      name: { fa: "آمپر", en: "ampere" },
      definingConstant: "e, Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "kelvin",
      symbol: "K",
      dimension: "Θ",
      quantity: { fa: "دمای ترمودینامیکی", en: "Thermodynamic temperature" },
      name: { fa: "کلوین", en: "kelvin" },
      definingConstant: "k, h, Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "mole",
      symbol: "mol",
      dimension: "N",
      quantity: { fa: "مقدار ماده", en: "Amount of substance" },
      name: { fa: "مول", en: "mole" },
      definingConstant: "N_A",
      standardRef: BIPM_SI_9TH,
    },
    {
      id: "candela",
      symbol: "cd",
      dimension: "J",
      quantity: { fa: "شدت روشنایی", en: "Luminous intensity" },
      name: { fa: "کاندلا", en: "candela" },
      definingConstant: "K_cd, h, Δν_Cs",
      standardRef: BIPM_SI_9TH,
    },
  ],
});
