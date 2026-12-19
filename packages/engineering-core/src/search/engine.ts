import type { AnyStandardReference } from "../standards.js";
import { compactForSearch, normalizeForSearch } from "../text/normalize.js";
import type { BilingualText, Locale } from "../types.js";

export type SearchEntryKind = "module" | "tool" | "standard" | "constant" | "dataset" | "action";

export interface SearchEntry {
  readonly id: string;
  readonly kind: SearchEntryKind;
  readonly moduleId?: string;
  readonly route?: string;
  readonly code?: string;
  readonly order?: number;
  readonly title: BilingualText;
  readonly titleIsLtr?: boolean;
  readonly subtitle?: BilingualText;
  readonly subtitleIsLtr?: boolean;
  readonly keywords?: readonly string[];
  readonly standardRef?: AnyStandardReference;
  readonly actionId?: string;
}

export interface SearchResult {
  readonly entry: SearchEntry;
  readonly score: number;
}

export interface SearchOptions {
  readonly limit?: number;
  readonly moduleId?: string;
  readonly kind?: SearchEntryKind;
  readonly preferredLocale?: Locale;
}

export interface SearchIndex {
  readonly size: number;
  search(query: string, options?: SearchOptions): readonly SearchResult[];
}

interface IndexedEntry {
  readonly entry: SearchEntry;
  readonly codeNorm: string;
  readonly codeCompact: string;
  readonly titleFaNorm: string;
  readonly titleEnNorm: string;
  readonly titleFaCompact: string;
  readonly titleEnCompact: string;
  readonly subtitleFaNorm: string;
  readonly subtitleEnNorm: string;
  readonly keywordsNorm: readonly string[];
  readonly keywordsCompact: readonly string[];
  readonly standardNorm: string;
  readonly haystackNorm: string;
  readonly haystackCompact: string;
}

const KIND_PRIORITY: Record<SearchEntryKind, number> = {
  module: 6,
  tool: 5,
  action: 4,
  constant: 3,
  dataset: 2,
  standard: 1,
};

function includesWordBoundary(text: string, token: string): boolean {
  if (!text || !token) return false;
  if (text.startsWith(`${token} `)) return true;
  if (text.includes(` ${token}`)) return true;
  return false;
}

function buildIndexedEntry(entry: SearchEntry): IndexedEntry {
  const codeNorm = entry.code ? normalizeForSearch(entry.code) : "";
  const codeCompact = entry.code ? compactForSearch(entry.code) : "";
  const titleFaNorm = normalizeForSearch(entry.title.fa);
  const titleEnNorm = normalizeForSearch(entry.title.en);
  const titleFaCompact = compactForSearch(entry.title.fa);
  const titleEnCompact = compactForSearch(entry.title.en);
  const subtitleFaNorm = entry.subtitle ? normalizeForSearch(entry.subtitle.fa) : "";
  const subtitleEnNorm = entry.subtitle ? normalizeForSearch(entry.subtitle.en) : "";
  const keywordsNorm = (entry.keywords ?? []).map((kw) => normalizeForSearch(kw)).filter(Boolean);
  const keywordsCompact = (entry.keywords ?? []).map((kw) => compactForSearch(kw)).filter(Boolean);
  const standardNorm = entry.standardRef
    ? normalizeForSearch(`${entry.standardRef.standard} ${entry.standardRef.publisher}`)
    : "";

  const parts = [
    codeNorm,
    titleFaNorm,
    titleEnNorm,
    subtitleFaNorm,
    subtitleEnNorm,
    standardNorm,
    ...keywordsNorm,
  ].filter(Boolean);

  const haystackNorm = parts.join(" ");
  const haystackCompact = [
    codeCompact,
    titleFaCompact,
    titleEnCompact,
    compactForSearch(subtitleFaNorm),
    compactForSearch(subtitleEnNorm),
    compactForSearch(standardNorm),
    ...keywordsCompact,
  ]
    .filter(Boolean)
    .join("");

  return {
    entry,
    codeNorm,
    codeCompact,
    titleFaNorm,
    titleEnNorm,
    titleFaCompact,
    titleEnCompact,
    subtitleFaNorm,
    subtitleEnNorm,
    keywordsNorm,
    keywordsCompact,
    standardNorm,
    haystackNorm,
    haystackCompact,
  };
}

function scoreToken(
  item: IndexedEntry,
  token: string,
  tokenCompact: string,
  preferredLocale?: Locale,
): number {
  const matchesNorm = item.haystackNorm.includes(token);
  const matchesCompact = tokenCompact.length > 0 && item.haystackCompact.includes(tokenCompact);
  if (!matchesNorm && !matchesCompact) {
    return -1;
  }

  let best = 0;

  // Code matches
  if (item.codeNorm === token || (tokenCompact.length > 0 && item.codeCompact === tokenCompact)) {
    best = Math.max(best, 1000);
  } else if (
    item.codeNorm.startsWith(token) ||
    (tokenCompact.length > 0 && item.codeCompact.startsWith(tokenCompact))
  ) {
    best = Math.max(best, 800);
  } else if (item.codeNorm.includes(token)) {
    best = Math.max(best, 140);
  }

  // Title matches
  const titleNorms = [
    { locale: "fa" as const, norm: item.titleFaNorm, compact: item.titleFaCompact },
    { locale: "en" as const, norm: item.titleEnNorm, compact: item.titleEnCompact },
  ];
  for (const titleItem of titleNorms) {
    let score = 0;
    if (
      titleItem.norm === token ||
      (tokenCompact.length > 0 && titleItem.compact === tokenCompact)
    ) {
      score = 700;
    } else if (
      titleItem.norm.startsWith(token) ||
      (tokenCompact.length > 0 && titleItem.compact.startsWith(tokenCompact))
    ) {
      score = 500;
    } else if (includesWordBoundary(titleItem.norm, token)) {
      score = 350;
    } else if (titleItem.norm.includes(token)) {
      score = 220;
    } else if (tokenCompact.length > 0 && titleItem.compact.includes(tokenCompact)) {
      score = 180;
    }
    if (score > 0 && preferredLocale === titleItem.locale) {
      score += 15;
    }
    best = Math.max(best, score);
  }

  // Keyword & standard matches
  for (let i = 0; i < item.keywordsNorm.length; i++) {
    const kw = item.keywordsNorm[i] ?? "";
    const kwC = item.keywordsCompact[i] ?? "";
    if (kw === token || (tokenCompact.length > 0 && kwC === tokenCompact)) {
      best = Math.max(best, 260);
    } else if (kw.includes(token) || (tokenCompact.length > 0 && kwC.includes(tokenCompact))) {
      best = Math.max(best, 140);
    }
  }
  if (item.standardNorm.includes(token)) {
    best = Math.max(best, 150);
  }

  // Subtitle fallback
  if (item.subtitleFaNorm.includes(token) || item.subtitleEnNorm.includes(token)) {
    best = Math.max(best, 90);
  }

  if (best === 0 && matchesCompact) {
    best = 80;
  }

  return best;
}

export function createSearchIndex(entries: readonly SearchEntry[]): SearchIndex {
  const indexed = entries.map(buildIndexedEntry);

  return {
    size: indexed.length,
    search(query: string, options: SearchOptions = {}): readonly SearchResult[] {
      const { limit = 20, moduleId, kind, preferredLocale } = options;
      const filtered = indexed.filter((item) => {
        if (moduleId && item.entry.moduleId !== moduleId) return false;
        if (kind && item.entry.kind !== kind) return false;
        return true;
      });

      const normQuery = normalizeForSearch(query);
      if (!normQuery) {
        return filtered
          .map((item) => ({
            entry: item.entry,
            score: KIND_PRIORITY[item.entry.kind] * 100,
          }))
          .sort((a, b) => {
            const orderA = a.entry.order ?? Number.POSITIVE_INFINITY;
            const orderB = b.entry.order ?? Number.POSITIVE_INFINITY;
            if (orderA !== orderB) return orderA - orderB;
            if (b.score !== a.score) return b.score - a.score;
            return a.entry.id.localeCompare(b.entry.id);
          })
          .slice(0, limit);
      }

      const compactQuery = compactForSearch(query);
      const tokens = normQuery.split(" ").filter(Boolean);
      const results: SearchResult[] = [];

      for (const item of filtered) {
        let totalScore = 0;
        let allMatched = true;
        for (const token of tokens) {
          const tokenScore = scoreToken(item, token, compactForSearch(token), preferredLocale);
          if (tokenScore < 0) {
            allMatched = false;
            break;
          }
          totalScore += tokenScore;
        }

        if (!allMatched) {
          continue;
        }

        // Exact full-query bonus
        if (
          item.codeNorm === normQuery ||
          (compactQuery.length > 0 && item.codeCompact === compactQuery)
        ) {
          totalScore += 500;
        } else if (
          item.titleFaNorm === normQuery ||
          item.titleEnNorm === normQuery ||
          (compactQuery.length > 0 &&
            (item.titleFaCompact === compactQuery || item.titleEnCompact === compactQuery))
        ) {
          totalScore += 350;
        }

        totalScore += KIND_PRIORITY[item.entry.kind] * 5;
        results.push({ entry: item.entry, score: totalScore });
      }

      results.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.entry.id.localeCompare(b.entry.id);
      });

      return results.slice(0, limit);
    },
  };
}
