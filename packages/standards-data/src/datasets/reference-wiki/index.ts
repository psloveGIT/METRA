import {
  FillerMetalEntrySchema,
  GdtCharacteristicSchema,
  GdtModifierSchema,
  GlossaryEntrySchema,
  Iso9712LevelSchema,
  NdtMethodEntrySchema,
  TapDrillRowSchema,
  WeldSymbolEntrySchema,
} from "@metra/engineering-core/reference-wiki";
import { z } from "zod";
import {
  GDT_ASME_REF,
  GDT_CHARACTERISTICS,
  GDT_ISO_REF,
  GDT_MODIFIERS,
  STANDARD_REF as GDT_REF,
} from "./gdt-asme-iso.js";
import {
  ASME_SEC_V_REF,
  ISO_9712_LEVELS,
  ISO_9712_REF,
  NDT_METHODS,
  STANDARD_REF as NDT_REF,
} from "./ndt-iso9712.js";
import {
  FILLER_METALS,
  FILLER_METALS_REF,
  WELD_SYMBOLS,
  WELD_SYMBOLS_AWS_REF,
  WELD_SYMBOLS_ISO_REF,
  STANDARD_REF as WELDING_REF,
} from "./welding-aws-iso.js";
import {
  STANDARD_REF as DRILL_REF,
  ENGINEERING_GLOSSARY,
  GLOSSARY_REF,
  METRIC_DRILL_REF,
  METRIC_TAP_DRILLS,
  UNC_DRILL_REF,
  UNC_TAP_DRILLS,
} from "./workshop-drills-glossary.js";

export const VALIDATED_WELD_SYMBOLS = z.array(WeldSymbolEntrySchema).parse(WELD_SYMBOLS);
export const VALIDATED_FILLER_METALS = z.array(FillerMetalEntrySchema).parse(FILLER_METALS);
export const VALIDATED_NDT_METHODS = z.array(NdtMethodEntrySchema).parse(NDT_METHODS);
export const VALIDATED_ISO9712_LEVELS = z.array(Iso9712LevelSchema).parse(ISO_9712_LEVELS);
export const VALIDATED_GDT_CHARACTERISTICS = z
  .array(GdtCharacteristicSchema)
  .parse(GDT_CHARACTERISTICS);
export const VALIDATED_GDT_MODIFIERS = z.array(GdtModifierSchema).parse(GDT_MODIFIERS);
export const VALIDATED_METRIC_DRILLS = z.array(TapDrillRowSchema).parse(METRIC_TAP_DRILLS);
export const VALIDATED_UNC_DRILLS = z.array(TapDrillRowSchema).parse(UNC_TAP_DRILLS);
export const VALIDATED_GLOSSARY = z.array(GlossaryEntrySchema).parse(ENGINEERING_GLOSSARY);

export {
  ASME_SEC_V_REF,
  DRILL_REF,
  FILLER_METALS_REF,
  GDT_ASME_REF,
  GDT_ISO_REF,
  GDT_REF,
  GLOSSARY_REF,
  ISO_9712_REF,
  METRIC_DRILL_REF,
  NDT_REF,
  UNC_DRILL_REF,
  WELD_SYMBOLS_AWS_REF,
  WELD_SYMBOLS_ISO_REF,
  WELDING_REF,
};
