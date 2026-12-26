import { z } from "zod";
import { defineStandardRef } from "../../standards.js";
import { BilingualTextSchema } from "../../types.js";

export const STANDARD_REF = defineStandardRef({
  standard:
    "TEMA 10th Ed. / API 520 / API 526 / API 610 / API 650 / ASME VIII Div. 1 / ISO 20816-3 / ISO 15 / ASME B30.9",
  edition: "2019 / 2020 / 2017 / 2021 / 2020 / 2023 / 2022 / 2017 / 2021",
  publisher: "TEMA",
  clause: "Process, Rotating, Static Pressure, Vibration, Bearing & Rigging Engineering Schemas",
  notes:
    "Zod schemas enforcing pure decimal-string numeric representation for MOD-09 Plant & Power Equipment datasets.",
  verifiedByTest: true,
});

export const DecimalStringSchema = z
  .string()
  .trim()
  .regex(/^-?\d+(?:\.\d+)?$/, "Expected a pure decimal string");

export const TemaPartSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Z]$/),
  category: z.enum(["front", "shell", "rear"]),
  title: BilingualTextSchema,
  removable: z.boolean(),
  notes: BilingualTextSchema,
});
export type TemaPartEntry = z.infer<typeof TemaPartSchema>;

export const TemaPresetSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[ABCND][EFGHJKX][LMNPSTUW]$/),
  title: BilingualTextSchema,
  application: BilingualTextSchema,
  removableBundle: z.boolean(),
  thermalExpansion: BilingualTextSchema,
  cleanability: BilingualTextSchema,
  notes: BilingualTextSchema,
});
export type TemaPresetEntry = z.infer<typeof TemaPresetSchema>;

export const TemaClassSchema = z.object({
  code: z.enum(["R", "C", "B"]),
  title: BilingualTextSchema,
  scope: BilingualTextSchema,
  typicalUse: BilingualTextSchema,
  notes: BilingualTextSchema,
});
export type TemaClassEntry = z.infer<typeof TemaClassSchema>;

export const TemaFoulingSchema = z.object({
  id: z.string().trim().min(2),
  fluid: BilingualTextSchema,
  category: z.enum(["water", "steam", "gas", "hydrocarbon", "chemical"]),
  rfSi: DecimalStringSchema,
  rfImp: DecimalStringSchema,
  notes: BilingualTextSchema,
});
export type TemaFoulingEntry = z.infer<typeof TemaFoulingSchema>;

export const Api526OrificeSchema = z.object({
  id: z.string().trim().min(2),
  letter: z
    .string()
    .trim()
    .regex(/^[DEFGHJKLMNPQRT]$/),
  areaIn2: DecimalStringSchema,
  areaMm2: DecimalStringSchema,
  typicalInletOutlet: z.string().trim().min(3),
  notes: BilingualTextSchema,
});
export type Api526OrificeEntry = z.infer<typeof Api526OrificeSchema>;

export const Api610PumpTypeSchema = z.object({
  id: z.string().trim().min(2),
  code: z
    .string()
    .trim()
    .regex(/^(OH[1-6]|BB[1-5]|VS[1-7])$/),
  family: z.enum(["OH", "BB", "VS"]),
  title: BilingualTextSchema,
  mounting: BilingualTextSchema,
  impellerArrangement: BilingualTextSchema,
  typicalService: BilingualTextSchema,
  notes: BilingualTextSchema,
});
export type Api610PumpTypeEntry = z.infer<typeof Api610PumpTypeSchema>;

export const Api650MaterialSchema = z.object({
  id: z.string().trim().min(2),
  grade: z.string().trim().min(2),
  sdMpa: DecimalStringSchema,
  stMpa: DecimalStringSchema,
  standard: z.string().trim().min(2),
  notes: BilingualTextSchema,
});
export type Api650MaterialEntry = z.infer<typeof Api650MaterialSchema>;

export const Api650MinPlateSchema = z.object({
  id: z.string().trim().min(2),
  diameterRangeM: z.string().trim().min(2),
  maxDiameterM: DecimalStringSchema.nullable(),
  minThicknessMm: DecimalStringSchema,
  notes: BilingualTextSchema,
});
export type Api650MinPlateEntry = z.infer<typeof Api650MinPlateSchema>;

export const AsmeJointEfficiencySchema = z.object({
  id: z.string().trim().min(2),
  code: z.string().trim().min(2),
  label: BilingualTextSchema,
  efficiency: DecimalStringSchema,
  description: BilingualTextSchema,
});
export type AsmeJointEfficiencyEntry = z.infer<typeof AsmeJointEfficiencySchema>;

export const AsmeVesselMaterialSchema = z.object({
  id: z.string().trim().min(2),
  grade: z.string().trim().min(2),
  allowableStressMpa: DecimalStringSchema,
  maxTempC: DecimalStringSchema,
  standard: z.string().trim().min(2),
  notes: BilingualTextSchema,
});
export type AsmeVesselMaterialEntry = z.infer<typeof AsmeVesselMaterialSchema>;

export const Iso20816ProfileSchema = z.object({
  id: z.string().trim().min(2),
  group: z.enum(["group1", "group2"]),
  foundation: z.enum(["rigid", "flexible"]),
  title: BilingualTextSchema,
  abLimitMmS: DecimalStringSchema,
  bcLimitMmS: DecimalStringSchema,
  cdLimitMmS: DecimalStringSchema,
  notes: BilingualTextSchema,
});
export type Iso20816ProfileEntry = z.infer<typeof Iso20816ProfileSchema>;

export const Iso15BearingSeriesSchema = z.object({
  id: z.string().trim().min(2),
  prefix: z.string().trim().min(1),
  bearingType: BilingualTextSchema,
  radialLoad: BilingualTextSchema,
  axialLoad: BilingualTextSchema,
  misalignment: BilingualTextSchema,
  typicalUse: BilingualTextSchema,
  notes: BilingualTextSchema,
});
export type Iso15BearingSeriesEntry = z.infer<typeof Iso15BearingSeriesSchema>;

export const AsmeB309SlingAngleSchema = z.object({
  id: z.string().trim().min(2),
  angleDeg: DecimalStringSchema,
  multiplier: DecimalStringSchema,
  capacityPct: DecimalStringSchema,
  tensionFactorLabel: z.string().trim().min(1),
  status: z.enum(["safe", "caution", "prohibited"]),
  notes: BilingualTextSchema,
});
export type AsmeB309SlingAngleEntry = z.infer<typeof AsmeB309SlingAngleSchema>;
