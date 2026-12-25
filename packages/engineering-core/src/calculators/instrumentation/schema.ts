import { z } from "zod";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60751 / NIST ITS-90 / IEC 60529 / IEC 60079 / ISA-5.1",
  edition: "2022 / 1993 / 2013 / 2020 / 2009",
  publisher: "IEC",
  clause: "MOD-04 Instrumentation Data Contracts",
  notes:
    "Zod schemas for RTD, thermocouple, enclosure protection, hazardous-area, ISA-5.1, KKS, and SIL datasets.",
  verifiedByTest: true,
});

export const DecimalStringSchema = z.string().regex(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/);

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  fa: z.string().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const RtdTypeSchema = z.enum(["PT100", "PT500", "PT1000"]);
export type RtdType = z.infer<typeof RtdTypeSchema>;

export const RtdToleranceClassSchema = z.enum(["AA", "A", "B", "C"]);
export type RtdToleranceClass = z.infer<typeof RtdToleranceClassSchema>;

export const RtdClassSpecSchema = z.object({
  classId: RtdToleranceClassSchema,
  label: z.string().min(1),
  baseC: DecimalStringSchema,
  slopePerC: DecimalStringSchema,
  wireWoundRange: LocalizedTextSchema,
  thinFilmRange: LocalizedTextSchema,
  wireWoundMinC: DecimalStringSchema,
  wireWoundMaxC: DecimalStringSchema,
  thinFilmMinC: DecimalStringSchema,
  thinFilmMaxC: DecimalStringSchema,
});
export type RtdClassSpec = z.infer<typeof RtdClassSpecSchema>;

export const RtdReferenceRowSchema = z.object({
  tempC: DecimalStringSchema,
  pt100Ohm: DecimalStringSchema,
  pt500Ohm: DecimalStringSchema,
  pt1000Ohm: DecimalStringSchema,
});
export type RtdReferenceRow = z.infer<typeof RtdReferenceRowSchema>;

export const ThermocoupleTypeSchema = z.enum(["K", "J", "T", "E", "N", "S", "R", "B"]);
export type ThermocoupleType = z.infer<typeof ThermocoupleTypeSchema>;

export const ThermocoupleRangePolySchema = z.object({
  minC: DecimalStringSchema,
  maxC: DecimalStringSchema,
  coeffs: z.array(DecimalStringSchema).min(2),
});
export type ThermocoupleRangePoly = z.infer<typeof ThermocoupleRangePolySchema>;

export const ThermocoupleColorSchemeSchema = z.object({
  jacketName: LocalizedTextSchema,
  jacketHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  posName: LocalizedTextSchema,
  posHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  negName: LocalizedTextSchema,
  negHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});
export type ThermocoupleColorScheme = z.infer<typeof ThermocoupleColorSchemeSchema>;

export const ThermocoupleSpecSchema = z.object({
  type: ThermocoupleTypeSchema,
  name: LocalizedTextSchema,
  positiveLeg: LocalizedTextSchema,
  negativeLeg: LocalizedTextSchema,
  minC: DecimalStringSchema,
  maxC: DecimalStringSchema,
  minMv: DecimalStringSchema,
  maxMv: DecimalStringSchema,
  sensitivityNote: LocalizedTextSchema,
  toleranceClass1: LocalizedTextSchema,
  toleranceClass2: LocalizedTextSchema,
  iecColor: ThermocoupleColorSchemeSchema,
  ansiColor: ThermocoupleColorSchemeSchema,
  ranges: z.array(ThermocoupleRangePolySchema).min(1),
  exponential: z
    .object({
      a0: DecimalStringSchema,
      a1: DecimalStringSchema,
      a2: DecimalStringSchema,
    })
    .optional(),
});
export type ThermocoupleSpec = z.infer<typeof ThermocoupleSpecSchema>;

export const IpDigitSpecSchema = z.object({
  code: z.string().min(1),
  title: LocalizedTextSchema,
  description: LocalizedTextSchema,
});
export type IpDigitSpec = z.infer<typeof IpDigitSpecSchema>;

export const IkRatingSpecSchema = z.object({
  code: z.string().min(1),
  energyJ: DecimalStringSchema,
  strikerMassKg: DecimalStringSchema,
  dropHeightMm: DecimalStringSchema,
  description: LocalizedTextSchema,
});
export type IkRatingSpec = z.infer<typeof IkRatingSpecSchema>;

export const NemaIpCrossRefSchema = z.object({
  nemaType: z.string().min(1),
  approxIp: z.string().min(1),
  environment: LocalizedTextSchema,
  protectionSummary: LocalizedTextSchema,
});
export type NemaIpCrossRef = z.infer<typeof NemaIpCrossRefSchema>;

export const AtexCategorySpecSchema = z.object({
  atexCategory: z.string().min(1),
  epl: z.string().min(1),
  zone: z.string().min(1),
  medium: z.enum(["gas", "dust"]),
  protectionLevel: LocalizedTextSchema,
});
export type AtexCategorySpec = z.infer<typeof AtexCategorySpecSchema>;

export const AtexProtectionSpecSchema = z.object({
  code: z.string().min(1),
  standard: z.string().min(1),
  title: LocalizedTextSchema,
  principle: LocalizedTextSchema,
  typicalZones: z.string().min(1),
});
export type AtexProtectionSpec = z.infer<typeof AtexProtectionSpecSchema>;

export const AtexGasGroupSpecSchema = z.object({
  group: z.string().min(1),
  medium: z.enum(["gas", "dust"]),
  substances: LocalizedTextSchema,
  notes: LocalizedTextSchema,
});
export type AtexGasGroupSpec = z.infer<typeof AtexGasGroupSpecSchema>;

export const AtexTempClassSpecSchema = z.object({
  tempClass: z.string().min(1),
  maxSurfaceC: DecimalStringSchema,
  exampleGas: LocalizedTextSchema,
});
export type AtexTempClassSpec = z.infer<typeof AtexTempClassSpecSchema>;

export const IsaLetterSpecSchema = z.object({
  letter: z.string().length(1),
  firstMeaning: LocalizedTextSchema,
  firstModifier: LocalizedTextSchema.optional(),
  readoutFunction: LocalizedTextSchema.optional(),
  outputFunction: LocalizedTextSchema.optional(),
  succeedingModifier: LocalizedTextSchema.optional(),
});
export type IsaLetterSpec = z.infer<typeof IsaLetterSpecSchema>;

export const KksSystemSpecSchema = z.object({
  code: z.string().min(2),
  title: LocalizedTextSchema,
  area: LocalizedTextSchema,
});
export type KksSystemSpec = z.infer<typeof KksSystemSpecSchema>;

export const KksEquipmentSpecSchema = z.object({
  code: z.string().min(2),
  title: LocalizedTextSchema,
  category: z.enum(["mechanical", "measurement", "electrical", "safety"]),
});
export type KksEquipmentSpec = z.infer<typeof KksEquipmentSpecSchema>;

export const SilLevelSpecSchema = z.object({
  sil: z.enum(["SIL 1", "SIL 2", "SIL 3", "SIL 4"]),
  pfdAvgRange: z.string().min(1),
  rrfRange: z.string().min(1),
  pfhRange: z.string().min(1),
  availabilityPct: z.string().min(1),
  architectureNote: LocalizedTextSchema,
});
export type SilLevelSpec = z.infer<typeof SilLevelSpecSchema>;
