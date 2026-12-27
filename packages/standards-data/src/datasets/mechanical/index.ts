import { defineStandardRef } from "@metra/engineering-core";
import {
  Api598DurationRowSchema,
  Api598LeakageRowSchema,
  BranchOutletEntrySchema,
  FittingEntrySchema,
  type FlangeClass,
  FlangeEntrySchema,
  GasketEntrySchema,
  ImperialStudSchema,
  MetricFastenerSchema,
  type PipeEntry,
  PipeEntrySchema,
  PropertyClassSpecSchema,
  SteamTableRowSchema,
  type StructuralProfile,
  StructuralProfileSchema,
  StudMaterialSpecSchema,
  type TubeGaugeEntry,
  TubeGaugeEntrySchema,
  ValveStandardEntrySchema,
} from "@metra/engineering-core/mechanical";
import { z } from "zod";
import {
  STANDARD_REF as FASTENERS_REF,
  IMPERIAL_STUDS,
  IMPERIAL_STUDS_REF,
  ISO_PROPERTY_CLASSES,
  METRIC_FASTENERS,
  METRIC_FASTENERS_REF,
  STUD_MATERIAL_SPECS,
} from "./fasteners-iso-asme.js";
import {
  BRANCH_OUTLETS_MSS_SP97,
  FITTINGS_ASME_B169,
  FITTINGS_B169_REF,
  FLANGES_ASME_B165,
  STANDARD_REF as FLANGES_REF,
  GASKETS_ASME,
  MSS_SP44_NOTE,
  MSS_SP97_REF,
} from "./flanges-fittings-asme.js";
import {
  ASME_B3619_REF,
  PIPES_ASME,
  STANDARD_REF as PIPES_REF,
  TUBE_GAUGES,
  TUBE_GAUGES_REF,
} from "./pipes-asme.js";
import { STANDARD_REF as PROFILES_REF, STRUCTURAL_PROFILES_EN10365 } from "./profiles-en10365.js";
import { SATURATED_STEAM_ROWS, STANDARD_REF as STEAM_REF } from "./steam-iapws-if97.js";
import {
  API_598_CHECK_VALVE_NOTE,
  API_598_DURATIONS,
  API_598_LEAKAGE,
  API_598_REF,
  API_598_TEST_PRESSURES,
  API_VALVE_DESIGN_REF,
  VALVE_STANDARDS_API,
  STANDARD_REF as VALVES_REF,
} from "./valves-api.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME B36.10M / B16.5 / B16.9 / API 598 / EN 10365 / ISO 898-1 / IAPWS-IF97",
  edition: "2022 / 2020 / 2018 / 2016 / 2017 / 2013 / 2007",
  publisher: "ASME",
  clause: "MOD-03 Lazy Mechanical Catalog",
  notes:
    "Aggregated Zod-validated lazy-loaded mechanical, piping, valve, fastener, profile, and steam datasets.",
  verifiedByTest: true,
});

export const VALIDATED_PIPES = z.array(PipeEntrySchema).parse(PIPES_ASME);
export const VALIDATED_TUBE_GAUGES = z.array(TubeGaugeEntrySchema).parse(TUBE_GAUGES);
export const VALIDATED_FLANGES = z.array(FlangeEntrySchema).parse(FLANGES_ASME_B165);
export const VALIDATED_FITTINGS = z.array(FittingEntrySchema).parse(FITTINGS_ASME_B169);
export const VALIDATED_GASKETS = z.array(GasketEntrySchema).parse(GASKETS_ASME);
export const VALIDATED_BRANCH_OUTLETS = z
  .array(BranchOutletEntrySchema)
  .parse(BRANCH_OUTLETS_MSS_SP97);
export const VALIDATED_VALVE_STANDARDS = z
  .array(ValveStandardEntrySchema)
  .parse(VALVE_STANDARDS_API);
export const VALIDATED_API598_DURATIONS = z.array(Api598DurationRowSchema).parse(API_598_DURATIONS);
export const VALIDATED_API598_LEAKAGE = z.array(Api598LeakageRowSchema).parse(API_598_LEAKAGE);
export const VALIDATED_PROFILES = z
  .array(StructuralProfileSchema)
  .parse(STRUCTURAL_PROFILES_EN10365);
export const VALIDATED_METRIC_FASTENERS = z.array(MetricFastenerSchema).parse(METRIC_FASTENERS);
export const VALIDATED_PROPERTY_CLASSES = z
  .array(PropertyClassSpecSchema)
  .parse(ISO_PROPERTY_CLASSES);
export const VALIDATED_IMPERIAL_STUDS = z.array(ImperialStudSchema).parse(IMPERIAL_STUDS);
export const VALIDATED_STUD_MATERIALS = z.array(StudMaterialSpecSchema).parse(STUD_MATERIAL_SPECS);
export const VALIDATED_STEAM_ROWS = z.array(SteamTableRowSchema).parse(SATURATED_STEAM_ROWS);

export {
  API_598_CHECK_VALVE_NOTE,
  API_598_REF,
  API_598_TEST_PRESSURES,
  API_VALVE_DESIGN_REF,
  ASME_B3619_REF,
  FASTENERS_REF,
  FITTINGS_B169_REF,
  FLANGES_REF,
  IMPERIAL_STUDS_REF,
  METRIC_FASTENERS_REF,
  MSS_SP44_NOTE,
  MSS_SP97_REF,
  PIPES_REF,
  PROFILES_REF,
  STEAM_REF,
  TUBE_GAUGES_REF,
  VALVES_REF,
};

function normalizeNps(raw: string): string {
  return raw.replace(/["”″\s]/g, "").toLowerCase();
}

export function findPipeByNpsOrDn(query: string): PipeEntry | undefined {
  const cleaned = query.trim().toLowerCase();
  const dnMatch = /^dn\s*(\d+)$/.exec(cleaned);
  if (dnMatch) {
    const dn = Number(dnMatch[1]);
    return VALIDATED_PIPES.find((p) => p.dn === dn);
  }
  const npsClean = normalizeNps(cleaned.replace(/^nps\s*/i, "").replace(/\s*in(?:ch)?$/i, ""));
  return VALIDATED_PIPES.find((p) => normalizeNps(p.nps) === npsClean);
}

export function findProfileByDesignation(query: string): StructuralProfile | undefined {
  const compact = query.trim().toUpperCase().replace(/\s+/g, "");
  return VALIDATED_PROFILES.find(
    (p) => p.designation.toUpperCase().replace(/\s+/g, "") === compact,
  );
}

export function findFlangeByNpsAndClass(
  npsQuery: string,
  pressureClass: FlangeClass,
): (typeof VALIDATED_FLANGES)[number] | undefined {
  const pipe = findPipeByNpsOrDn(npsQuery);
  if (!pipe) return undefined;
  return VALIDATED_FLANGES.find((f) => f.dn === pipe.dn && f.pressureClass === pressureClass);
}

export function findGasketByNpsAndClass(
  dn: number,
  pressureClass: number,
): (typeof VALIDATED_GASKETS)[number] | undefined {
  return VALIDATED_GASKETS.find((g) => g.dn === dn && g.pressureClass === pressureClass);
}

export function findTubeGauge(gauge: number): TubeGaugeEntry | undefined {
  return VALIDATED_TUBE_GAUGES.find((g) => g.gauge === gauge);
}
