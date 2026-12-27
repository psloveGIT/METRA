import { z } from "zod";

export const APPROVED_PUBLISHERS = [
  "BIPM",
  "NIST",
  "CODATA",
  "ISO",
  "IEC",
  "ASME",
  "ASTM",
  "ASM",
  "DIN",
  "EN",
  "JIS",
  "IEEE",
  "NFPA",
  "ISA",
  "AWS",
  "NACE",
  "SSPC",
  "CRANE",
  "RAL gGmbH",
  "NEMA",
  "EU",
  "ASNT",
  "API",
  "TEMA",
  "ISIRI",
  "IPS",
  "MSS",
  "BS",
  "GOST",
  "VGB",
  "IAPWS",
  "ASHRAE",
  "HI",
  "NAMUR",
  "EIA",
] as const;

export const ApprovedPublisherSchema = z.enum(APPROVED_PUBLISHERS);
export type ApprovedPublisher = z.infer<typeof ApprovedPublisherSchema>;

export const StandardReferenceSchema = z.object({
  standard: z.string().trim().min(2),
  edition: z.string().trim().min(2),
  publisher: ApprovedPublisherSchema,
  clause: z.string().trim().min(1).optional(),
  clauseFa: z.string().trim().min(1).optional(),
  notes: z.string().trim().min(1).optional(),
  notesFa: z.string().trim().min(1).optional(),
  verifiedByTest: z.literal(true),
});

export type StandardReference = z.infer<typeof StandardReferenceSchema>;

export const PlannedStandardReferenceSchema = z.object({
  standard: z.string().trim().min(2),
  edition: z.string().trim().min(2),
  publisher: ApprovedPublisherSchema,
  clause: z.string().trim().min(1).optional(),
  clauseFa: z.string().trim().min(1).optional(),
  notes: z.string().trim().min(1).optional(),
  notesFa: z.string().trim().min(1).optional(),
  status: z.literal("planned"),
  verifiedByTest: z.literal(false),
});

export type PlannedStandardReference = z.infer<typeof PlannedStandardReferenceSchema>;
export type AnyStandardReference = StandardReference | PlannedStandardReference;

export function defineStandardRef(ref: StandardReference): StandardReference {
  return Object.freeze(StandardReferenceSchema.parse(ref));
}

export function definePlannedStandardRef(
  ref: Omit<PlannedStandardReference, "status" | "verifiedByTest">,
): PlannedStandardReference {
  return Object.freeze(
    PlannedStandardReferenceSchema.parse({
      ...ref,
      status: "planned",
      verifiedByTest: false,
    }),
  );
}

export function isVerifiedStandardRef(ref: AnyStandardReference): ref is StandardReference {
  return ref.verifiedByTest === true;
}

export function formatStandardCitation(ref: AnyStandardReference): string {
  const base = `${ref.standard} (${ref.edition})`;
  return ref.clause ? `${base} — ${ref.clause}` : base;
}
