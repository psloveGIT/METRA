import {
  type QuantityDefinition,
  QuantityDefinitionSchema,
  type QuantityGroup,
} from "@metra/engineering-core/converters";
import { NIST_SP_811 } from "../../references.js";
import { defineDataset } from "../../registry.js";
import { FLUID_QUANTITIES } from "./fluid.js";
import { GENERAL_QUANTITIES } from "./general.js";
import { KINEMATICS_QUANTITIES } from "./kinematics.js";
import { MECHANICAL_QUANTITIES } from "./mechanical.js";
import { THERMAL_QUANTITIES } from "./thermal.js";

export const QUANTITY_GROUP_ORDER: readonly QuantityGroup[] = Object.freeze([
  "general",
  "mechanical",
  "fluid",
  "thermal",
  "kinematics",
]);

export const unitConverterDataset = defineDataset({
  id: "unit-converter-quantities",
  title: {
    fa: "مجموعه جامع ۲۱ کمیت مبدل واحد مهندسی",
    en: "21-Quantity Engineering Unit Converter Dataset",
  },
  description: {
    fa: "تعاریف دقیق و استاندارد ۲۱ کمیت مهندسی و ۱۵۷ یکای صنعتی بر اساس BIPM SI، NIST SP 811 و CODATA 2022",
    en: "Exact, standards-backed definitions for 21 engineering quantities and 157 industrial units grounded in BIPM SI, NIST SP 811, and CODATA 2022.",
  },
  moduleId: "converter",
  standardRef: NIST_SP_811,
  schemaVersion: "1.0.0",
  itemSchema: QuantityDefinitionSchema,
  records: [
    ...GENERAL_QUANTITIES,
    ...MECHANICAL_QUANTITIES,
    ...FLUID_QUANTITIES,
    ...THERMAL_QUANTITIES,
    ...KINEMATICS_QUANTITIES,
  ],
});

export const UNIT_QUANTITIES: readonly QuantityDefinition[] = unitConverterDataset.records;

const QUANTITIES_BY_ID = new Map<string, QuantityDefinition>(
  UNIT_QUANTITIES.map((qty) => [qty.id, qty]),
);

export function getQuantityById(id: string): QuantityDefinition | undefined {
  return QUANTITIES_BY_ID.get(id);
}
