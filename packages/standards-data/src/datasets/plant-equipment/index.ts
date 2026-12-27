import {
  Api526OrificeSchema,
  Api610PumpTypeSchema,
  Api650MaterialSchema,
  Api650MinPlateSchema,
  AsmeB309SlingAngleSchema,
  AsmeJointEfficiencySchema,
  AsmeVesselMaterialSchema,
  Iso15BearingSeriesSchema,
  Iso20816ProfileSchema,
  TemaClassSchema,
  TemaFoulingSchema,
  TemaPartSchema,
  TemaPresetSchema,
} from "@metra/engineering-core/plant-equipment";
import { defineDataset } from "../../registry.js";
import {
  API_526_ORIFICES,
  API_526_REF,
  API_610_PUMP_TYPES,
  API_610_REF,
  API_650_ASME_REF,
  API_650_MATERIALS,
  API_650_MIN_PLATES,
  API_650_REF,
  ASME_JOINT_EFFICIENCIES,
  ASME_VESSEL_MATERIALS,
  ASME_VIII_REF,
} from "./api-psv-pumps-tanks.js";
import {
  TEMA_EXCHANGER_REF,
  TEMA_FOULING_FACTORS,
  TEMA_FRONT_HEADS,
  TEMA_MECHANICAL_CLASSES,
  TEMA_PRESETS,
  TEMA_REAR_HEADS,
  TEMA_SHELL_TYPES,
} from "./tema-exchangers.js";
import {
  ASME_B309_REF,
  ASME_B309_SLING_ANGLES,
  ISO_15_BEARING_SERIES,
  ISO_15_REF,
  ISO_20816_PROFILES,
  ISO_20816_REF,
} from "./vibration-bearings-rigging.js";

export const VALIDATED_TEMA_FRONT_HEADS = TEMA_FRONT_HEADS.map((r) => TemaPartSchema.parse(r));
export const VALIDATED_TEMA_SHELL_TYPES = TEMA_SHELL_TYPES.map((r) => TemaPartSchema.parse(r));
export const VALIDATED_TEMA_REAR_HEADS = TEMA_REAR_HEADS.map((r) => TemaPartSchema.parse(r));
export const VALIDATED_TEMA_CLASSES = TEMA_MECHANICAL_CLASSES.map((r) => TemaClassSchema.parse(r));
export const VALIDATED_TEMA_PRESETS = TEMA_PRESETS.map((r) => TemaPresetSchema.parse(r));
export const VALIDATED_TEMA_FOULING = TEMA_FOULING_FACTORS.map((r) => TemaFoulingSchema.parse(r));

export const VALIDATED_API_526_ORIFICES = API_526_ORIFICES.map((r) => Api526OrificeSchema.parse(r));
export const VALIDATED_API_610_PUMPS = API_610_PUMP_TYPES.map((r) => Api610PumpTypeSchema.parse(r));
export const VALIDATED_API_650_MATERIALS = API_650_MATERIALS.map((r) =>
  Api650MaterialSchema.parse(r),
);
export const VALIDATED_API_650_MIN_PLATES = API_650_MIN_PLATES.map((r) =>
  Api650MinPlateSchema.parse(r),
);
export const VALIDATED_ASME_JOINT_EFF = ASME_JOINT_EFFICIENCIES.map((r) =>
  AsmeJointEfficiencySchema.parse(r),
);
export const VALIDATED_ASME_VESSEL_MATERIALS = ASME_VESSEL_MATERIALS.map((r) =>
  AsmeVesselMaterialSchema.parse(r),
);

export const VALIDATED_ISO_20816_PROFILES = ISO_20816_PROFILES.map((r) =>
  Iso20816ProfileSchema.parse(r),
);
export const VALIDATED_ISO_15_SERIES = ISO_15_BEARING_SERIES.map((r) =>
  Iso15BearingSeriesSchema.parse(r),
);
export const VALIDATED_ASME_B309_ANGLES = ASME_B309_SLING_ANGLES.map((r) =>
  AsmeB309SlingAngleSchema.parse(r),
);

export const plantEquipmentCatalogDataset = defineDataset({
  id: "plant-equipment-catalog",
  moduleId: "plant-equipment",
  schemaVersion: "1.0.0",
  title: {
    fa: "کاتالوگ تجهیزات فرآیندی و نیروگاهی (TEMA / API / ASME / ISO)",
    en: "Process, Power-Plant & Factory Equipment Catalog",
  },
  description: {
    fa: "دیتاست استانداردهای TEMA، API 526/610/650، ASME VIII، ISO 20816-3، ISO 15 و ASME B30.9.",
    en: "Verified datasets for TEMA, API 526/610/650, ASME VIII, ISO 20816-3, ISO 15, and ASME B30.9.",
  },
  standardRef: TEMA_EXCHANGER_REF,
  itemSchema: Api526OrificeSchema,
  records: VALIDATED_API_526_ORIFICES,
});

export {
  API_526_REF,
  API_610_REF,
  API_650_ASME_REF,
  API_650_REF,
  ASME_B309_REF,
  ASME_VIII_REF,
  ISO_15_REF,
  ISO_20816_REF,
  TEMA_EXCHANGER_REF,
};
