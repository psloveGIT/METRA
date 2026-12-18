import {
  type BilingualText,
  BilingualTextSchema,
  type StandardReference,
  StandardReferenceSchema,
} from "@metra/engineering-core";
import { z } from "zod";

export const DatasetDescriptorSchema = z.object({
  id: z.string().trim().min(2),
  title: BilingualTextSchema,
  description: BilingualTextSchema,
  moduleId: z.string().trim().min(2),
  standardRef: StandardReferenceSchema,
  schemaVersion: z.string().trim().min(1),
});

export interface VerifiedDataset<T> {
  readonly id: string;
  readonly title: BilingualText;
  readonly description: BilingualText;
  readonly moduleId: string;
  readonly standardRef: StandardReference;
  readonly schemaVersion: string;
  readonly records: readonly Readonly<T>[];
}

export interface DefineDatasetInput<TSchema extends z.ZodType> {
  readonly id: string;
  readonly title: BilingualText;
  readonly description: BilingualText;
  readonly moduleId: string;
  readonly standardRef: StandardReference;
  readonly schemaVersion: string;
  readonly itemSchema: TSchema;
  readonly records: readonly z.infer<TSchema>[];
}

export function defineDataset<TSchema extends z.ZodType>(
  input: DefineDatasetInput<TSchema>,
): VerifiedDataset<z.infer<TSchema>> {
  const descriptor = DatasetDescriptorSchema.parse({
    id: input.id,
    title: input.title,
    description: input.description,
    moduleId: input.moduleId,
    standardRef: input.standardRef,
    schemaVersion: input.schemaVersion,
  });

  const validatedRecords = Object.freeze(
    input.records.map((record) => Object.freeze(input.itemSchema.parse(record))),
  );

  return Object.freeze({
    ...descriptor,
    records: validatedRecords,
  });
}

export interface DatasetRegistry {
  list(): readonly VerifiedDataset<unknown>[];
  get(id: string): VerifiedDataset<unknown> | undefined;
  listByModule(moduleId: string): readonly VerifiedDataset<unknown>[];
}

export function createDatasetRegistry(
  datasets: readonly VerifiedDataset<unknown>[],
): DatasetRegistry {
  const byId = new Map<string, VerifiedDataset<unknown>>();
  for (const ds of datasets) {
    if (byId.has(ds.id)) {
      throw new Error(`Duplicate dataset id registered: ${ds.id}`);
    }
    byId.set(ds.id, ds);
  }
  const frozenList = Object.freeze([...datasets]);

  return Object.freeze({
    list: () => frozenList,
    get: (id: string) => byId.get(id),
    listByModule: (moduleId: string) => frozenList.filter((ds) => ds.moduleId === moduleId),
  });
}
