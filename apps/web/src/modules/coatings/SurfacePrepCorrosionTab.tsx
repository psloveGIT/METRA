import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  type CoatingSystemEntry,
  evaluateGalvanicPair,
  type SurfacePrepGrade,
} from "@metra/engineering-core/coatings";
import {
  CORROSION_REF,
  GALVANIC_REF,
  SSPC_NACE_PREP_REF,
  SURFACE_PREP_REF,
  VALIDATED_COATING_SYSTEMS,
  VALIDATED_CORROSIVITY,
  VALIDATED_GALVANIC_SERIES,
  VALIDATED_SURFACE_PREP,
} from "@metra/standards-data/coatings";
import { useEffect, useMemo, useState } from "react";
import { COATINGS_COPY } from "./copy";

export interface SurfacePrepCorrosionTabProps {
  readonly initialPrepQuery?: string;
  readonly initialCorrosivity?: string;
}

function buildSystemCompareItem(row: CoatingSystemEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "coatings",
    code: row.code,
    title: {
      fa: `سیستم پوشش ${row.corrosivity} (${row.durability})`,
      en: `Coating System ${row.corrosivity} (${row.durability})`,
    },
    standardRef: CORROSION_REF,
    properties: [
      {
        key: "corr",
        label: { fa: "رده خوردگی", en: "Corrosivity" },
        value: row.corrosivity,
        isCode: true,
      },
      {
        key: "dur",
        label: { fa: "دوام", en: "Durability" },
        value: row.durability,
        isCode: true,
      },
      {
        key: "prep",
        label: { fa: "آماده‌سازی سطح", en: "Surface Prep" },
        value: row.surfacePrep,
        isCode: true,
      },
      {
        key: "coats",
        label: { fa: "تعداد لایه", en: "Coats" },
        value: row.coatsCount,
        isCode: true,
      },
      {
        key: "ndft",
        label: { fa: "ضخامت NDFT (µm)", en: "Total NDFT (µm)" },
        value: row.ndftUm,
        isCode: true,
      },
      { key: "primer", label: { fa: "آستر", en: "Primer" }, value: row.primer },
      { key: "topcoat", label: { fa: "رویه", en: "Topcoat" }, value: row.topcoat },
    ],
  };
}

export function SurfacePrepCorrosionTab({
  initialPrepQuery,
  initialCorrosivity,
}: SurfacePrepCorrosionTabProps) {
  const { t, isRtl } = useI18n();
  const [corrFilter, setCorrFilter] = useState<string>(() => initialCorrosivity ?? "all");
  const [metalAId, setMetalAId] = useState<string>("galv-cs");
  const [metalBId, setMetalBId] = useState<string>("galv-316-pass");

  useEffect(() => {
    if (initialCorrosivity) {
      setCorrFilter(initialCorrosivity);
    }
  }, [initialCorrosivity]);

  const filteredSystems = useMemo(
    () =>
      corrFilter === "all"
        ? VALIDATED_COATING_SYSTEMS
        : VALIDATED_COATING_SYSTEMS.filter((s) => s.corrosivity === corrFilter),
    [corrFilter],
  );

  const galvanicResult = useMemo(() => {
    const a =
      VALIDATED_GALVANIC_SERIES.find((g) => g.id === metalAId) ?? VALIDATED_GALVANIC_SERIES[0];
    const b =
      VALIDATED_GALVANIC_SERIES.find((g) => g.id === metalBId) ?? VALIDATED_GALVANIC_SERIES[1];
    if (!a || !b) return null;
    return evaluateGalvanicPair(a, b);
  }, [metalAId, metalBId]);

  const prepColumns: readonly EngineeringTableColumn<SurfacePrepGrade>[] = useMemo(
    () => [
      {
        id: "iso",
        header: "ISO 8501-1",
        nowrap: true,
        render: (r) =>
          r.iso8501Label && isRtl ? (
            <span className="text-xs font-medium text-ink-muted">
              {renderBidiProse(t(r.iso8501Label), true)}
            </span>
          ) : (
            <TechValue className="font-semibold text-accent">
              {r.iso8501Label ? t(r.iso8501Label) : r.iso8501}
            </TechValue>
          ),
      },
      {
        id: "sspc",
        header: "SSPC-SP",
        nowrap: true,
        render: (r) => <TechValue>{r.sspc}</TechValue>,
      },
      {
        id: "nace",
        header: "NACE",
        nowrap: true,
        render: (r) => <TechValue>{r.nace}</TechValue>,
      },
      {
        id: "profile",
        header: isRtl ? "پروفیل زبری R_z" : "Profile R_z",
        nowrap: true,
        render: (r) =>
          r.profileRzLabel && isRtl ? (
            <span className="text-xs text-ink-muted">
              {renderBidiProse(t(r.profileRzLabel), true)}
            </span>
          ) : (
            <TechValue>{r.profileRzLabel ? t(r.profileRzLabel) : r.profileRzUm}</TechValue>
          ),
      },
      {
        id: "title",
        header: isRtl ? "شرح استاندارد" : "Grade & Description",
        render: (r) => (
          <div className="min-w-[180px]">
            <div className="text-xs font-semibold text-ink">
              {renderBidiProse(t(r.title), isRtl)}
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {renderBidiProse(t(r.description), isRtl)}
            </div>
          </div>
        ),
      },
      {
        id: "coatings",
        header: isRtl ? "کاربرد پوشش" : "Typical Coatings",
        render: (r) => (
          <span className="text-[11px] text-ink-muted">
            {renderBidiProse(t(r.typicalCoatings), isRtl)}
          </span>
        ),
      },
    ],
    [isRtl, t],
  );

  const systemColumns: readonly EngineeringTableColumn<CoatingSystemEntry>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد سیستم" : "System",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.code}</TechValue>,
      },
      {
        id: "corr",
        header: isRtl ? "رده" : "Cat.",
        nowrap: true,
        render: (r) => <TechValue>{`${r.corrosivity} (${r.durability})`}</TechValue>,
      },
      {
        id: "prep",
        header: isRtl ? "آماده‌سازی" : "Prep",
        nowrap: true,
        render: (r) => <TechValue>{r.surfacePrep}</TechValue>,
      },
      {
        id: "ndft",
        header: "NDFT (µm)",
        align: "end",
        nowrap: true,
        sortValue: (r) => r.ndftUm,
        render: (r) => <TechValue className="font-semibold">{r.ndftUm}</TechValue>,
      },
      {
        id: "layers",
        header: isRtl ? "لایه‌ها" : "Coat Layers",
        render: (r) => (
          <div className="min-w-[180px] text-[11px] text-ink-muted">
            <div>{renderBidiProse(t(r.primer), isRtl)}</div>
            {r.intermediate.en !== "—" ? (
              <div>{renderBidiProse(t(r.intermediate), isRtl)}</div>
            ) : null}
            <div>{renderBidiProse(t(r.topcoat), isRtl)}</div>
          </div>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="ISO 8501"
        title={
          isRtl
            ? "جدول تطبیق آماده‌سازی سطح (ISO 8501-1 / SSPC / NACE)"
            : "Surface Preparation Crosswalk (ISO 8501-1 / SSPC / NACE)"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={SURFACE_PREP_REF} />
            <StandardBadge refData={SSPC_NACE_PREP_REF} />
          </div>
        }
      >
        <EngineeringTable
          rows={VALIDATED_SURFACE_PREP}
          columns={prepColumns}
          initialQuery={initialPrepQuery}
          searchTextForRow={(r) =>
            `${r.iso8501} ${r.iso8501Label?.fa ?? ""} ${r.profileRzLabel?.fa ?? ""} ${r.sspc} ${r.nace} ${r.title.en} ${r.title.fa} ${r.description.en}`
          }
        />
      </SurfaceCard>

      <SurfaceCard
        code="ISO 12944"
        title={
          isRtl
            ? "رده‌های خوردگی (C1–CX / Im1–Im4) و سیستم‌های پیشنهادی"
            : "Corrosivity Categories (C1–CX / Im1–Im4) & Coating Systems"
        }
        headerAction={<StandardBadge refData={CORROSION_REF} />}
      >
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {VALIDATED_CORROSIVITY.map((cat) => {
            const active = corrFilter === cat.code;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCorrFilter(active ? "all" : cat.code)}
                className={`metra-transition metra-control-border rounded-[var(--radius-control)] p-2 text-start cursor-pointer ${
                  active
                    ? "border-accent bg-accent-soft"
                    : "border-border bg-surface-recessed hover:border-border-strong"
                }`.trim()}
              >
                <div className="flex items-center justify-between gap-1">
                  <TechValue className="text-xs font-bold text-accent">{cat.code}</TechValue>
                  <span className="text-[10px] text-ink-subtle">{t(cat.level)}</span>
                </div>
                <div className="mt-1 text-[10px] text-ink-muted">
                  <TechValue>{`${cat.steelLossUmYr} µm/yr`}</TechValue>
                </div>
              </button>
            );
          })}
        </div>

        <EngineeringTable
          rows={filteredSystems}
          columns={systemColumns}
          enableCompare
          getCompareItem={buildSystemCompareItem}
          searchTextForRow={(r) => `${r.code} ${r.corrosivity} ${r.surfacePrep} ${r.notes.en}`}
        />
      </SurfaceCard>

      <SurfaceCard
        code="ASTM G82"
        title={
          isRtl
            ? "بررسی‌گر سازگاری خوردگی گالوانیک (سری آب دریا)"
            : "Galvanic Pair Compatibility Checker (Flowing Seawater)"
        }
        subtitle={
          isRtl
            ? "مقایسه اختلاف پتانسیل میانی (V vs SCE) و شناسایی آند (خورده‌شونده) در برابر کاتد"
            : "Computes midpoint SCE potential delta (ΔE) and identifies the corroding anode vs noble cathode"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={GALVANIC_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-galvanic"
              disabled={!galvanicResult}
              buildPayload={() => {
                if (!galvanicResult) return null;
                return {
                  moduleId: "coatings",
                  toolTitle: {
                    fa: "بررسی سازگاری خوردگی گالوانیک (ASTM G82)",
                    en: "Galvanic Pair Compatibility (ASTM G82)",
                  },
                  route: "/coatings?tab=prep",
                  standardRefs: [GALVANIC_REF],
                  inputs: [
                    {
                      label: { fa: "آند (خورده‌شونده)", en: "Anode (corrodes)" },
                      value: t(galvanicResult.anode.alloy),
                    },
                    {
                      label: { fa: "کاتد (نجیب‌تر)", en: "Cathode (noble)" },
                      value: t(galvanicResult.cathode.alloy),
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "اختلاف پتانسیل (ΔE)", en: "Potential Delta (ΔE)" },
                      value: galvanicResult.deltaEFormatted,
                      unit: "V vs SCE",
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status: galvanicResult.tone,
                    label: COATINGS_COPY.galvanicVerdicts[galvanicResult.verdict],
                  },
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-ink-muted">
              {isRtl ? "فلز / آلیاژ A" : "Alloy A"}
            </span>
            <select
              data-testid="galvanic-metal-a"
              value={metalAId}
              onChange={(e) => setMetalAId(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
            >
              {VALIDATED_GALVANIC_SERIES.map((g) => (
                <option key={g.id} value={g.id}>
                  {`${t(g.alloy)} (${g.midVSce} V)`}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-ink-muted">
              {isRtl ? "فلز / آلیاژ B" : "Alloy B"}
            </span>
            <select
              data-testid="galvanic-metal-b"
              value={metalBId}
              onChange={(e) => setMetalBId(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
            >
              {VALIDATED_GALVANIC_SERIES.map((g) => (
                <option key={g.id} value={g.id}>
                  {`${t(g.alloy)} (${g.midVSce} V)`}
                </option>
              ))}
            </select>
          </label>
        </div>

        {galvanicResult ? (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 items-stretch">
              <ReadoutDisplay
                className="h-full"
                label={isRtl ? "اختلاف پتانسیل (ΔE)" : "Potential Delta (ΔE)"}
                value={galvanicResult.deltaEFormatted}
                unit="V vs SCE"
                status={galvanicResult.tone}
                size="sm"
                dataTestId="galvanic-delta-readout"
              />
              <div className="h-full flex flex-col justify-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3.5 py-2.5 text-xs">
                <div>
                  <span className="text-ink-subtle">
                    {isRtl ? "آند (خورده‌شونده): " : "Anode (corrodes): "}
                  </span>
                  <span className="font-semibold text-ink">
                    {renderBidiProse(t(galvanicResult.anode.alloy), isRtl)}
                  </span>
                </div>
                <div className="mt-1">
                  <span className="text-ink-subtle">
                    {isRtl ? "کاتد (نجیب‌تر): " : "Cathode (noble): "}
                  </span>
                  <span className="font-semibold text-ink">
                    {renderBidiProse(t(galvanicResult.cathode.alloy), isRtl)}
                  </span>
                </div>
              </div>
              <div
                data-testid="galvanic-verdict-badge"
                className="h-full flex flex-col justify-between gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3.5 py-2.5"
              >
                <span className="text-[11px] font-medium text-ink-muted">
                  {isRtl ? "ارزیابی سازگاری" : "Compatibility Verdict"}
                </span>
                <MicroLedStatus
                  status={galvanicResult.tone}
                  textClassName="text-xs font-semibold text-ink"
                  label={t(COATINGS_COPY.galvanicVerdicts[galvanicResult.verdict])}
                />
                <span className="text-[10px] text-ink-subtle">
                  {renderBidiProse(
                    isRtl
                      ? "حد ایمن: ΔE ≤ 0.15 V · عایق‌کاری: > 0.25 V"
                      : "Safe: ΔE ≤ 0.15 V · Isolate: > 0.25 V",
                    isRtl,
                  )}
                </span>
              </div>
            </div>
            {galvanicResult.rangesOverlap ? (
              <div
                data-testid="galvanic-overlap-note"
                className="mt-3 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-recessed px-3 py-2 text-[11px] text-ink"
              >
                {renderBidiProse(
                  isRtl
                    ? "توجه همپوشانی پتانسیل: بازه‌های پتانسیل ASTM G82 این دو فلز همپوشانی دارند؛ بسته به سرعت جریان، دما یا هوادهی ممکن است قطبیت آند و کاتد معکوس شود."
                    : "Potential-range overlap: the ASTM G82 flowing-seawater bands of these two alloys overlap; anode/cathode polarity may reverse with velocity, temperature, or aeration.",
                  isRtl,
                )}
              </div>
            ) : null}
          </>
        ) : null}

        <p className="mt-3 text-[11px] leading-relaxed text-ink-subtle">
          {renderBidiProse(
            isRtl
              ? "هشدار نسبت مساحت: کوچک بودن آند کنار کاتد بزرگ (مثل پیچ کربنی روی فلنج استنلس) خوردگی را به شدت تشدید می‌کند."
              : "Area-ratio warning: a small anode coupled to a large cathode (e.g. carbon bolts on stainless flanges) severely accelerates attack.",
            isRtl,
          )}
        </p>
      </SurfaceCard>
    </div>
  );
}
