import { z } from "zod";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60364-5-52 / IEC 60228 / IEC 60034-1 / IEC 60076-1 / IEC 60062",
  edition: "2009 / 2004 / 2022 / 2011 / 2016",
  publisher: "IEC",
  clause: "MOD-05 Electrical & Power Data Contracts",
  notes:
    "Zod schemas for IEC/ISIRI/NEC cable sizing, motors, transformer vector groups, earthing, cable glands, and IEC 60062 resistors.",
  verifiedByTest: true,
});

export const DecimalStringSchema = z.string().regex(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/);

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  fa: z.string().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const InstallationMethodSchema = z.enum(["B1", "B2", "C", "D1", "E"]);
export type InstallationMethod = z.infer<typeof InstallationMethodSchema>;

export const InsulationTypeSchema = z.enum(["PVC", "XLPE"]);
export type InsulationType = z.infer<typeof InsulationTypeSchema>;

export const ConductorMaterialSchema = z.enum(["cu", "al"]);
export type ConductorMaterial = z.infer<typeof ConductorMaterialSchema>;

const AmpacitySetSchema = z.object({
  B1: DecimalStringSchema,
  B2: DecimalStringSchema,
  C: DecimalStringSchema,
  D1: DecimalStringSchema,
  E: DecimalStringSchema,
});

export const CableSizeEntrySchema = z.object({
  sizeMm2: DecimalStringSchema,
  cuR20OhmKm: DecimalStringSchema,
  alR20OhmKm: DecimalStringSchema.nullable(),
  reactanceOhmKm: DecimalStringSchema,
  cuPvc2: AmpacitySetSchema,
  cuPvc3: AmpacitySetSchema,
  cuXlpe2: AmpacitySetSchema,
  cuXlpe3: AmpacitySetSchema,
  alPvc2: AmpacitySetSchema.nullable(),
  alPvc3: AmpacitySetSchema.nullable(),
  alXlpe2: AmpacitySetSchema.nullable(),
  alXlpe3: AmpacitySetSchema.nullable(),
  singleCoreOnlyNote: z.boolean().optional(),
});
export type CableSizeEntry = z.infer<typeof CableSizeEntrySchema>;

export const TempCorrectionRowSchema = z.object({
  tempC: z.number().int(),
  pvcFactor: DecimalStringSchema,
  xlpeFactor: DecimalStringSchema,
});
export type TempCorrectionRow = z.infer<typeof TempCorrectionRowSchema>;

export const GroupingFactorRowSchema = z.object({
  circuits: z.number().int().positive(),
  bunchedFactor: DecimalStringSchema,
  trayFactor: DecimalStringSchema,
  buriedFactor: DecimalStringSchema,
});
export type GroupingFactorRow = z.infer<typeof GroupingFactorRowSchema>;

export const IsiriCableCrossRefSchema = z.object({
  id: z.string().min(1),
  dinCode: z.string().min(1),
  isiriStd: z.string().min(1),
  iecStd: z.string().min(1),
  voltageRating: z.string().min(1),
  construction: LocalizedTextSchema,
  application: LocalizedTextSchema,
});
export type IsiriCableCrossRef = z.infer<typeof IsiriCableCrossRefSchema>;

export const NecAmpacityRowSchema = z.object({
  sizeAwg: z.string().min(1),
  areaMm2: DecimalStringSchema,
  cu60A: DecimalStringSchema,
  cu75A: DecimalStringSchema,
  cu90A: DecimalStringSchema,
  al60A: DecimalStringSchema.nullable(),
  al75A: DecimalStringSchema.nullable(),
  al90A: DecimalStringSchema.nullable(),
});
export type NecAmpacityRow = z.infer<typeof NecAmpacityRowSchema>;

export const ConduitFillRuleSchema = z.object({
  conductors: LocalizedTextSchema,
  maxFillPct: z.number().int().positive(),
  note: LocalizedTextSchema,
});
export type ConduitFillRule = z.infer<typeof ConduitFillRuleSchema>;

export const MotorFlaRowSchema = z.object({
  id: z.string().min(1),
  powerKw: DecimalStringSchema,
  frameSize: z.string().min(1),
  efficiencyPct: DecimalStringSchema,
  powerFactor: DecimalStringSchema,
  flc400VA: DecimalStringSchema,
});
export type MotorFlaRow = z.infer<typeof MotorFlaRowSchema>;

export const TransformerVectorGroupSchema = z.object({
  code: z.string().min(1),
  hvConnection: LocalizedTextSchema,
  lvConnection: LocalizedTextSchema,
  clockNumber: z.number().int().min(0).max(11),
  phaseShiftDeg: z.number().int().min(0).max(330),
  parallelGroup: z.enum(["I", "II", "III", "IV"]),
  neutralAvailable: z.boolean(),
  application: LocalizedTextSchema,
});
export type TransformerVectorGroup = z.infer<typeof TransformerVectorGroupSchema>;

export const EarthingKFactorSchema = z.object({
  id: z.string().min(1),
  label: LocalizedTextSchema,
  material: z.enum(["cu", "al", "steel"]),
  kFactor: DecimalStringSchema,
  installation: LocalizedTextSchema,
});
export type EarthingKFactor = z.infer<typeof EarthingKFactorSchema>;

export const CableGlandRowSchema = z.object({
  id: z.string().min(1),
  standard: z.enum(["EN 62444 (Metric)", "DIN 40430 (PG)"]),
  thread: z.string().min(1),
  outerDiaMm: DecimalStringSchema,
  pitchMm: DecimalStringSchema,
  clearanceHoleMm: DecimalStringSchema,
  wrenchAfMm: DecimalStringSchema,
  cableOdRangeMm: z.string().min(1),
});
export type CableGlandRow = z.infer<typeof CableGlandRowSchema>;

export const ResistorColorIdSchema = z.enum([
  "black",
  "brown",
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "violet",
  "grey",
  "white",
  "gold",
  "silver",
  "none",
]);
export type ResistorColorId = z.infer<typeof ResistorColorIdSchema>;

export const ResistorBandColorSchema = z.object({
  id: ResistorColorIdSchema,
  name: LocalizedTextSchema,
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  textHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  digit: z.number().int().min(0).max(9).nullable(),
  multiplier: DecimalStringSchema.nullable(),
  tolerancePct: DecimalStringSchema.nullable(),
  tcrPpmK: z.number().int().positive().nullable(),
});
export type ResistorBandColor = z.infer<typeof ResistorBandColorSchema>;

export const Eia96EntrySchema = z.object({
  code: z.string().length(2),
  value: DecimalStringSchema,
});
export type Eia96Entry = z.infer<typeof Eia96EntrySchema>;
