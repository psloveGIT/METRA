import { z } from "zod";
import { defineStandardRef } from "../../standards.js";
import { BilingualTextSchema } from "../../types.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME Y14.5 / ISO 1101 / AWS D1.1 / ISO 2553 / ISO 9712 / ISO 261",
  edition: "2018 / 2017 / 2020 / 2019 / 2022 / 1998",
  publisher: "ASME",
  clause: "GD&T, Welding Symbols & Electrodes, NDT Methods, Tap Drills & Glossary",
  notes:
    "Zod schemas enforcing authoritative structure and pure string decimals for MOD-07 Reference Wiki datasets.",
  verifiedByTest: true,
});

const DecimalStringSchema = z
  .string()
  .trim()
  .regex(/^\d+(?:\.\d+)?$/, "Expected a positive pure decimal string");

export const WeldSymbolEntrySchema = z.object({
  id: z.string().trim().min(2),
  symbolKey: z.enum([
    "fillet",
    "square",
    "v-groove",
    "bevel",
    "u-groove",
    "j-groove",
    "plug",
    "seam",
    "spot",
    "surfacing",
    "backing",
    "field",
    "all-around",
    "flush",
  ]),
  category: z.enum(["elementary", "supplementary"]),
  name: BilingualTextSchema,
  awsNote: BilingualTextSchema,
  isoNote: BilingualTextSchema,
  typicalUse: BilingualTextSchema,
});
export type WeldSymbolEntry = z.infer<typeof WeldSymbolEntrySchema>;

export const FillerMetalEntrySchema = z.object({
  id: z.string().trim().min(2),
  code: z.string().trim().min(2),
  spec: z.string().trim().min(2),
  process: z.enum(["SMAW", "GTAW/GMAW", "GTAW"]),
  tensileKsi: DecimalStringSchema,
  tensileMpa: DecimalStringSchema,
  tensileIsTypical: z.boolean().optional(),
  positions: z.string().trim().min(2),
  coatingOrShield: BilingualTextSchema,
  polarity: z.string().trim().min(2),
  hydrogenNote: BilingualTextSchema,
  baseMetals: BilingualTextSchema,
});
export type FillerMetalEntry = z.infer<typeof FillerMetalEntrySchema>;

export const NdtMethodEntrySchema = z.object({
  id: z.string().trim().min(2),
  code: z.enum(["VT", "PT", "MT", "UT", "RT", "ET"]),
  name: BilingualTextSchema,
  detectionScope: BilingualTextSchema,
  materialCompatibility: BilingualTextSchema,
  advantages: BilingualTextSchema,
  limitations: BilingualTextSchema,
  safetyNote: BilingualTextSchema,
  standards: z.string().trim().min(2),
});
export type NdtMethodEntry = z.infer<typeof NdtMethodEntrySchema>;

export const Iso9712LevelSchema = z.object({
  id: z.string().trim().min(2),
  level: z.enum(["Level 1", "Level 2", "Level 3"]),
  title: BilingualTextSchema,
  responsibilities: BilingualTextSchema,
  limitations: BilingualTextSchema,
});
export type Iso9712LevelEntry = z.infer<typeof Iso9712LevelSchema>;

export const GdtCategorySchema = z.enum(["form", "profile", "orientation", "location", "runout"]);
export type GdtCategory = z.infer<typeof GdtCategorySchema>;

export const GdtCharacteristicSchema = z.object({
  id: z.string().trim().min(2),
  symbolKey: z.enum([
    "straightness",
    "flatness",
    "circularity",
    "cylindricity",
    "profile-line",
    "profile-surface",
    "angularity",
    "perpendicularity",
    "parallelism",
    "position",
    "concentricity",
    "symmetry",
    "circular-runout",
    "total-runout",
  ]),
  category: GdtCategorySchema,
  name: BilingualTextSchema,
  datumRequirement: z.enum(["never", "optional", "required"]),
  toleranceZone: BilingualTextSchema,
  standardNote: BilingualTextSchema,
  exampleUse: BilingualTextSchema,
});
export type GdtCharacteristicEntry = z.infer<typeof GdtCharacteristicSchema>;

export const GdtModifierSchema = z.object({
  id: z.string().trim().min(2),
  code: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  name: BilingualTextSchema,
  description: BilingualTextSchema,
});
export type GdtModifierEntry = z.infer<typeof GdtModifierSchema>;

export const TapDrillRowSchema = z.object({
  id: z.string().trim().min(2),
  designation: z.string().trim().min(2),
  system: z.enum(["metric", "unc"]),
  majorDiaMm: DecimalStringSchema,
  pitchOrTpi: z.string().trim().min(1),
  tapDrillMm: DecimalStringSchema,
  tapDrillNote: z.string().trim().min(1),
  clearanceCloseMm: DecimalStringSchema,
  clearanceMediumMm: DecimalStringSchema,
  clearanceFreeMm: DecimalStringSchema,
});
export type TapDrillRowEntry = z.infer<typeof TapDrillRowSchema>;

export const GlossaryEntrySchema = z.object({
  id: z.string().trim().min(2),
  term: z.string().trim().min(2),
  fullForm: BilingualTextSchema,
  discipline: z.enum([
    "general",
    "materials",
    "mechanical",
    "instrumentation",
    "electrical",
    "coatings",
    "welding-ndt",
  ]),
  definition: BilingualTextSchema,
});
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;
