import type {
  AnyStandardReference,
  BilingualText,
  Locale,
  SearchEntry,
} from "@metra/engineering-core";
import type { LucideIcon } from "lucide-react";
import type { ComponentType, LazyExoticComponent } from "react";

export type MetraModuleCategory = "core" | "discipline" | "reference";
export type MetraModuleStatus = "active" | "ready" | "planned";

export interface MetraModuleManifest {
  readonly id: string;
  readonly code: string;
  readonly title: BilingualText;
  readonly subtitle: BilingualText;
  readonly category: MetraModuleCategory;
  readonly status: MetraModuleStatus;
  readonly phase: number;
  readonly icon: LucideIcon;
  readonly route: string;
  readonly standards: readonly AnyStandardReference[];
  readonly getSearchEntries: () => readonly SearchEntry[];
  readonly loadSearchEntries?: () => Promise<readonly SearchEntry[]>;
  readonly resolveCommand?: (
    query: string,
    locale: Locale,
  ) => Promise<SearchEntry | readonly SearchEntry[] | null>;
  readonly component: LazyExoticComponent<ComponentType>;
}
