import { defineStandardRef } from "@metra/engineering-core";
import {
  CableGlandRowSchema,
  CableSizeEntrySchema,
  ConduitFillRuleSchema,
  EarthingKFactorSchema,
  Eia96EntrySchema,
  GroupingFactorRowSchema,
  IsiriCableCrossRefSchema,
  MotorFlaRowSchema,
  NecAmpacityRowSchema,
  ResistorBandColorSchema,
  type ResistorColorId,
  TempCorrectionRowSchema,
  TransformerVectorGroupSchema,
} from "@metra/engineering-core/electrical";
import { z } from "zod";
import {
  AIR_TEMP_CORRECTION,
  STANDARD_REF as CABLE_REF,
  DIN_CABLE_REF,
  GROUND_TEMP_CORRECTION,
  GROUPING_FACTORS,
  IEC_CABLE_CONST_REF,
  IEC_CABLE_SIZES,
  ISIRI_CABLE_CROSS_REF,
  ISIRI_CABLE_REF,
  NEC_AMPACITY_310_16,
  NEC_CABLE_REF,
  NEC_CONDUIT_FILL,
} from "./cables-iec-isiri-nec.js";
import {
  CABLE_GLANDS,
  EARTHING_K_FACTORS,
  GLAND_METRIC_REF,
  GLAND_PG_REF,
  GLAND_REF,
  IEC_MOTORS_400V,
  MOTOR_REF,
  STANDARD_REF as POWER_REF,
  TRANSFORMER_REF,
  TRANSFORMER_VECTOR_GROUPS,
} from "./motors-transformers-earthing.js";
import {
  EIA96_REF,
  EIA96_TABLE,
  RESISTOR_COLORS,
  STANDARD_REF as RESISTOR_REF,
} from "./resistors-iec60062.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60364-5-52 / IEC 60228 / IEC 60034-1 / IEC 60076-1 / IEC 60062 / NFPA 70",
  edition: "2009 / 2004 / 2022 / 2011 / 2016 / 2023",
  publisher: "IEC",
  clause: "MOD-05 Lazy Electrical Catalog",
  notes:
    "Aggregated Zod-validated lazy-loaded electrical cable, ISIRI, NEC, motor, transformer, earthing, cable gland, and resistor datasets.",
  verifiedByTest: true,
});

export const VALIDATED_IEC_CABLES = z.array(CableSizeEntrySchema).parse(IEC_CABLE_SIZES);
export const VALIDATED_AIR_TEMP = z.array(TempCorrectionRowSchema).parse(AIR_TEMP_CORRECTION);
export const VALIDATED_GROUND_TEMP = z.array(TempCorrectionRowSchema).parse(GROUND_TEMP_CORRECTION);
export const VALIDATED_GROUPING = z.array(GroupingFactorRowSchema).parse(GROUPING_FACTORS);
export const VALIDATED_ISIRI_CABLES = z
  .array(IsiriCableCrossRefSchema)
  .parse(ISIRI_CABLE_CROSS_REF);
export const VALIDATED_NEC_AMPACITY = z.array(NecAmpacityRowSchema).parse(NEC_AMPACITY_310_16);
export const VALIDATED_CONDUIT_FILL = z.array(ConduitFillRuleSchema).parse(NEC_CONDUIT_FILL);
export const VALIDATED_MOTORS = z.array(MotorFlaRowSchema).parse(IEC_MOTORS_400V);
export const VALIDATED_VECTOR_GROUPS = z
  .array(TransformerVectorGroupSchema)
  .parse(TRANSFORMER_VECTOR_GROUPS);
export const VALIDATED_EARTHING_K = z.array(EarthingKFactorSchema).parse(EARTHING_K_FACTORS);
export const VALIDATED_CABLE_GLANDS = z.array(CableGlandRowSchema).parse(CABLE_GLANDS);
export const VALIDATED_RESISTOR_COLORS = z.array(ResistorBandColorSchema).parse(RESISTOR_COLORS);
export const VALIDATED_EIA96 = z.array(Eia96EntrySchema).parse(EIA96_TABLE);

export {
  CABLE_REF,
  DIN_CABLE_REF,
  EIA96_REF,
  GLAND_METRIC_REF,
  GLAND_PG_REF,
  GLAND_REF,
  IEC_CABLE_CONST_REF,
  ISIRI_CABLE_REF,
  MOTOR_REF,
  NEC_CABLE_REF,
  POWER_REF,
  RESISTOR_REF,
  TRANSFORMER_REF,
};

export function findResistorColor(id: ResistorColorId) {
  return VALIDATED_RESISTOR_COLORS.find((c) => c.id === id);
}

export function findVectorGroup(code: string) {
  const lower = code.toLowerCase();
  return VALIDATED_VECTOR_GROUPS.find((v) => v.code.toLowerCase() === lower);
}

export function findCableGland(threadOrId: string) {
  const norm = threadOrId.trim().toLowerCase();
  return VALIDATED_CABLE_GLANDS.find(
    (g) => g.id.toLowerCase() === norm || g.thread.toLowerCase().startsWith(norm),
  );
}
