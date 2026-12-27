import { defineStandardRef } from "@metra/engineering-core";
import {
  AtexCategorySpecSchema,
  AtexGasGroupSpecSchema,
  AtexProtectionSpecSchema,
  AtexTempClassSpecSchema,
  IkRatingSpecSchema,
  IpDigitSpecSchema,
  IsaLetterSpecSchema,
  KksEquipmentSpecSchema,
  KksSystemSpecSchema,
  NemaIpCrossRefSchema,
  RtdClassSpecSchema,
  RtdReferenceRowSchema,
  SilLevelSpecSchema,
  ThermocoupleSpecSchema,
  type ThermocoupleType,
} from "@metra/engineering-core/instrumentation";
import { z } from "zod";
import {
  STANDARD_REF as ENCLOSURE_REF,
  IK_RATINGS,
  IK_REF,
  IP_ADDITIONAL_LETTERS,
  IP_FIRST_DIGITS,
  IP_REF,
  IP_SECOND_DIGITS,
  IP_SUPPLEMENTARY_LETTERS,
  NEMA_250_REF,
  NEMA_DISCLAIMER,
  NEMA_IP_CROSS_REF,
} from "./enclosure-ip-ik-nema.js";
import {
  ATEX_CATEGORIES,
  ATEX_GAS_GROUPS,
  ATEX_PROTECTIONS,
  ATEX_REF,
  ATEX_TEMP_CLASSES,
  STANDARD_REF as HAZLOC_REF,
} from "./hazardous-atex-iecex.js";
import {
  RTD_CLASSES,
  RTD_CONSTANTS,
  STANDARD_REF as RTD_REF,
  RTD_REFERENCE_ROWS,
} from "./rtd-iec60751.js";
import {
  ISA51_LETTERS,
  ISA51_REF,
  KKS_EQUIPMENT,
  KKS_REF,
  KKS_SYSTEMS,
  SIL_LEVELS,
  SIL_REF,
  STANDARD_REF as TAGS_REF,
} from "./tags-isa51-kks-sil.js";
import { ASTM_E230_REF, STANDARD_REF as TC_REF, THERMOCOUPLE_SPECS } from "./thermocouple-its90.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60751 / NIST ITS-90 / IEC 60529 / IEC 60079 / ISA-5.1 / IEC 61508",
  edition: "2022 / 1993 / 2013 / 2020 / 2009 / 2010",
  publisher: "IEC",
  clause: "MOD-04 Lazy Instrumentation Catalog",
  notes:
    "Aggregated Zod-validated lazy-loaded instrumentation, RTD, thermocouple, IP/IK/NEMA, ATEX/IECEx, ISA-5.1, KKS, and SIL datasets.",
  verifiedByTest: true,
});

export const VALIDATED_RTD_CLASSES = z.array(RtdClassSpecSchema).parse(RTD_CLASSES);
export const VALIDATED_RTD_ROWS = z.array(RtdReferenceRowSchema).parse(RTD_REFERENCE_ROWS);
export const VALIDATED_THERMOCOUPLES = z.array(ThermocoupleSpecSchema).parse(THERMOCOUPLE_SPECS);
export const VALIDATED_IP_FIRST = z.array(IpDigitSpecSchema).parse(IP_FIRST_DIGITS);
export const VALIDATED_IP_SECOND = z.array(IpDigitSpecSchema).parse(IP_SECOND_DIGITS);
export const VALIDATED_IP_ADDITIONAL = z.array(IpDigitSpecSchema).parse(IP_ADDITIONAL_LETTERS);
export const VALIDATED_IP_SUPPLEMENTARY = z
  .array(IpDigitSpecSchema)
  .parse(IP_SUPPLEMENTARY_LETTERS);
export const VALIDATED_IK_RATINGS = z.array(IkRatingSpecSchema).parse(IK_RATINGS);
export const VALIDATED_NEMA_MATRIX = z.array(NemaIpCrossRefSchema).parse(NEMA_IP_CROSS_REF);
export const VALIDATED_ATEX_CATEGORIES = z.array(AtexCategorySpecSchema).parse(ATEX_CATEGORIES);
export const VALIDATED_ATEX_PROTECTIONS = z.array(AtexProtectionSpecSchema).parse(ATEX_PROTECTIONS);
export const VALIDATED_ATEX_GAS_GROUPS = z.array(AtexGasGroupSpecSchema).parse(ATEX_GAS_GROUPS);
export const VALIDATED_ATEX_TEMP_CLASSES = z
  .array(AtexTempClassSpecSchema)
  .parse(ATEX_TEMP_CLASSES);
export const VALIDATED_ISA51_LETTERS = z.array(IsaLetterSpecSchema).parse(ISA51_LETTERS);
export const VALIDATED_KKS_SYSTEMS = z.array(KksSystemSpecSchema).parse(KKS_SYSTEMS);
export const VALIDATED_KKS_EQUIPMENT = z.array(KksEquipmentSpecSchema).parse(KKS_EQUIPMENT);
export const VALIDATED_SIL_LEVELS = z.array(SilLevelSpecSchema).parse(SIL_LEVELS);

export {
  ASTM_E230_REF,
  ATEX_REF,
  ENCLOSURE_REF,
  HAZLOC_REF,
  IK_REF,
  IP_REF,
  ISA51_REF,
  KKS_REF,
  NEMA_250_REF,
  NEMA_DISCLAIMER,
  RTD_CONSTANTS,
  RTD_REF,
  SIL_REF,
  TAGS_REF,
  TC_REF,
};

export function findThermocoupleSpec(type: ThermocoupleType) {
  return VALIDATED_THERMOCOUPLES.find((tc) => tc.type === type);
}

export function findIsaLetter(letter: string) {
  const upper = letter.toUpperCase();
  return VALIDATED_ISA51_LETTERS.find((item) => item.letter === upper);
}

export function findKksSystem(code: string) {
  const upper = code.toUpperCase();
  return VALIDATED_KKS_SYSTEMS.find((item) => item.code === upper);
}

export function findKksEquipment(code: string) {
  const upper = code.toUpperCase();
  return VALIDATED_KKS_EQUIPMENT.find((item) => item.code === upper);
}

const ATEX_PROT_ALIAS_MAP: Readonly<Record<string, string>> = {
  db: "d",
  dc: "d",
  de: "d",
  eb: "e",
  ec: "e",
  px: "p",
  pxb: "p",
  py: "p",
  pyb: "p",
  pz: "p",
  pzc: "p",
  ma: "m",
  mb: "m",
  mc: "m",
  ob: "o",
  oc: "o",
  qb: "q",
  ta: "t",
  tb: "t",
  tc: "t",
};

export function findAtexProtection(rawCode: string) {
  const norm = rawCode
    .trim()
    .replace(/^ex\s+/i, "")
    .toLowerCase();
  if (!norm) return undefined;
  const exact = VALIDATED_ATEX_PROTECTIONS.find((p) => p.code.toLowerCase() === norm);
  if (exact) return exact;
  const mapped = ATEX_PROT_ALIAS_MAP[norm];
  if (!mapped) return undefined;
  return VALIDATED_ATEX_PROTECTIONS.find((p) => p.code.toLowerCase() === mapped);
}
