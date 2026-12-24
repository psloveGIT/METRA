import { z } from "zod";
import { type Decimal, dec, formatEngineering } from "../../math/decimal.js";
import { defineStandardRef, StandardReferenceSchema } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME B36.10M / B16.5 / ISO 286 / IAPWS-IF97",
  edition: "2022 / 2020 / 2010 / 2007",
  publisher: "ASME",
  clause: "Schema & Geometric Derivations",
  notes:
    "Zod schemas and pure Decimal.js pipe geometry derivations for METRA MOD-03 mechanical datasets.",
  verifiedByTest: true,
});

export const DecimalStringSchema = z
  .string()
  .regex(/^-?\d+(?:\.\d+)?$/, "Expected pure decimal string without scientific notation");

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  fa: z.string().min(1),
});

export const PIPE_SCHEDULE_KEYS = [
  "5S",
  "10S",
  "10",
  "20",
  "30",
  "STD",
  "40S",
  "40",
  "XS",
  "80S",
  "80",
  "100",
  "120",
  "140",
  "160",
  "XXS",
] as const;

export const PipeScheduleKeySchema = z.enum(PIPE_SCHEDULE_KEYS);
export type PipeScheduleKey = z.infer<typeof PipeScheduleKeySchema>;

export const PipeEntrySchema = z.object({
  id: z.string().min(1),
  nps: z.string().min(1),
  dn: z.number().int().positive(),
  odMm: DecimalStringSchema,
  odIn: DecimalStringSchema,
  schedulesMm: z.partialRecord(PipeScheduleKeySchema, DecimalStringSchema),
  standardRef: StandardReferenceSchema,
});
export type PipeEntry = z.infer<typeof PipeEntrySchema>;

export const TubeGaugeEntrySchema = z.object({
  gauge: z.number().int().positive(),
  bwgMm: DecimalStringSchema,
  bwgIn: DecimalStringSchema,
  swgMm: DecimalStringSchema,
  swgIn: DecimalStringSchema,
});
export type TubeGaugeEntry = z.infer<typeof TubeGaugeEntrySchema>;

export const FlangeClassSchema = z.union([
  z.literal(150),
  z.literal(300),
  z.literal(600),
  z.literal(900),
  z.literal(1500),
]);
export type FlangeClass = z.infer<typeof FlangeClassSchema>;

export const FlangeEntrySchema = z.object({
  id: z.string().min(1),
  nps: z.string().min(1),
  dn: z.number().int().positive(),
  pressureClass: FlangeClassSchema,
  odMm: DecimalStringSchema,
  bcdMm: DecimalStringSchema,
  rfDiameterMm: DecimalStringSchema,
  thicknessMm: DecimalStringSchema,
  boltCount: z.number().int().positive(),
  boltSizeIn: z.string().min(1),
  boltHoleMm: DecimalStringSchema,
});
export type FlangeEntry = z.infer<typeof FlangeEntrySchema>;

export const FittingEntrySchema = z.object({
  id: z.string().min(1),
  nps: z.string().min(1),
  dn: z.number().int().positive(),
  elbow90LrMm: DecimalStringSchema,
  elbow90SrMm: DecimalStringSchema.nullable(),
  elbow45LrMm: DecimalStringSchema,
  equalTeeCMm: DecimalStringSchema,
});
export type FittingEntry = z.infer<typeof FittingEntrySchema>;

export const GasketEntrySchema = z.object({
  id: z.string().min(1),
  nps: z.string().min(1),
  dn: z.number().int().positive(),
  pressureClass: z.union([z.literal(150), z.literal(300), z.literal(600)]),
  swCenteringRingOdMm: DecimalStringSchema,
  swSealingOdMm: DecimalStringSchema,
  swInnerRingIdMm: DecimalStringSchema,
  rfNonmetallicOdMm: DecimalStringSchema,
  rfNonmetallicIdMm: DecimalStringSchema,
});
export type GasketEntry = z.infer<typeof GasketEntrySchema>;

export const BranchOutletEntrySchema = z.object({
  id: z.string().min(1),
  type: z.enum(["Weldolet", "Sockolet", "Threadolet"]),
  endConnection: LocalizedTextSchema,
  classes: z.string().min(1),
  sizeRange: z.string().min(1),
  inspection: LocalizedTextSchema,
  application: LocalizedTextSchema,
});
export type BranchOutletEntry = z.infer<typeof BranchOutletEntrySchema>;

export const ValveStandardEntrySchema = z.object({
  id: z.string().min(1),
  standard: z.string().min(1),
  valveType: LocalizedTextSchema,
  sizeRange: z.string().min(1),
  pressureClasses: z.string().min(1),
  construction: LocalizedTextSchema,
  application: LocalizedTextSchema,
});
export type ValveStandardEntry = z.infer<typeof ValveStandardEntrySchema>;

export const Api598DurationRowSchema = z.object({
  sizeRange: LocalizedTextSchema,
  dnMin: z.number().int().nonnegative(),
  dnMax: z.number().int().positive().nullable(),
  shellSeconds: z.number().int().positive(),
  closureSeconds: z.number().int().positive(),
});
export type Api598DurationRow = z.infer<typeof Api598DurationRowSchema>;

export const Api598LeakageRowSchema = z.object({
  sizeRange: LocalizedTextSchema,
  dnMax: z.number().int().positive().nullable(),
  resilientLiquidDrops: z.number().int().nonnegative(),
  resilientGasBubbles: z.number().int().nonnegative(),
  metalLiquidDropsPerMin: z.string().min(1),
  metalGasBubblesPerMin: z.string().min(1),
});
export type Api598LeakageRow = z.infer<typeof Api598LeakageRowSchema>;

export const ProfileFamilySchema = z.enum(["IPE", "HEA", "HEB", "UNP"]);
export type ProfileFamily = z.infer<typeof ProfileFamilySchema>;

export const StructuralProfileSchema = z.object({
  id: z.string().min(1),
  designation: z.string().min(1),
  family: ProfileFamilySchema,
  hMm: DecimalStringSchema,
  bMm: DecimalStringSchema,
  twMm: DecimalStringSchema,
  tfMm: DecimalStringSchema,
  massKgPerM: DecimalStringSchema,
  areaCm2: DecimalStringSchema,
  iyCm4: DecimalStringSchema,
  wyCm3: DecimalStringSchema,
  iyRadiusCm: DecimalStringSchema,
  izCm4: DecimalStringSchema,
  wzCm3: DecimalStringSchema,
  notes: LocalizedTextSchema.optional(),
});
export type StructuralProfile = z.infer<typeof StructuralProfileSchema>;

export const MetricFastenerSchema = z.object({
  size: z.string().min(1),
  diameterMm: DecimalStringSchema,
  pitchMm: DecimalStringSchema,
  stressAreaMm2: DecimalStringSchema,
  acrossFlatsMm: DecimalStringSchema,
});
export type MetricFastener = z.infer<typeof MetricFastenerSchema>;

export const PropertyClassSpecSchema = z.object({
  propertyClass: z.enum(["4.8", "8.8", "10.9", "12.9"]),
  proofStressMpa: DecimalStringSchema,
  yieldStrengthMpa: DecimalStringSchema,
  tensileStrengthMpa: DecimalStringSchema,
  proofStressOver16Mpa: DecimalStringSchema.optional(),
  yieldOver16Mpa: DecimalStringSchema.optional(),
  utsOver16Mpa: DecimalStringSchema.optional(),
  note: LocalizedTextSchema,
});
export type PropertyClassSpec = z.infer<typeof PropertyClassSpecSchema>;

export const ImperialStudSchema = z.object({
  sizeIn: z.string().min(1),
  threadSeries: z.enum(["UNC", "8-UN"]),
  diameterMm: DecimalStringSchema,
  diameterIn: DecimalStringSchema,
  tpi: z.number().int().positive(),
  stressAreaMm2: DecimalStringSchema,
  stressAreaIn2: DecimalStringSchema,
});
export type ImperialStud = z.infer<typeof ImperialStudSchema>;

export const StudMaterialSpecSchema = z.object({
  grade: z.string().min(1),
  proofStressMpa: DecimalStringSchema,
  yieldStrengthMpa: DecimalStringSchema,
  tensileStrengthMpa: DecimalStringSchema,
  diameterNote: LocalizedTextSchema,
});
export type StudMaterialSpec = z.infer<typeof StudMaterialSpecSchema>;

export const SteamTableRowSchema = z.object({
  tempC: DecimalStringSchema,
  pressureBar: DecimalStringSchema,
  vfM3Kg: DecimalStringSchema,
  vgM3Kg: DecimalStringSchema,
  hfKjKg: DecimalStringSchema,
  hgKjKg: DecimalStringSchema,
  hfgKjKg: DecimalStringSchema,
  sfKjKgK: DecimalStringSchema,
  sgKjKgK: DecimalStringSchema,
});
export type SteamTableRow = z.infer<typeof SteamTableRowSchema>;

export interface PipeGeometry {
  readonly odMm: Decimal;
  readonly wallMm: Decimal;
  readonly idMm: Decimal;
  readonly steelAreaCm2: Decimal;
  readonly flowAreaCm2: Decimal;
  readonly carbonSteelMassKgPerM: Decimal;
  readonly waterMassKgPerM: Decimal;
  readonly idMmFormatted: string;
  readonly steelAreaCm2Formatted: string;
  readonly flowAreaCm2Formatted: string;
  readonly carbonSteelMassFormatted: string;
  readonly waterMassFormatted: string;
}

const PI_DEC = dec("-1").acos();

/**
 * Deterministic ASME B36.10M pipe geometry derivation using EngineeringDecimal.
 * Plain-end carbon steel mass uses the official ASME B36.10M metric formula:
 * m (kg/m) = 0.0246615 × t × (OD - t)
 */
export function derivePipeGeometry(odMmInput: string, wallMmInput: string): PipeGeometry {
  const odMm = dec(odMmInput);
  const wallMm = dec(wallMmInput);
  const idMm = odMm.minus(wallMm.times("2"));
  const quarterPi = PI_DEC.div("4");
  const steelAreaCm2 = quarterPi.times(odMm.pow(2).minus(idMm.pow(2))).div("100");
  const flowAreaCm2 = quarterPi.times(idMm.pow(2)).div("100");
  const carbonSteelMassKgPerM = dec("0.0246615").times(wallMm).times(odMm.minus(wallMm));
  const waterMassKgPerM = flowAreaCm2.div("10");

  return {
    odMm,
    wallMm,
    idMm,
    steelAreaCm2,
    flowAreaCm2,
    carbonSteelMassKgPerM,
    waterMassKgPerM,
    idMmFormatted: formatEngineering(idMm, { decimalPlaces: 2, trimTrailingZeros: false }),
    steelAreaCm2Formatted: formatEngineering(steelAreaCm2, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    flowAreaCm2Formatted: formatEngineering(flowAreaCm2, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    carbonSteelMassFormatted: formatEngineering(carbonSteelMassKgPerM, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    waterMassFormatted: formatEngineering(waterMassKgPerM, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}
