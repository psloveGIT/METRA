import type { ComparisonItemRecord } from "@core/db/metraDb";
import {
  type BilingualText,
  type CalculationFieldItem,
  type CalculationSheet,
  type CalculationVerdict,
  deduplicateBookmarksByRoute,
  ISO_7200_STANDARD_REF,
  isVerifiedStandardRef,
  normalizeBookmarkRoute,
  type ProjectDiscipline,
  type ProjectDocStatus,
  parseWorkspaceBackup,
  type RevisionEntry,
  type StandardReference,
  sanitizeCompanyLogoDataUrl,
  toLatinDigits,
  type WorkbenchBookmark,
  type WorkbenchModuleId,
  type WorkbenchProject,
  type WorkspaceBackupPayload,
} from "@metra/engineering-core";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  bulkUpsertCalculationSheets,
  deleteBookmark as deleteBookmarkRecord,
  deleteCalculationSheet,
  deleteProjectCascade,
  importWorkspaceData,
  loadBookmarks,
  loadCalculationSheets,
  loadProjects,
  readActiveProjectId,
  type StorageResult,
  upsertBookmark,
  upsertCalculationSheet,
  upsertProject,
  writeActiveProjectId,
} from "./storage";

export interface CalculationSnapshotDraft {
  readonly moduleId: WorkbenchModuleId;
  readonly toolTitle: BilingualText;
  readonly route: string;
  readonly standardRefs: readonly StandardReference[];
  readonly inputs: readonly CalculationFieldItem[];
  readonly outputs: readonly CalculationFieldItem[];
  readonly verdict?: CalculationVerdict;
}

export interface CreateProjectInput {
  readonly code: string;
  readonly title: string;
  readonly client?: string;
  readonly discipline?: ProjectDiscipline;
  readonly engineer?: string;
  readonly revision?: string;
  readonly docStatus?: ProjectDocStatus;
  readonly revisionHistory?: readonly RevisionEntry[];
  readonly companyLogoDataUrl?: string | null;
  readonly notes?: string;
}

export interface AddRevisionInput {
  readonly rev: string;
  readonly date?: string;
  readonly status: ProjectDocStatus;
  readonly description: string;
  readonly by: string;
}

export interface ToggleBookmarkInput {
  readonly route: string;
  readonly moduleId: WorkbenchModuleId;
  readonly title: BilingualText;
  readonly subtitle?: BilingualText;
  readonly standardCode?: string;
}

export interface ImportBackupResult {
  readonly ok: boolean;
  readonly error?: "invalid-json" | "invalid-schema" | "storage-error";
  readonly details?: string;
  readonly counts?: { projects: number; sheets: number; bookmarks: number };
}

export interface WorkbenchContextValue {
  readonly projects: readonly WorkbenchProject[];
  readonly calculationSheets: readonly CalculationSheet[];
  readonly bookmarks: readonly WorkbenchBookmark[];
  readonly activeProjectId: string | null;
  readonly hydrated: boolean;
  readonly storageError: string | null;
  setActiveProjectId: (id: string | null) => void;
  createProject: (input: CreateProjectInput) => WorkbenchProject;
  updateProject: (id: string, patch: Partial<CreateProjectInput>) => void;
  deleteProject: (id: string) => void;
  saveCalculation: (
    draft: CalculationSnapshotDraft,
    options?: { readonly projectId?: string; readonly userNote?: string },
  ) => {
    readonly project: WorkbenchProject;
    readonly sheet: CalculationSheet;
    readonly persistPromise: Promise<StorageResult<CalculationSheet>>;
  };
  updateCalculationNote: (sheetId: string, userNote: string) => void;
  toggleSheetFrozen: (sheetId: string) => void;
  deleteCalculation: (sheetId: string) => void;
  reorderCalculation: (projectId: string, sheetId: string, direction: "up" | "down") => void;
  addRevisionEntry: (projectId: string, entry: AddRevisionInput) => void;
  deleteRevisionEntry: (projectId: string, entryId: string) => void;
  toggleBookmark: (input: ToggleBookmarkInput) => boolean;
  updateBookmarkNote: (bookmarkId: string, note: string) => void;
  deleteBookmark: (bookmarkId: string) => void;
  isBookmarked: (route: string) => boolean;
  saveComparisonItemsToProject: (
    items: readonly ComparisonItemRecord[],
    projectId?: string,
  ) => { readonly project: WorkbenchProject; readonly sheet: CalculationSheet } | null;
  exportWorkspaceJson: (filterProjectId?: string) => string;
  importWorkspaceJson: (rawJson: string) => Promise<ImportBackupResult>;
}

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function buildDefaultProject(now: number): WorkbenchProject {
  return {
    id: makeId("prj"),
    code: "MTR-PRJ-001",
    title: "Default Engineering Project",
    client: "",
    discipline: "multi-discipline",
    engineer: "",
    revision: "Rev. 0",
    docStatus: "IFA",
    revisionHistory: [],
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}

export function buildComparisonSnapshotDraft(
  items: readonly ComparisonItemRecord[],
): CalculationSnapshotDraft | null {
  if (items.length === 0) return null;
  const inputs: CalculationFieldItem[] = items.map((item, idx) => ({
    label: {
      fa: `مورد ${idx + 1}`,
      en: `Item ${idx + 1}`,
    },
    value: item.code
      ? {
          fa: `${item.code} — ${item.title.fa}`,
          en: `${item.code} — ${item.title.en}`,
        }
      : item.title,
    isCode: false,
  }));

  const outputs: CalculationFieldItem[] = [];
  for (const item of items) {
    for (const prop of item.properties.slice(0, 6)) {
      outputs.push({
        label: {
          fa: `${item.code ?? item.title.fa} · ${prop.label.fa}`,
          en: `${item.code ?? item.title.en} · ${prop.label.en}`,
        },
        value: prop.value,
        isCode: prop.isCode,
      });
    }
  }

  const verifiedRefs = items
    .map((item) => item.standardRef)
    .filter((ref): ref is StandardReference => ref !== undefined && isVerifiedStandardRef(ref));

  const uniqueRefs = new Map<string, StandardReference>();
  for (const ref of verifiedRefs) {
    uniqueRefs.set(`${ref.standard}|${ref.edition}`, ref);
  }
  if (uniqueRefs.size === 0) {
    uniqueRefs.set(
      `${ISO_7200_STANDARD_REF.standard}|${ISO_7200_STANDARD_REF.edition}`,
      ISO_7200_STANDARD_REF,
    );
  }

  return {
    moduleId: "workbench",
    toolTitle: {
      fa: "مقایسه جانبی موارد مهندسی",
      en: "Side-by-Side Comparison Snapshot",
    },
    route: "/workbench?tab=projects",
    standardRefs: Array.from(uniqueRefs.values()),
    inputs,
    outputs,
  };
}

function normalizeSnapshotFields(fields: readonly CalculationFieldItem[]): CalculationFieldItem[] {
  return fields.map((f) => {
    if (f.isCode === false || typeof f.value !== "string") return f;
    return {
      ...f,
      value: toLatinDigits(f.value),
    };
  });
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function WorkbenchProvider({ children }: { readonly children: ReactNode }) {
  const [projects, setProjects] = useState<readonly WorkbenchProject[]>([]);
  const [calculationSheets, setCalculationSheets] = useState<readonly CalculationSheet[]>([]);
  const [bookmarks, setBookmarks] = useState<readonly WorkbenchBookmark[]>([]);
  const [activeProjectId, setActiveProjectIdState] = useState<string | null>(() =>
    readActiveProjectId(),
  );
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const projectsRef = useRef<readonly WorkbenchProject[]>([]);
  const sheetsRef = useRef<readonly CalculationSheet[]>([]);
  const bookmarksRef = useRef<readonly WorkbenchBookmark[]>([]);
  const activeProjectIdRef = useRef<string | null>(activeProjectId);
  const deletedProjectIdsRef = useRef<Set<string>>(new Set());
  const deletedSheetIdsRef = useRef<Set<string>>(new Set());
  const deletedBookmarkIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    void Promise.all([loadProjects(), loadCalculationSheets(), loadBookmarks()]).then(
      ([prjRes, sheetRes, bmRes]) => {
        if (!active) return;
        if (prjRes.ok) {
          const mergedProjectsMap = new Map<string, WorkbenchProject>();
          for (const p of prjRes.data) {
            if (!deletedProjectIdsRef.current.has(p.id)) {
              mergedProjectsMap.set(p.id, p);
            }
          }
          for (const local of projectsRef.current) {
            if (!deletedProjectIdsRef.current.has(local.id)) {
              mergedProjectsMap.set(local.id, local);
            }
          }
          const mergedProjects = Array.from(mergedProjectsMap.values()).sort(
            (a, b) => b.updatedAt - a.updatedAt,
          );
          projectsRef.current = mergedProjects;
          setProjects(mergedProjects);
          const currentActive = activeProjectIdRef.current;
          const nextActive =
            currentActive && mergedProjects.some((p) => p.id === currentActive)
              ? currentActive
              : (mergedProjects[0]?.id ?? null);
          activeProjectIdRef.current = nextActive;
          setActiveProjectIdState(nextActive);
          writeActiveProjectId(nextActive);
        }
        if (sheetRes.ok) {
          const mergedSheetsMap = new Map<string, CalculationSheet>();
          for (const s of sheetRes.data) {
            if (
              !deletedSheetIdsRef.current.has(s.id) &&
              !deletedProjectIdsRef.current.has(s.projectId)
            ) {
              mergedSheetsMap.set(s.id, s);
            }
          }
          for (const local of sheetsRef.current) {
            if (
              !deletedSheetIdsRef.current.has(local.id) &&
              !deletedProjectIdsRef.current.has(local.projectId)
            ) {
              mergedSheetsMap.set(local.id, local);
            }
          }
          const mergedSheets = Array.from(mergedSheetsMap.values()).sort(
            (a, b) => a.order - b.order || a.createdAt - b.createdAt,
          );
          sheetsRef.current = mergedSheets;
          setCalculationSheets(mergedSheets);
        }
        if (bmRes.ok) {
          const persisted = bmRes.data.filter((b) => !deletedBookmarkIdsRef.current.has(b.id));
          const local = bookmarksRef.current.filter(
            (b) => !deletedBookmarkIdsRef.current.has(b.id),
          );
          const mergedBookmarks = deduplicateBookmarksByRoute([...persisted, ...local]);
          bookmarksRef.current = mergedBookmarks;
          setBookmarks(mergedBookmarks);
        }
        const firstErr = !prjRes.ok
          ? prjRes.error
          : !sheetRes.ok
            ? sheetRes.error
            : !bmRes.ok
              ? bmRes.error
              : null;
        if (firstErr) setStorageError(firstErr);
        setHydrated(true);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const setActiveProjectId = useCallback((id: string | null) => {
    activeProjectIdRef.current = id;
    setActiveProjectIdState(id);
    writeActiveProjectId(id);
  }, []);

  const createProject = useCallback((input: CreateProjectInput): WorkbenchProject => {
    const now = Date.now();
    const project: WorkbenchProject = {
      id: makeId("prj"),
      code: input.code.trim() || "MTR-PRJ-001",
      title: input.title.trim() || "Untitled Project",
      client: (input.client ?? "").trim(),
      discipline: input.discipline ?? "multi-discipline",
      engineer: (input.engineer ?? "").trim(),
      revision: (input.revision ?? "Rev. 0").trim() || "Rev. 0",
      docStatus: input.docStatus ?? "IFA",
      revisionHistory: input.revisionHistory ? [...input.revisionHistory] : [],
      companyLogoDataUrl: sanitizeCompanyLogoDataUrl(input.companyLogoDataUrl),
      notes: (input.notes ?? "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    const nextProjects = [project, ...projectsRef.current];
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    activeProjectIdRef.current = project.id;
    setActiveProjectIdState(project.id);
    writeActiveProjectId(project.id);
    void upsertProject(project).then((res) => {
      if (!res.ok) setStorageError(res.error);
    });
    return project;
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<CreateProjectInput>) => {
    const nextProjects = projectsRef.current.map((p) => {
      if (p.id !== id) return p;
      const nextLogo =
        patch.companyLogoDataUrl === null
          ? undefined
          : patch.companyLogoDataUrl !== undefined
            ? sanitizeCompanyLogoDataUrl(patch.companyLogoDataUrl)
            : p.companyLogoDataUrl;
      const updated: WorkbenchProject = {
        ...p,
        code: patch.code !== undefined ? patch.code.trim() || p.code : p.code,
        title: patch.title !== undefined ? patch.title.trim() || p.title : p.title,
        client: patch.client !== undefined ? patch.client.trim() : p.client,
        discipline: patch.discipline ?? p.discipline,
        engineer: patch.engineer !== undefined ? patch.engineer.trim() : p.engineer,
        revision: patch.revision !== undefined ? patch.revision.trim() || p.revision : p.revision,
        docStatus: patch.docStatus ?? p.docStatus ?? "IFA",
        revisionHistory: patch.revisionHistory
          ? [...patch.revisionHistory]
          : (p.revisionHistory ?? []),
        companyLogoDataUrl: nextLogo,
        notes: patch.notes !== undefined ? patch.notes : p.notes,
        updatedAt: Date.now(),
      };
      void upsertProject(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
  }, []);

  const deleteProject = useCallback((id: string) => {
    deletedProjectIdsRef.current.add(id);
    for (const s of sheetsRef.current) {
      if (s.projectId === id) {
        deletedSheetIdsRef.current.add(s.id);
      }
    }
    const nextProjects = projectsRef.current.filter((p) => p.id !== id);
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    if (activeProjectIdRef.current === id) {
      const fallback = nextProjects[0]?.id ?? null;
      activeProjectIdRef.current = fallback;
      setActiveProjectIdState(fallback);
      writeActiveProjectId(fallback);
    }
    const nextSheets = sheetsRef.current.filter((s) => s.projectId !== id);
    sheetsRef.current = nextSheets;
    setCalculationSheets(nextSheets);
    void deleteProjectCascade(id).then((res) => {
      if (!res.ok) setStorageError(res.error);
    });
  }, []);

  const saveCalculation = useCallback(
    (
      draft: CalculationSnapshotDraft,
      options?: { readonly projectId?: string; readonly userNote?: string },
    ) => {
      const now = Date.now();
      const currentProjects = projectsRef.current;
      const currentActive = activeProjectIdRef.current;

      let targetProject =
        (options?.projectId
          ? currentProjects.find((p) => p.id === options.projectId)
          : currentActive
            ? currentProjects.find((p) => p.id === currentActive)
            : currentProjects[0]) ?? null;

      if (!targetProject) {
        const created = buildDefaultProject(now);
        targetProject = created;
        const nextProjects = [created, ...currentProjects];
        projectsRef.current = nextProjects;
        setProjects(nextProjects);
        activeProjectIdRef.current = created.id;
        setActiveProjectIdState(created.id);
        writeActiveProjectId(created.id);
        void upsertProject(created).then((res) => {
          if (!res.ok) setStorageError(res.error);
        });
      } else {
        const bumped: WorkbenchProject = { ...targetProject, updatedAt: now };
        targetProject = bumped;
        const nextProjects = currentProjects.map((p) => (p.id === bumped.id ? bumped : p));
        projectsRef.current = nextProjects;
        setProjects(nextProjects);
        void upsertProject(bumped).then((res) => {
          if (!res.ok) setStorageError(res.error);
        });
      }

      const projectSheets = sheetsRef.current.filter((s) => s.projectId === targetProject.id);
      const nextOrder =
        projectSheets.length > 0 ? Math.max(...projectSheets.map((s) => s.order)) + 1 : 0;

      const sheet: CalculationSheet = {
        id: makeId("calc"),
        projectId: targetProject.id,
        moduleId: draft.moduleId,
        toolTitle: {
          fa: draft.toolTitle.fa,
          en: toLatinDigits(draft.toolTitle.en),
        },
        route: normalizeBookmarkRoute(draft.route),
        standardRefs: [...draft.standardRefs],
        inputs: normalizeSnapshotFields(draft.inputs),
        outputs: normalizeSnapshotFields(draft.outputs),
        verdict: draft.verdict,
        userNote: (options?.userNote ?? "").trim(),
        frozen: false,
        order: nextOrder,
        createdAt: now,
        updatedAt: now,
      };

      const nextSheets = [...sheetsRef.current, sheet];
      sheetsRef.current = nextSheets;
      setCalculationSheets(nextSheets);
      const persistPromise = upsertCalculationSheet(sheet);
      void persistPromise.then((res) => {
        if (!res.ok) setStorageError(res.error);
      });

      return { project: targetProject, sheet, persistPromise };
    },
    [],
  );

  const updateCalculationNote = useCallback((sheetId: string, userNote: string) => {
    const nextSheets = sheetsRef.current.map((s) => {
      if (s.id !== sheetId || s.frozen) return s;
      const updated: CalculationSheet = { ...s, userNote, updatedAt: Date.now() };
      void upsertCalculationSheet(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    sheetsRef.current = nextSheets;
    setCalculationSheets(nextSheets);
  }, []);

  const toggleSheetFrozen = useCallback((sheetId: string) => {
    const nextSheets = sheetsRef.current.map((s) => {
      if (s.id !== sheetId) return s;
      const updated: CalculationSheet = { ...s, frozen: !s.frozen, updatedAt: Date.now() };
      void upsertCalculationSheet(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    sheetsRef.current = nextSheets;
    setCalculationSheets(nextSheets);
  }, []);

  const deleteCalculation = useCallback((sheetId: string) => {
    const target = sheetsRef.current.find((s) => s.id === sheetId);
    if (!target || target.frozen) return;
    deletedSheetIdsRef.current.add(sheetId);
    const nextSheets = sheetsRef.current.filter((s) => s.id !== sheetId);
    sheetsRef.current = nextSheets;
    setCalculationSheets(nextSheets);
    void deleteCalculationSheet(sheetId).then((res) => {
      if (!res.ok) setStorageError(res.error);
    });
  }, []);

  const reorderCalculation = useCallback(
    (projectId: string, sheetId: string, direction: "up" | "down") => {
      const prev = sheetsRef.current;
      const group = prev
        .filter((s) => s.projectId === projectId)
        .sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
      const idx = group.findIndex((s) => s.id === sheetId);
      if (idx === -1) return;
      const moved = group[idx];
      if (!moved || moved.frozen) return;
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= group.length) return;
      const neighbor = group[swapIdx];
      if (!neighbor || neighbor.frozen) return;
      const reordered = [...group];
      reordered[idx] = neighbor;
      reordered[swapIdx] = moved;
      const normalized = reordered.map((s, order) => ({ ...s, order, updatedAt: Date.now() }));
      void bulkUpsertCalculationSheets(normalized).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      const byId = new Map(normalized.map((s) => [s.id, s]));
      const nextSheets = prev.map((s) => byId.get(s.id) ?? s);
      sheetsRef.current = nextSheets;
      setCalculationSheets(nextSheets);
    },
    [],
  );

  const addRevisionEntry = useCallback((projectId: string, entry: AddRevisionInput) => {
    const revClean = entry.rev.trim();
    if (!revClean) return;
    const nextEntry: RevisionEntry = {
      id: makeId("rev"),
      rev: revClean,
      date: (entry.date ?? new Date().toISOString().slice(0, 10)).trim(),
      status: entry.status,
      description: entry.description.trim(),
      by: entry.by.trim(),
    };
    const nextProjects = projectsRef.current.map((p) => {
      if (p.id !== projectId) return p;
      const updated: WorkbenchProject = {
        ...p,
        revision: revClean,
        docStatus: entry.status,
        revisionHistory: [...(p.revisionHistory ?? []), nextEntry],
        updatedAt: Date.now(),
      };
      void upsertProject(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
  }, []);

  const deleteRevisionEntry = useCallback((projectId: string, entryId: string) => {
    const nextProjects = projectsRef.current.map((p) => {
      if (p.id !== projectId) return p;
      const updated: WorkbenchProject = {
        ...p,
        revisionHistory: (p.revisionHistory ?? []).filter((r) => r.id !== entryId),
        updatedAt: Date.now(),
      };
      void upsertProject(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
  }, []);

  const isBookmarked = useCallback((route: string) => {
    const normalized = normalizeBookmarkRoute(route);
    return bookmarksRef.current.some((b) => normalizeBookmarkRoute(b.route) === normalized);
  }, []);

  const toggleBookmark = useCallback((input: ToggleBookmarkInput): boolean => {
    const normalized = normalizeBookmarkRoute(input.route);
    const existing = bookmarksRef.current.find(
      (b) => normalizeBookmarkRoute(b.route) === normalized,
    );
    if (existing) {
      deletedBookmarkIdsRef.current.add(existing.id);
      const nextBookmarks = bookmarksRef.current.filter((b) => b.id !== existing.id);
      bookmarksRef.current = nextBookmarks;
      setBookmarks(nextBookmarks);
      void deleteBookmarkRecord(existing.id).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return false;
    }
    const next: WorkbenchBookmark = {
      id: makeId("bm"),
      route: normalized,
      moduleId: input.moduleId,
      title: input.title,
      subtitle: input.subtitle,
      standardCode: input.standardCode,
      note: "",
      createdAt: Date.now(),
    };
    const nextBookmarks = deduplicateBookmarksByRoute([next, ...bookmarksRef.current]);
    bookmarksRef.current = nextBookmarks;
    setBookmarks(nextBookmarks);
    void upsertBookmark(next).then((res) => {
      if (!res.ok) setStorageError(res.error);
    });
    return true;
  }, []);

  const updateBookmarkNote = useCallback((bookmarkId: string, note: string) => {
    const nextBookmarks = bookmarksRef.current.map((b) => {
      if (b.id !== bookmarkId) return b;
      const updated: WorkbenchBookmark = { ...b, note };
      void upsertBookmark(updated).then((res) => {
        if (!res.ok) setStorageError(res.error);
      });
      return updated;
    });
    bookmarksRef.current = nextBookmarks;
    setBookmarks(nextBookmarks);
  }, []);

  const deleteBookmark = useCallback((bookmarkId: string) => {
    deletedBookmarkIdsRef.current.add(bookmarkId);
    const nextBookmarks = bookmarksRef.current.filter((b) => b.id !== bookmarkId);
    bookmarksRef.current = nextBookmarks;
    setBookmarks(nextBookmarks);
    void deleteBookmarkRecord(bookmarkId).then((res) => {
      if (!res.ok) setStorageError(res.error);
    });
  }, []);

  const saveComparisonItemsToProject = useCallback(
    (items: readonly ComparisonItemRecord[], projectId?: string) => {
      const draft = buildComparisonSnapshotDraft(items);
      if (!draft) return null;
      return saveCalculation(draft, { projectId });
    },
    [saveCalculation],
  );

  const exportWorkspaceJson = useCallback(
    (filterProjectId?: string): string => {
      const targetProjects = filterProjectId
        ? projects.filter((p) => p.id === filterProjectId)
        : [...projects];
      const projectIds = new Set(targetProjects.map((p) => p.id));
      const targetSheets = filterProjectId
        ? calculationSheets.filter((s) => projectIds.has(s.projectId))
        : [...calculationSheets];
      const targetBookmarks = filterProjectId ? [] : [...bookmarks];

      const payload: WorkspaceBackupPayload = {
        schemaVersion: 1,
        app: "METRA",
        exportedAt: new Date().toISOString(),
        projects: targetProjects,
        calculationSheets: targetSheets,
        bookmarks: targetBookmarks,
      };
      return JSON.stringify(payload, null, 2);
    },
    [bookmarks, calculationSheets, projects],
  );

  const importWorkspaceJson = useCallback(async (rawJson: string): Promise<ImportBackupResult> => {
    const parsed = parseWorkspaceBackup(rawJson);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error, details: parsed.details };
    }
    const writeRes = await importWorkspaceData(parsed.data);
    if (!writeRes.ok) {
      setStorageError(writeRes.error);
      return { ok: false, error: "storage-error", details: writeRes.error };
    }
    for (const p of parsed.data.projects) deletedProjectIdsRef.current.delete(p.id);
    for (const s of parsed.data.calculationSheets) deletedSheetIdsRef.current.delete(s.id);
    for (const b of parsed.data.bookmarks) deletedBookmarkIdsRef.current.delete(b.id);

    const mergedProjects = new Map(projectsRef.current.map((p) => [p.id, p]));
    for (const p of parsed.data.projects) mergedProjects.set(p.id, p);
    const nextProjects = Array.from(mergedProjects.values()).sort(
      (a, b) => b.updatedAt - a.updatedAt,
    );
    projectsRef.current = nextProjects;
    setProjects(nextProjects);

    const mergedSheets = new Map(sheetsRef.current.map((s) => [s.id, s]));
    for (const s of parsed.data.calculationSheets) mergedSheets.set(s.id, s);
    const nextSheets = Array.from(mergedSheets.values()).sort(
      (a, b) => a.order - b.order || a.createdAt - b.createdAt,
    );
    sheetsRef.current = nextSheets;
    setCalculationSheets(nextSheets);

    const nextBookmarks = deduplicateBookmarksByRoute([
      ...bookmarksRef.current,
      ...parsed.data.bookmarks,
    ]);
    bookmarksRef.current = nextBookmarks;
    setBookmarks(nextBookmarks);

    if (!activeProjectIdRef.current) {
      const firstId = parsed.data.projects[0]?.id ?? null;
      activeProjectIdRef.current = firstId;
      setActiveProjectIdState(firstId);
      writeActiveProjectId(firstId);
    }
    return { ok: true, counts: writeRes.data };
  }, []);

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      projects,
      calculationSheets,
      bookmarks,
      activeProjectId,
      hydrated,
      storageError,
      setActiveProjectId,
      createProject,
      updateProject,
      deleteProject,
      saveCalculation,
      updateCalculationNote,
      toggleSheetFrozen,
      deleteCalculation,
      reorderCalculation,
      addRevisionEntry,
      deleteRevisionEntry,
      toggleBookmark,
      updateBookmarkNote,
      deleteBookmark,
      isBookmarked,
      saveComparisonItemsToProject,
      exportWorkspaceJson,
      importWorkspaceJson,
    }),
    [
      projects,
      calculationSheets,
      bookmarks,
      activeProjectId,
      hydrated,
      storageError,
      setActiveProjectId,
      createProject,
      updateProject,
      deleteProject,
      saveCalculation,
      updateCalculationNote,
      toggleSheetFrozen,
      deleteCalculation,
      reorderCalculation,
      addRevisionEntry,
      deleteRevisionEntry,
      toggleBookmark,
      updateBookmarkNote,
      deleteBookmark,
      isBookmarked,
      saveComparisonItemsToProject,
      exportWorkspaceJson,
      importWorkspaceJson,
    ],
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

export function useWorkbench(): WorkbenchContextValue {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error("useWorkbench must be used inside WorkbenchProvider");
  }
  return ctx;
}
