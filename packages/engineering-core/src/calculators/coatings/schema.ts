import { z } from "zod";
import { defineStandardRef } from "../../standards.js";
import { BilingualTextSchema } from "../../types.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 2808 / ISO 12944 / RAL gGmbH / ASTM G82 / ASME A13.1",
  edition: "2019 / 2018 / Classic / 2021 / 2020",
  publisher: "ISO",
  clause: "Protective Coatings, Surface Preparation, RAL Colors, Galvanic Series & Pipe Marking",
  notes:
    "Zod schemas enforcing pure decimal-string numeric representation for MOD-06 Coatings & Corrosion datasets.",
  verifiedByTest: true,
});

const DecimalStringSchema = z
  .string()
  .trim()
  .regex(/^-?\d+(?:\.\d+)?$/, "Expected a pure decimal string");

export const RalSeriesSchema = z.enum([
  "1xxx",
  "2xxx",
  "3xxx",
  "4xxx",
  "5xxx",
  "6xxx",
  "7xxx",
  "8xxx",
  "9xxx",
]);
export type RalSeries = z.infer<typeof RalSeriesSchema>;

export const RalColorSchema = z.object({
  id: z.string().trim().min(2),
  code: z
    .string()
    .trim()
    .regex(/^RAL \d{4}$/),
  series: RalSeriesSchema,
  name: BilingualTextSchema,
  hex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/),
  rgb: z
    .string()
    .trim()
    .regex(/^\d{1,3}, \d{1,3}, \d{1,3}$/),
  lrvPct: DecimalStringSchema,
  usage: BilingualTextSchema,
});
export type RalColorEntry = z.infer<typeof RalColorSchema>;

export const SurfacePrepGradeSchema = z.object({
  id: z.string().trim().min(2),
  iso8501: z.string().trim().min(2),
  iso8501Label: BilingualTextSchema.optional(),
  sspc: z.string().trim().min(2),
  nace: z.string().trim().min(1),
  title: BilingualTextSchema,
  profileRzUm: z.string().trim().min(1),
  profileRzLabel: BilingualTextSchema.optional(),
  description: BilingualTextSchema,
  typicalCoatings: BilingualTextSchema,
});
export type SurfacePrepGrade = z.infer<typeof SurfacePrepGradeSchema>;

export const CorrosivityCategorySchema = z.object({
  id: z.string().trim().min(2),
  code: z.string().trim().min(2),
  environmentType: z.enum(["atmospheric", "immersion"]),
  level: BilingualTextSchema,
  steelLossUmYr: z.string().trim().min(1),
  massLossGm2Yr: z.string().trim().min(1),
  environments: BilingualTextSchema,
});
export type CorrosivityCategory = z.infer<typeof CorrosivityCategorySchema>;

export const CoatingSystemSchema = z.object({
  id: z.string().trim().min(2),
  code: z.string().trim().min(2),
  corrosivity: z.string().trim().min(2),
  durability: z.enum(["M", "H", "VH"]),
  surfacePrep: z.string().trim().min(2),
  coatsCount: z.string().trim().regex(/^\d+$/),
  ndftUm: DecimalStringSchema,
  primer: BilingualTextSchema,
  intermediate: BilingualTextSchema,
  topcoat: BilingualTextSchema,
  notes: BilingualTextSchema,
});
export type CoatingSystemEntry = z.infer<typeof CoatingSystemSchema>;

export const GalvanicEntrySchema = z.object({
  id: z.string().trim().min(2),
  alloy: BilingualTextSchema,
  code: z.string().trim().min(1),
  minVSce: DecimalStringSchema,
  maxVSce: DecimalStringSchema,
  midVSce: DecimalStringSchema,
  state: z.enum(["active", "passive"]).optional(),
  notes: BilingualTextSchema,
});
export type GalvanicEntry = z.infer<typeof GalvanicEntrySchema>;

export const PreservationClassSchema = z.object({
  id: z.string().trim().min(2),
  classCode: z.enum(["A", "B", "C", "D"]),
  title: BilingualTextSchema,
  storageConditions: BilingualTextSchema,
  rhLimit: z.string().trim().min(1),
  tempRange: z.string().trim().min(1),
  methods: BilingualTextSchema,
  inspectionInterval: BilingualTextSchema,
  equipmentExamples: BilingualTextSchema,
});
export type PreservationClassEntry = z.infer<typeof PreservationClassSchema>;

export const AsmePipeMarkingSchema = z.object({
  id: z.string().trim().min(2),
  fluidClass: BilingualTextSchema,
  bgHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/),
  textHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/),
  colorName: BilingualTextSchema,
  examples: BilingualTextSchema,
});
export type AsmePipeMarkingEntry = z.infer<typeof AsmePipeMarkingSchema>;

export const AsmePipeLabelSizeSchema = z.object({
  id: z.string().trim().min(2),
  odRangeMm: z.string().trim().min(1),
  odRangeIn: z.string().trim().min(1),
  colorFieldMm: z.string().trim().min(1),
  letterHeightMm: z.string().trim().min(1),
});
export type AsmePipeLabelSizeEntry = z.infer<typeof AsmePipeLabelSizeSchema>;

export const DinPipeMarkingSchema = z.object({
  id: z.string().trim().min(2),
  groupCode: z.string().trim().min(1),
  fluidGroup: BilingualTextSchema,
  ralCode: z
    .string()
    .trim()
    .regex(/^RAL \d{4}$/),
  bgHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/),
  textHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/),
  accentRalCode: z
    .string()
    .trim()
    .regex(/^RAL \d{4}$/)
    .optional(),
  accentHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-F]{6}$/)
    .optional(),
  notes: BilingualTextSchema,
});
export type DinPipeMarkingEntry = z.infer<typeof DinPipeMarkingSchema>;
