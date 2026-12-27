import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { toPersianDigits } from "@metra/engineering-core";
import type { GlossaryEntry } from "@metra/engineering-core/reference-wiki";
import { GLOSSARY_REF, VALIDATED_GLOSSARY } from "@metra/standards-data/reference-wiki";
import {
  STANDARDS_GUIDE_ENTRIES,
  STANDARD_REF as STANDARDS_GUIDE_REF,
} from "@metra/standards-data/standards-guide";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export type EncyclopediaSubTab = "standards" | "glossary";

export interface EncyclopediaGlossaryTabProps {
  readonly subTab: EncyclopediaSubTab;
  readonly onChangeSubTab: (sub: EncyclopediaSubTab) => void;
  readonly initialQuery?: string;
}

type RegionFilter = "all" | "international" | "us" | "europe" | "iran";

function getRegionBadge(regionEn: string, isRtl: boolean): string {
  const r = regionEn.toLowerCase();
  if (r.includes("iran")) return isRtl ? "ایران" : "Iran";
  if (r.includes("japan")) return isRtl ? "ژاپن" : "Japan";
  if (r.includes("germany")) return isRtl ? "آلمان" : "Germany";
  if (r.includes("united kingdom") || r.includes("uk")) return isRtl ? "بریتانیا" : "UK";
  if (r.includes("russia")) return isRtl ? "روسیه" : "Russia";
  if (r.includes("united states") || r.includes("usa")) return isRtl ? "آمریکا" : "US";
  if (r.includes("europe") || r.includes("eu")) return isRtl ? "اروپا" : "Europe";
  return isRtl ? "بین‌المللی" : "International";
}

function matchesRegion(regionEn: string, filter: RegionFilter): boolean {
  if (filter === "all") return true;
  const r = regionEn.toLowerCase();
  if (filter === "iran") return r.includes("iran");
  if (filter === "us") return r.includes("united states") || r.includes("usa");
  if (filter === "europe") {
    return (
      r.includes("europe") ||
      r.includes("germany") ||
      r.includes("united kingdom") ||
      r.includes("russia") ||
      r.includes("eu")
    );
  }
  return r.includes("international") || r.includes("global") || r.includes("worldwide");
}

export function EncyclopediaGlossaryTab({
  subTab,
  onChangeSubTab,
  initialQuery,
}: EncyclopediaGlossaryTabProps) {
  const { t, isRtl } = useI18n();
  const [search, setSearch] = useState(initialQuery ?? "");
  const [region, setRegion] = useState<RegionFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredStandards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STANDARDS_GUIDE_ENTRIES.filter((entry) => {
      if (!matchesRegion(entry.region.en, region)) return false;
      if (!q) return true;
      return (
        entry.acronym.toLowerCase().includes(q) ||
        entry.fullName.en.toLowerCase().includes(q) ||
        entry.fullName.fa.toLowerCase().includes(q) ||
        entry.summary.en.toLowerCase().includes(q) ||
        entry.summary.fa.toLowerCase().includes(q) ||
        entry.examples.some((ex) => ex.code.toLowerCase().includes(q))
      );
    });
  }, [region, search]);

  const glossaryColumns: readonly EngineeringTableColumn<GlossaryEntry>[] = useMemo(
    () => [
      {
        id: "term",
        header: isRtl ? "اصطلاح / مخفف" : "Term / Acronym",
        nowrap: true,
        sortValue: (r) => r.term,
        render: (r) => <TechValue className="font-semibold text-accent">{r.term}</TechValue>,
      },
      {
        id: "fullForm",
        header: isRtl ? "عنوان کامل" : "Full Name",
        sortValue: (r) => t(r.fullForm),
        render: (r) => (
          <div className="min-w-[140px]">
            <div className="text-xs font-semibold text-ink">
              {renderBidiProse(t(r.fullForm), isRtl)}
            </div>
            {isRtl ? (
              <div className="text-start text-[10px] text-ink-subtle">
                <bdi dir="ltr">{r.fullForm.en}</bdi>
              </div>
            ) : null}
          </div>
        ),
      },
      {
        id: "discipline",
        header: isRtl ? "حوزه" : "Discipline",
        nowrap: true,
        render: (r) => <TechValue className="text-[11px] text-ink-muted">{r.discipline}</TechValue>,
      },
      {
        id: "definition",
        header: isRtl ? "تعریف کاربردی" : "Engineering Definition",
        render: (r) => (
          <span className="text-xs leading-relaxed text-ink-muted">
            {renderBidiProse(t(r.definition), isRtl)}
          </span>
        ),
      },
    ],
    [isRtl, t],
  );

  const stdCount = STANDARDS_GUIDE_ENTRIES.length;
  const stdCountFa = toPersianDigits(String(stdCount));
  const glossaryCount = VALIDATED_GLOSSARY.length;
  const glossaryCountFa = toPersianDigits(String(glossaryCount));

  return (
    <div className="flex flex-col gap-5">
      <SegmentedControl
        ariaLabel={isRtl ? "بخش دانشنامه" : "Encyclopedia Section"}
        size="sm"
        fullWidth
        value={subTab}
        onChange={onChangeSubTab}
        options={[
          {
            value: "standards",
            label: isRtl
              ? `دانشنامه استانداردها (${stdCountFa})`
              : `Standards Encyclopedia (${stdCount})`,
          },
          {
            value: "glossary",
            label: isRtl
              ? `واژه‌نامه مهندسی (${glossaryCountFa})`
              : `Engineering Glossary (${glossaryCount})`,
          },
        ]}
        dataTestId="wiki-encyclopedia-subtabs"
      />

      {subTab === "standards" ? (
        <SurfaceCard
          code={`STD-${stdCount}`}
          title={
            isRtl
              ? `دانشنامه تعاملی ${stdCountFa} نهاد استاندارد صنعتی و نیروگاهی`
              : `Interactive ${stdCount}-Body Engineering Standards Encyclopedia`
          }
          subtitle={
            isRtl
              ? "توضیح ساده به زبان فارسی و انگلیسی همراه با نحوه خواندن کدها و مثال‌های واقعی"
              : "Plain-language bilingual guide with code-reading rules and real plant examples"
          }
          headerAction={<StandardBadge refData={STANDARDS_GUIDE_REF} />}
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="wiki-std-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isRtl
                    ? "جستجو (مثلاً ASTM، TEMA، ISIRI، KKS)..."
                    : "Search ASTM, TEMA, ISIRI, KKS..."
                }
                className="metra-control-border border-border bg-surface-recessed text-ink placeholder:text-ink-subtle w-full rounded-[var(--radius-control)] py-2 ps-8 pe-3 text-xs"
              />
            </div>

            <fieldset className="flex flex-wrap gap-1.5 border-0 p-0">
              <legend className="sr-only">{isRtl ? "فیلتر منطقه" : "Filter by region"}</legend>
              {(
                [
                  ["all", isRtl ? "همه" : "All"],
                  ["international", isRtl ? "بین‌المللی" : "Global"],
                  ["us", isRtl ? "آمریکا" : "US"],
                  ["europe", isRtl ? "اروپا" : "Europe"],
                  ["iran", isRtl ? "ایران" : "Iran"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={region === id}
                  onClick={() => setRegion(id)}
                  className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                    region === id
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong"
                  }`.trim()}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredStandards.map((entry) => {
              const expanded = expandedId === entry.id || filteredStandards.length <= 3;
              return (
                <div
                  key={entry.id}
                  className="rounded-[var(--radius-card)] metra-border border-border bg-surface-recessed p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <TechValue className="text-sm font-bold text-accent">
                        {entry.acronym}
                      </TechValue>
                      <h3 className="mt-0.5 text-xs font-semibold text-ink">{t(entry.fullName)}</h3>
                      <p className="text-[10px] text-ink-subtle">{t(entry.region)}</p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-[var(--radius-control)] metra-border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                      {getRegionBadge(entry.region.en, isRtl)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {renderBidiProse(t(entry.summary), isRtl)}
                  </p>
                  {expanded ? (
                    <div className="mt-3 flex flex-col gap-2 metra-border-t border-border pt-2.5 text-[11px]">
                      <div>
                        <span className="font-semibold text-ink">
                          {isRtl ? "نحوه خواندن کدها: " : "How to read codes: "}
                        </span>
                        <span className="text-ink-muted">
                          {renderBidiProse(t(entry.howToRead), isRtl)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        {entry.examples.map((ex) => (
                          <div
                            key={ex.code}
                            className="rounded bg-surface px-2 py-1 metra-border border-border"
                          >
                            <TechValue className="font-semibold text-accent">{ex.code}</TechValue>
                            <span className="mx-1.5 text-ink-subtle">·</span>
                            <span className="text-ink-muted">
                              {renderBidiProse(t(ex.meaning), isRtl)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {filteredStandards.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : entry.id)}
                      className="mt-2 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                    >
                      {expanded
                        ? isRtl
                          ? "بستن جزئیات"
                          : "Hide details"
                        : isRtl
                          ? "نحوه خواندن کدها و مثال‌ها"
                          : "How to read & examples"}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      ) : (
        <SurfaceCard
          code="GLOSSARY"
          title={
            isRtl
              ? "واژه‌نامه دوزبانه اصطلاحات مهندسی و نیروگاهی"
              : "Bilingual Industrial Engineering Glossary"
          }
          headerAction={<StandardBadge refData={GLOSSARY_REF} />}
        >
          <EngineeringTable
            rows={VALIDATED_GLOSSARY}
            columns={glossaryColumns}
            initialQuery={initialQuery}
            searchTextForRow={(r) =>
              `${r.term} ${r.fullForm.en} ${r.fullForm.fa} ${r.definition.en} ${r.definition.fa} ${r.discipline}`
            }
          />
        </SurfaceCard>
      )}
    </div>
  );
}
