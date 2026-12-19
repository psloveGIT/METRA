import { z } from "zod";
import type { Decimal } from "../math/decimal.js";
import { dec } from "../math/decimal.js";
import { defineStandardRef, StandardReferenceSchema } from "../standards.js";
import { BilingualTextSchema } from "../types.js";

export const STANDARD_REF = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B",
  notes:
    "Deterministic unit conversion engine schemas and rational factor validation using 40-digit Decimal arithmetic.",
  verifiedByTest: true,
});

const DECIMAL_STRING_RE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const POSITIVE_DECIMAL_STRING_RE = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export const DecimalStringSchema = z
  .string()
  .trim()
  .regex(DECIMAL_STRING_RE, "Expected a decimal string literal");

export const PositiveDecimalStringSchema = z
  .string()
  .trim()
  .regex(POSITIVE_DECIMAL_STRING_RE, "Expected a positive decimal string literal")
  .refine((s) => !dec(s).isZero(), "Factor component must be non-zero");

export const UnitFactorSchema = z.object({
  num: PositiveDecimalStringSchema,
  den: PositiveDecimalStringSchema.optional(),
  piPow: z.enum(["-1", "1"]).optional(),
});

export type UnitFactor = z.infer<typeof UnitFactorSchema>;

export const UnitDefinitionSchema = z.object({
  id: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  name: BilingualTextSchema,
  factor: UnitFactorSchema,
  offsetBefore: DecimalStringSchema.optional(),
  aliases: z.array(z.string().trim().min(1)).default([]),
  exact: z.boolean().default(true),
  referenceCondition: BilingualTextSchema.optional(),
  standardRef: StandardReferenceSchema.optional(),
});

export type UnitDefinition = z.infer<typeof UnitDefinitionSchema>;

export const QuantityGroupSchema = z.enum([
  "general",
  "mechanical",
  "fluid",
  "thermal",
  "kinematics",
]);

export type QuantityGroup = z.infer<typeof QuantityGroupSchema>;

export const QuantityDefinitionSchema = z
  .object({
    id: z.string().trim().min(1),
    group: QuantityGroupSchema,
    name: BilingualTextSchema,
    baseUnitId: z.string().trim().min(1),
    defaultFromId: z.string().trim().min(1),
    defaultToId: z.string().trim().min(1),
    supportsDelta: z.boolean().default(false),
    standardRef: StandardReferenceSchema,
    units: z.array(UnitDefinitionSchema).min(2),
  })
  .superRefine((qty, ctx) => {
    const seen = new Set<string>();
    for (let i = 0; i < qty.units.length; i++) {
      const unit = qty.units[i];
      if (!unit) continue;
      if (seen.has(unit.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["units", i, "id"],
          message: `Duplicate unit id "${unit.id}" in quantity "${qty.id}"`,
        });
      }
      seen.add(unit.id);
    }

    if (!seen.has(qty.baseUnitId)) {
      ctx.addIssue({
        code: "custom",
        path: ["baseUnitId"],
        message: `baseUnitId "${qty.baseUnitId}" not found in quantity "${qty.id}"`,
      });
    }
    if (!seen.has(qty.defaultFromId)) {
      ctx.addIssue({
        code: "custom",
        path: ["defaultFromId"],
        message: `defaultFromId "${qty.defaultFromId}" not found in quantity "${qty.id}"`,
      });
    }
    if (!seen.has(qty.defaultToId)) {
      ctx.addIssue({
        code: "custom",
        path: ["defaultToId"],
        message: `defaultToId "${qty.defaultToId}" not found in quantity "${qty.id}"`,
      });
    }
  });

export type QuantityDefinition = z.infer<typeof QuantityDefinitionSchema>;

export type ConversionMode = "linear" | "absolute" | "delta";
export type ConversionNotation = "auto" | "fixed" | "scientific";
export type SigFigsSetting = 2 | 3 | 4 | 5 | 6 | 7 | 8 | "full";

export interface FormatConversionOptions {
  readonly sigFigs?: SigFigsSetting;
  readonly notation?: ConversionNotation;
}

export interface ConvertOptions extends FormatConversionOptions {
  readonly mode?: ConversionMode;
}

export interface ConversionResult {
  readonly value: Decimal;
  readonly formatted: string;
  readonly quantity: QuantityDefinition;
  readonly fromUnit: UnitDefinition;
  readonly toUnit: UnitDefinition;
  readonly mode: ConversionMode;
  readonly belowAbsoluteZero: boolean;
}

export interface MatrixConversionRow {
  readonly unit: UnitDefinition;
  readonly value: Decimal;
  readonly formatted: string;
  readonly isSource: boolean;
}

export interface UnitAliasTarget {
  readonly quantity: QuantityDefinition;
  readonly unit: UnitDefinition;
  readonly quantityIndex: number;
  readonly canonicalAlias: string;
}

export interface UnitRegistry {
  readonly quantities: readonly QuantityDefinition[];
  getQuantity(id: string): QuantityDefinition | undefined;
  getUnit(quantityId: string, unitId: string): UnitDefinition | undefined;
  readonly exactAliases: ReadonlyMap<string, readonly UnitAliasTarget[]>;
  readonly lowerAliases: ReadonlyMap<string, readonly UnitAliasTarget[]>;
}

export interface ParsedConversion {
  readonly rawValue: string;
  readonly normalizedValue: string;
  readonly quantity: QuantityDefinition;
  readonly fromUnit: UnitDefinition;
  readonly toUnit: UnitDefinition;
  readonly mode: ConversionMode;
}

export interface QuickConversionResult extends ParsedConversion {
  readonly value: Decimal;
  readonly formatted: string;
  readonly belowAbsoluteZero: boolean;
}
