import { BilingualTextSchema, StandardReferenceSchema } from "@metra/engineering-core";
import { z } from "zod";
import { CODATA_2022, NIST_SP_811 } from "../references.js";
import { defineDataset } from "../registry.js";

export const STANDARD_REF = CODATA_2022;

export const SiConstantItemSchema = z.object({
  id: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  name: BilingualTextSchema,
  value: z.string().trim().min(1),
  unit: z.string().trim().min(1),
  exact: z.boolean(),
  standardRef: StandardReferenceSchema,
});

export type SiConstantItem = z.infer<typeof SiConstantItemSchema>;

export const siDefiningConstantsDataset = defineDataset({
  id: "si-defining-constants",
  title: {
    fa: "ثوابت بنیادی تعریف‌کننده دستگاه SI",
    en: "SI Defining Physical Constants",
  },
  description: {
    fa: "هفت ثابت دقیق تعریف‌کننده دستگاه بین‌المللی یکاها به همراه شتاب ثقل استاندارد مرجع",
    en: "Exact defining constants of the International System of Units plus standard gravity reference.",
  },
  moduleId: "converter",
  standardRef: STANDARD_REF,
  schemaVersion: "1.0.0",
  itemSchema: SiConstantItemSchema,
  records: [
    {
      id: "c",
      symbol: "c",
      name: { fa: "سرعت نور در خلأ", en: "Speed of light in vacuum" },
      value: "299792458",
      unit: "m/s",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "h",
      symbol: "h",
      name: { fa: "ثابت پلانک", en: "Planck constant" },
      value: "6.62607015e-34",
      unit: "J·s",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "e",
      symbol: "e",
      name: { fa: "بار بنیادی الکترون", en: "Elementary charge" },
      value: "1.602176634e-19",
      unit: "C",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "k",
      symbol: "k",
      name: { fa: "ثابت بولتزمن", en: "Boltzmann constant" },
      value: "1.380649e-23",
      unit: "J/K",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "N_A",
      symbol: "N_A",
      name: { fa: "ثابت آووگادرو", en: "Avogadro constant" },
      value: "6.02214076e23",
      unit: "mol⁻¹",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "delta_nu_cs",
      symbol: "Δν_Cs",
      name: { fa: "فرکانس گذار سزیم-۱۳۳", en: "Caesium-133 hyperfine frequency" },
      value: "9192631770",
      unit: "Hz",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "K_cd",
      symbol: "K_cd",
      name: { fa: "بهره نوری تابش ۵۴۰ تراهرتز", en: "Luminous efficacy (540 THz)" },
      value: "683",
      unit: "lm/W",
      exact: true,
      standardRef: CODATA_2022,
    },
    {
      id: "g_n",
      symbol: "g_n",
      name: { fa: "شتاب ثقل استاندارد", en: "Standard acceleration of gravity" },
      value: "9.80665",
      unit: "m/s²",
      exact: true,
      standardRef: NIST_SP_811,
    },
  ],
});
