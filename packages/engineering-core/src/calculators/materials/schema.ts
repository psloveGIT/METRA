import { z } from "zod";
import { defineStandardRef, StandardReferenceSchema } from "../../standards.js";
import { BilingualTextSchema } from "../../types.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASTM A240 / ASTM E140",
  edition: "2023a / 2012b (R2019)",
  publisher: "ASTM",
  clause: "Material & Hardness Schemas",
  notes:
    "Zod schemas for metallic alloys, engineering polymers, elastomers, cross-standard equivalences, and ASTM E140 hardness conversions.",
  verifiedByTest: true,
});

const MATERIAL_DECIMAL_STRING_RE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

export const MaterialDecimalStringSchema = z
  .string()
  .trim()
  .regex(MATERIAL_DECIMAL_STRING_RE, "Expected a pure decimal string literal");

export const MaterialFamilySchema = z.enum([
  "carbon-alloy",
  "stainless-nickel",
  "non-ferrous",
  "polymers-elastomers",
]);

export type MaterialFamily = z.infer<typeof MaterialFamilySchema>;

export const MaterialEquivalentsSchema = z.object({
  astm: z.string().trim().min(1).optional(),
  uns: z.string().trim().min(1).optional(),
  enNumber: z.string().trim().min(1).optional(),
  enName: z.string().trim().min(1).optional(),
  din: z.string().trim().min(1).optional(),
  jis: z.string().trim().min(1).optional(),
  bs: z.string().trim().min(1).optional(),
  gost: z.string().trim().min(1).optional(),
  isiri: z.string().trim().min(1).optional(),
  iso: z.string().trim().min(1).optional(),
  api: z.string().trim().min(1).optional(),
});

export type MaterialEquivalents = z.infer<typeof MaterialEquivalentsSchema>;

export const MaterialChemistrySchema = z.object({
  c: z.string().trim().min(1).optional(),
  mn: z.string().trim().min(1).optional(),
  si: z.string().trim().min(1).optional(),
  cr: z.string().trim().min(1).optional(),
  ni: z.string().trim().min(1).optional(),
  mo: z.string().trim().min(1).optional(),
  n: z.string().trim().min(1).optional(),
  cu: z.string().trim().min(1).optional(),
  v: z.string().trim().min(1).optional(),
  w: z.string().trim().min(1).optional(),
  ti: z.string().trim().min(1).optional(),
  nb: z.string().trim().min(1).optional(),
  al: z.string().trim().min(1).optional(),
  fe: z.string().trim().min(1).optional(),
  other: z.string().trim().min(1).optional(),
});

export type MaterialChemistry = z.infer<typeof MaterialChemistrySchema>;

export const MaterialMechanicalSchema = z.object({
  minYieldMpa: MaterialDecimalStringSchema.optional(),
  minTensileMpa: MaterialDecimalStringSchema.optional(),
  tensileRangeMpa: z.string().trim().min(1).optional(),
  proofLoadMpa: MaterialDecimalStringSchema.optional(),
  elongationPct: MaterialDecimalStringSchema.optional(),
  hardnessDisplay: z.string().trim().min(1),
  elasticModulusGpa: MaterialDecimalStringSchema.optional(),
});

export type MaterialMechanical = z.infer<typeof MaterialMechanicalSchema>;

export const MaterialThermalSchema = z.object({
  densityGcm3: MaterialDecimalStringSchema,
  thermalConductivityWmK: MaterialDecimalStringSchema.optional(),
  minServiceTempC: MaterialDecimalStringSchema,
  maxServiceTempC: MaterialDecimalStringSchema,
});

export type MaterialThermal = z.infer<typeof MaterialThermalSchema>;

export const PrenPresetSchema = z.object({
  cr: MaterialDecimalStringSchema,
  mo: MaterialDecimalStringSchema,
  n: MaterialDecimalStringSchema,
  w: MaterialDecimalStringSchema.optional(),
});

export type PrenPreset = z.infer<typeof PrenPresetSchema>;

export const CarbonEquivalentPresetSchema = z.object({
  c: MaterialDecimalStringSchema,
  mn: MaterialDecimalStringSchema,
  si: MaterialDecimalStringSchema.optional(),
  cr: MaterialDecimalStringSchema.optional(),
  mo: MaterialDecimalStringSchema.optional(),
  v: MaterialDecimalStringSchema.optional(),
  ni: MaterialDecimalStringSchema.optional(),
  cu: MaterialDecimalStringSchema.optional(),
  b: MaterialDecimalStringSchema.optional(),
});

export type CarbonEquivalentPreset = z.infer<typeof CarbonEquivalentPresetSchema>;

export const MaterialGradeSchema = z.object({
  id: z.string().trim().min(2),
  family: MaterialFamilySchema,
  code: z.string().trim().min(2),
  specification: z.string().trim().min(2),
  name: BilingualTextSchema,
  subfamily: BilingualTextSchema,
  aliases: z.array(z.string().trim().min(1)).default([]),
  equivalents: MaterialEquivalentsSchema,
  chemistry: MaterialChemistrySchema.optional(),
  mechanical: MaterialMechanicalSchema,
  thermal: MaterialThermalSchema,
  naceSourService: BilingualTextSchema.optional(),
  chemicalSuitability: BilingualTextSchema.optional(),
  applications: BilingualTextSchema,
  prenPreset: PrenPresetSchema.optional(),
  cePreset: CarbonEquivalentPresetSchema.optional(),
  standardRef: StandardReferenceSchema,
});

export type MaterialGrade = z.infer<typeof MaterialGradeSchema>;

export const HardnessTableIdSchema = z.enum([
  "non-austenitic-hrc",
  "non-austenitic-hrb",
  "austenitic-stainless",
]);
export type HardnessTableId = z.infer<typeof HardnessTableIdSchema>;

export const HardnessScaleSchema = z.enum(["HRC", "HRB", "HBW", "HV"]);
export type HardnessScale = z.infer<typeof HardnessScaleSchema>;
