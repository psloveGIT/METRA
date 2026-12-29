import { referenceUnitFactorsDataset } from "./datasets/reference-unit-factors.js";
import { siBaseUnitsDataset } from "./datasets/si-base-units.js";
import { siDefiningConstantsDataset } from "./datasets/si-defining-constants.js";
import { createDatasetRegistry, type VerifiedDataset } from "./registry.js";

export const STANDARD_DATASETS: readonly VerifiedDataset<unknown>[] = Object.freeze([
  siDefiningConstantsDataset,
  siBaseUnitsDataset,
  referenceUnitFactorsDataset,
]);

export const LAZY_DATASET_IDS: readonly string[] = Object.freeze([
  "unit-converter-quantities",
  "standards-guide",
  "materials-catalog",
  "mechanical-catalog",
  "instrumentation-catalog",
  "electrical-catalog",
  "coatings-catalog",
  "reference-wiki-catalog",
  "plant-equipment-catalog",
  "process-piping-catalog",
]);

export const datasetRegistry = createDatasetRegistry(STANDARD_DATASETS);

export {
  type ReferenceUnitFactorItem,
  ReferenceUnitFactorItemSchema,
  referenceUnitFactorsDataset,
} from "./datasets/reference-unit-factors.js";
export {
  type SiBaseUnitItem,
  SiBaseUnitItemSchema,
  siBaseUnitsDataset,
} from "./datasets/si-base-units.js";
export {
  type SiConstantItem,
  SiConstantItemSchema,
  siDefiningConstantsDataset,
} from "./datasets/si-defining-constants.js";
export { BIPM_SI_9TH, CODATA_2022, NIST_SP_811 } from "./references.js";
export {
  createDatasetRegistry,
  DatasetDescriptorSchema,
  type DatasetRegistry,
  type DefineDatasetInput,
  defineDataset,
  type VerifiedDataset,
} from "./registry.js";
