import { describe, expect, it } from "vitest";
import { createSearchIndex, type SearchEntry } from "../search/engine.js";
import { defineStandardRef } from "../standards.js";

const NIST_REF = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  verifiedByTest: true,
});

const SAMPLE_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-converter",
    kind: "module",
    moduleId: "converter",
    route: "/converter",
    code: "MOD-01",
    title: { fa: "مبدل جامع واحدها", en: "Universal Unit Converter" },
    subtitle: { fa: "تبدیل دقیق واحدهای مهندسی", en: "Exact engineering unit conversion" },
    keywords: ["pressure", "فشار", "psi", "bar"],
  },
  {
    id: "const-c",
    kind: "constant",
    moduleId: "converter",
    code: "c",
    title: { fa: "سرعت نور در خلأ", en: "Speed of light in vacuum" },
    subtitle: { fa: "ثابت بنیادی SI", en: "SI defining constant" },
    keywords: ["سرعت نور", "می‌توان", "299792458"],
    standardRef: NIST_REF,
  },
  {
    id: "std-nist-bar",
    kind: "standard",
    moduleId: "converter",
    code: "NIST-BAR",
    title: { fa: "تبدیل بار به پاسکال", en: "Bar to Pascal Factor" },
    keywords: ["100000", "ضریب"],
    standardRef: NIST_REF,
  },
];

describe("Bilingual search index", () => {
  const index = createSearchIndex(SAMPLE_ENTRIES);

  it("returns sorted entries for empty query respecting explicit order", () => {
    const [modEntry, constEntry, stdEntry] = SAMPLE_ENTRIES;
    expect(modEntry && constEntry && stdEntry).toBeDefined();
    if (!modEntry || !constEntry || !stdEntry) return;

    const orderedIndex = createSearchIndex([
      { ...stdEntry, order: 30 },
      { ...constEntry, order: 10 },
      { ...modEntry, order: 20 },
    ]);
    expect(orderedIndex.search("").map((r) => r.entry.id)).toEqual([
      "const-c",
      "mod-converter",
      "std-nist-bar",
    ]);

    const all = index.search("");
    expect(all.length).toBe(3);
    expect(all[0]?.entry.id).toBe("mod-converter");
  });

  it("normalizes Arabic forms and ZWNJ when querying in Persian", () => {
    const byArabic = index.search("تبديل");
    expect(byArabic.some((r) => r.entry.id === "mod-converter")).toBe(true);

    const byZwnj = index.search("خلأ");
    expect(byZwnj[0]?.entry.id).toBe("const-c");

    const byCompactZwnj = index.search("میتوان");
    expect(byCompactZwnj[0]?.entry.id).toBe("const-c");
  });

  it("ranks exact code matches above title/keyword matches", () => {
    const results = index.search("c");
    expect(results[0]?.entry.id).toBe("const-c");
  });

  it("supports multi-token queries and module/kind filtering", () => {
    const multi = index.search("nist pasc");
    expect(multi.length).toBe(1);
    expect(multi[0]?.entry.id).toBe("std-nist-bar");

    const filtered = index.search("", { kind: "constant" });
    expect(filtered.map((r) => r.entry.id)).toEqual(["const-c"]);
  });
});
