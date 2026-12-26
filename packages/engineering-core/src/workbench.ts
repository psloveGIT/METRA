import { z } from "zod";
import { defineStandardRef, StandardReferenceSchema } from "./standards.js";
import { type BilingualText, BilingualTextSchema } from "./types.js";

export const ISO_7200_STANDARD_REF = defineStandardRef({
  standard: "ISO 7200",
  edition: "2004",
  publisher: "ISO",
  clause: "Section 5 — Data Fields in Title Blocks & Document Headers",
  notes:
    "Standardized engineering title-block metadata (document ID, project, client, discipline, author, revision, issue date, page indicator) for METRA Calculation Sheets.",
  verifiedByTest: true,
});

export const WORKBENCH_MODULE_IDS = [
  "converter",
  "materials",
  "mechanical",
  "instrumentation",
  "electrical",
  "coatings",
  "reference-wiki",
  "plant-equipment",
  "workbench",
] as const;

export const WorkbenchModuleIdSchema = z.enum(WORKBENCH_MODULE_IDS);
export type WorkbenchModuleId = z.infer<typeof WorkbenchModuleIdSchema>;

export const PROJECT_DISCIPLINES = [
  "multi-discipline",
  "mechanical",
  "piping",
  "process",
  "instrumentation",
  "electrical",
  "materials",
  "coatings",
] as const;

export const ProjectDisciplineSchema = z.enum(PROJECT_DISCIPLINES);
export type ProjectDiscipline = z.infer<typeof ProjectDisciplineSchema>;

export const CalculationFieldSchema = z.object({
  label: BilingualTextSchema,
  value: z.union([z.string(), BilingualTextSchema]),
  unit: z.string().optional(),
  highlight: z.boolean().optional(),
  isCode: z.boolean().optional(),
});
export type CalculationFieldItem = z.infer<typeof CalculationFieldSchema>;

export function formatCalculationFieldValue(
  value: string | BilingualText,
  language: "fa" | "en" | "both",
): string {
  if (typeof value === "string") return value;
  if (language === "fa") return value.fa;
  if (language === "en") return value.en;
  return value.en === value.fa ? value.en : `${value.en} / ${value.fa}`;
}

export const CalculationVerdictSchema = z.object({
  status: z.enum(["nominal", "warning", "limit", "idle"]),
  label: BilingualTextSchema,
});
export type CalculationVerdict = z.infer<typeof CalculationVerdictSchema>;

export const WorkbenchProjectSchema = z.object({
  id: z.string().trim().min(1),
  code: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(200),
  client: z.string().trim().max(160),
  discipline: ProjectDisciplineSchema,
  engineer: z.string().trim().max(160),
  revision: z.string().trim().min(1).max(40),
  notes: z.string().max(2000),
  createdAt: z.number().finite().nonnegative(),
  updatedAt: z.number().finite().nonnegative(),
});
export type WorkbenchProject = z.infer<typeof WorkbenchProjectSchema>;

export const CalculationSheetSchema = z.object({
  id: z.string().trim().min(1),
  projectId: z.string().trim().min(1),
  moduleId: WorkbenchModuleIdSchema,
  toolTitle: BilingualTextSchema,
  route: z.string().trim().min(1),
  standardRefs: z.array(StandardReferenceSchema),
  inputs: z.array(CalculationFieldSchema),
  outputs: z.array(CalculationFieldSchema),
  verdict: CalculationVerdictSchema.optional(),
  userNote: z.string().max(2000),
  order: z.number().int().nonnegative(),
  createdAt: z.number().finite().nonnegative(),
  updatedAt: z.number().finite().nonnegative(),
});
export type CalculationSheet = z.infer<typeof CalculationSheetSchema>;

export const WorkbenchBookmarkSchema = z.object({
  id: z.string().trim().min(1),
  route: z.string().trim().min(1),
  moduleId: WorkbenchModuleIdSchema,
  title: BilingualTextSchema,
  subtitle: BilingualTextSchema.optional(),
  standardCode: z.string().trim().optional(),
  note: z.string().max(1000).optional(),
  createdAt: z.number().finite().nonnegative(),
});
export type WorkbenchBookmark = z.infer<typeof WorkbenchBookmarkSchema>;

export const WorkspaceBackupSchema = z
  .object({
    schemaVersion: z.literal(1),
    app: z.literal("METRA"),
    exportedAt: z.string().trim().min(1),
    projects: z.array(WorkbenchProjectSchema),
    calculationSheets: z.array(CalculationSheetSchema),
    bookmarks: z.array(WorkbenchBookmarkSchema),
  })
  .superRefine((data, ctx) => {
    const projectIds = new Set(data.projects.map((p) => p.id));
    data.calculationSheets.forEach((sheet, idx) => {
      if (!projectIds.has(sheet.projectId)) {
        ctx.addIssue({
          code: "custom",
          path: ["calculationSheets", idx, "projectId"],
          message: `Orphaned calculationSheet references missing projectId "${sheet.projectId}"`,
        });
      }
    });
  });
export type WorkspaceBackupPayload = z.infer<typeof WorkspaceBackupSchema>;

export type ParseWorkspaceBackupResult =
  | { readonly ok: true; readonly data: WorkspaceBackupPayload }
  | {
      readonly ok: false;
      readonly error: "invalid-json" | "invalid-schema";
      readonly details?: string;
    };

export function parseWorkspaceBackup(rawJson: string): ParseWorkspaceBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "invalid-json" };
  }

  const result = WorkspaceBackupSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const pathLabel = firstIssue?.path.length ? firstIssue.path.join(".") : "root";
    const details = firstIssue ? `${pathLabel}: ${firstIssue.message}` : "Schema validation failed";
    return { ok: false, error: "invalid-schema", details };
  }
  return { ok: true, data: result.data };
}

export function formatIso7200DocNumber(projectCode: string, revision: string): string {
  const cleanCode =
    projectCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "PRJ";
  const cleanRev =
    revision
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "") || "REV0";
  return `MTR-CALC-${cleanCode}-${cleanRev}`;
}

export function normalizeBookmarkRoute(rawRoute: string): string {
  const stripped = rawRoute.trim().replace(/^#/, "");
  if (!stripped || stripped === "/") return "/";
  const qIdx = stripped.indexOf("?");
  const pathPart = qIdx === -1 ? stripped : stripped.slice(0, qIdx);
  const queryPart = qIdx === -1 ? "" : stripped.slice(qIdx + 1);
  const cleanPath = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  const trimmedPath =
    cleanPath.length > 1 && cleanPath.endsWith("/") ? cleanPath.slice(0, -1) : cleanPath;
  if (!queryPart) return trimmedPath;
  const params = new URLSearchParams(queryPart);
  params.sort();
  const qs = params.toString();
  return qs ? `${trimmedPath}?${qs}` : trimmedPath;
}

export function deduplicateBookmarksByRoute(
  bookmarks: readonly WorkbenchBookmark[],
): WorkbenchBookmark[] {
  const byRoute = new Map<string, WorkbenchBookmark>();
  for (const bm of bookmarks) {
    const normalized = normalizeBookmarkRoute(bm.route);
    const existing = byRoute.get(normalized);
    if (!existing || bm.createdAt >= existing.createdAt) {
      byRoute.set(normalized, { ...bm, route: normalized });
    }
  }
  return Array.from(byRoute.values()).sort((a, b) => b.createdAt - a.createdAt);
}
