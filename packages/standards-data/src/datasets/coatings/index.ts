import {
  AsmePipeLabelSizeSchema,
  AsmePipeMarkingSchema,
  CoatingSystemSchema,
  CorrosivityCategorySchema,
  DinPipeMarkingSchema,
  GalvanicEntrySchema,
  PreservationClassSchema,
  type RalColorEntry,
  RalColorSchema,
  SurfacePrepGradeSchema,
} from "@metra/engineering-core/coatings";
import { z } from "zod";
import {
  ASME_PIPE_LABEL_SIZES,
  ASME_PIPE_MARKINGS,
  STANDARD_REF as ASME_PIPE_REF,
  DIN_PIPE_MARKINGS,
  DIN_PIPE_REF,
} from "./pipe-marking-asme-din.js";
import {
  RAL_CLASSIC_COLORS,
  RAL_CLASSIC_INDUSTRIAL,
  STANDARD_REF as RAL_REF,
} from "./ral-classic.js";
import {
  ASTM_D3951_REF,
  COATING_SYSTEMS,
  CORROSION_REF,
  CORROSIVITY_CATEGORIES,
  GALVANIC_REF,
  GALVANIC_SERIES,
  PRESERVATION_CLASSES,
  PRESERVATION_REF,
  SSPC_NACE_PREP_REF,
  SURFACE_PREP_GRADES,
  STANDARD_REF as SURFACE_PREP_REF,
} from "./surface-prep-corrosion.js";

export const VALIDATED_RAL_COLORS = z.array(RalColorSchema).parse(RAL_CLASSIC_INDUSTRIAL);
export const VALIDATED_SURFACE_PREP = z.array(SurfacePrepGradeSchema).parse(SURFACE_PREP_GRADES);
export const VALIDATED_CORROSIVITY = z
  .array(CorrosivityCategorySchema)
  .parse(CORROSIVITY_CATEGORIES);
export const VALIDATED_COATING_SYSTEMS = z.array(CoatingSystemSchema).parse(COATING_SYSTEMS);
export const VALIDATED_GALVANIC_SERIES = z.array(GalvanicEntrySchema).parse(GALVANIC_SERIES);
export const VALIDATED_PRESERVATION_CLASSES = z
  .array(PreservationClassSchema)
  .parse(PRESERVATION_CLASSES);
export const VALIDATED_ASME_PIPE_MARKING = z.array(AsmePipeMarkingSchema).parse(ASME_PIPE_MARKINGS);
export const VALIDATED_ASME_PIPE_SIZES = z
  .array(AsmePipeLabelSizeSchema)
  .parse(ASME_PIPE_LABEL_SIZES);
export const VALIDATED_DIN_PIPE_MARKING = z.array(DinPipeMarkingSchema).parse(DIN_PIPE_MARKINGS);

const RAL_BY_CODE = new Map<string, RalColorEntry>(
  VALIDATED_RAL_COLORS.map((c) => [c.code.toUpperCase(), c]),
);

export function findRalColor(raw: string): RalColorEntry | undefined {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 4) return undefined;
  return RAL_BY_CODE.get(`RAL ${digits}`);
}

export {
  ASME_PIPE_REF,
  ASTM_D3951_REF,
  CORROSION_REF,
  DIN_PIPE_REF,
  GALVANIC_REF,
  PRESERVATION_REF,
  RAL_CLASSIC_COLORS,
  RAL_CLASSIC_INDUSTRIAL,
  RAL_REF,
  SSPC_NACE_PREP_REF,
  SURFACE_PREP_REF,
};
