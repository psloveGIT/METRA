import { useI18n } from "@core/i18n/useI18n";
import { AppModal, renderBidiProse, StandardBadge, TechValue } from "@core/ui";
import type { MaterialGrade } from "@metra/engineering-core/materials";
import { Check, Flame, FlaskConical, GitCompareArrows } from "lucide-react";
import { MATERIALS_COPY } from "./copy";

export interface MaterialDetailModalProps {
  readonly grade: MaterialGrade | null;
  readonly onClose: () => void;
  readonly isCompared: boolean;
  readonly canAddToCompare: boolean;
  readonly onToggleCompare: (grade: MaterialGrade) => void;
  readonly onLoadInPren: (grade: MaterialGrade) => void;
  readonly onLoadInCe: (grade: MaterialGrade) => void;
}

const EQ_LABELS: readonly {
  readonly key: keyof MaterialGrade["equivalents"];
  readonly label: string;
}[] = [
  { key: "astm", label: "ASTM" },
  { key: "uns", label: "UNS" },
  { key: "api", label: "API" },
  { key: "enNumber", label: "EN No." },
  { key: "enName", label: "EN Name" },
  { key: "din", label: "DIN" },
  { key: "jis", label: "JIS" },
  { key: "bs", label: "BS" },
  { key: "gost", label: "GOST" },
  { key: "isiri", label: "ISIRI" },
  { key: "iso", label: "ISO" },
];

const CHEM_LABELS: readonly {
  readonly key: keyof NonNullable<MaterialGrade["chemistry"]>;
  readonly label: string;
}[] = [
  { key: "c", label: "C" },
  { key: "mn", label: "Mn" },
  { key: "si", label: "Si" },
  { key: "cr", label: "Cr" },
  { key: "ni", label: "Ni" },
  { key: "mo", label: "Mo" },
  { key: "n", label: "N" },
  { key: "cu", label: "Cu" },
  { key: "v", label: "V" },
  { key: "w", label: "W" },
  { key: "ti", label: "Ti" },
  { key: "nb", label: "Nb" },
  { key: "al", label: "Al" },
  { key: "fe", label: "Fe" },
  { key: "other", label: "Other" },
];

export function MaterialDetailModal({
  grade,
  onClose,
  isCompared,
  canAddToCompare,
  onToggleCompare,
  onLoadInPren,
  onLoadInCe,
}: MaterialDetailModalProps) {
  const { t, isRtl } = useI18n();

  if (!grade) {
    return null;
  }

  const equivalents = EQ_LABELS.filter((item) => Boolean(grade.equivalents[item.key]));
  const chemistry = grade.chemistry
    ? CHEM_LABELS.filter((item) => Boolean(grade.chemistry?.[item.key]))
    : [];

  return (
    <AppModal
      open={Boolean(grade)}
      onClose={onClose}
      title={t(grade.name)}
      subtitle={`${grade.code} — ${grade.specification}`}
      subtitleIsLtr
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isCompared && !canAddToCompare}
              onClick={() => onToggleCompare(grade)}
              className={`metra-transition metra-control-border inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isCompared
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface hover:border-accent text-ink"
              }`.trim()}
            >
              {isCompared ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <GitCompareArrows className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              )}
              <span>
                {isCompared
                  ? t(MATERIALS_COPY.detail.removeFromCompare)
                  : t(MATERIALS_COPY.detail.addToCompare)}
              </span>
            </button>
            {grade.prenPreset ? (
              <button
                type="button"
                onClick={() => {
                  onLoadInPren(grade);
                  onClose();
                }}
                className="metra-transition metra-control-border border-border bg-surface hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <FlaskConical className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{t(MATERIALS_COPY.detail.loadPren)}</span>
              </button>
            ) : null}
            {grade.cePreset ? (
              <button
                type="button"
                onClick={() => {
                  onLoadInCe(grade);
                  onClose();
                }}
                className="metra-transition metra-control-border border-border bg-surface hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{t(MATERIALS_COPY.detail.loadCe)}</span>
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="metra-transition metra-control-border border-border-strong bg-surface-recessed hover:border-accent text-ink rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            {t(MATERIALS_COPY.detail.close)}
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3.5 text-xs" data-testid="material-detail-modal">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <TechValue className="rounded-[var(--radius-control)] metra-border border-accent bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
              {grade.code}
            </TechValue>
            <span className="text-ink-muted">{renderBidiProse(t(grade.subfamily), isRtl)}</span>
          </div>
          <StandardBadge refData={grade.standardRef} compact />
        </div>

        {/* Cross-Standard Equivalents */}
        {equivalents.length > 0 ? (
          <section>
            <h4 className="mb-1.5 text-[11px] font-semibold text-ink-muted">
              {t(MATERIALS_COPY.detail.equivalents)}
            </h4>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {equivalents.map((item) => (
                <div
                  key={item.key}
                  className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-1.5"
                >
                  <div className="text-[10px] font-medium text-ink-subtle">
                    <TechValue>{item.label}</TechValue>
                  </div>
                  <div className="mt-0.5 font-semibold text-ink">
                    <TechValue>{grade.equivalents[item.key]}</TechValue>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Mechanical & Thermal Properties */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <section className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
            <h4 className="mb-2 text-[11px] font-semibold text-ink-muted">
              {t(MATERIALS_COPY.detail.mechanical)}
            </h4>
            <dl className="flex flex-col gap-1.5">
              {grade.mechanical.minYieldMpa ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.yieldLabel)}</dt>
                  <dd className="font-semibold text-ink">
                    <TechValue>{`≥ ${grade.mechanical.minYieldMpa} MPa`}</TechValue>
                  </dd>
                </div>
              ) : null}
              {grade.mechanical.tensileRangeMpa || grade.mechanical.minTensileMpa ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.utsLabel)}</dt>
                  <dd className="font-semibold text-ink">
                    <TechValue>
                      {grade.mechanical.tensileRangeMpa
                        ? `${grade.mechanical.tensileRangeMpa} MPa`
                        : `≥ ${grade.mechanical.minTensileMpa} MPa`}
                    </TechValue>
                  </dd>
                </div>
              ) : null}
              {grade.mechanical.proofLoadMpa ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">
                    {renderBidiProse(t(MATERIALS_COPY.detail.proofLoadLabel), isRtl)}
                  </dt>
                  <dd className="font-semibold text-accent">
                    <TechValue>{`≥ ${grade.mechanical.proofLoadMpa} MPa`}</TechValue>
                  </dd>
                </div>
              ) : null}
              {grade.mechanical.elongationPct ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.elongLabel)}</dt>
                  <dd className="font-medium text-ink">
                    <TechValue>{`≥ ${grade.mechanical.elongationPct}%`}</TechValue>
                  </dd>
                </div>
              ) : null}
              {grade.mechanical.elasticModulusGpa ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.modulusLabel)}</dt>
                  <dd className="font-medium text-ink">
                    <TechValue>{`${grade.mechanical.elasticModulusGpa} GPa`}</TechValue>
                  </dd>
                </div>
              ) : null}
              <div className="flex items-start justify-between gap-2 metra-border-t border-border pt-1.5">
                <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.hardnessLabel)}</dt>
                <dd className="font-medium text-ink text-end">
                  <TechValue>{grade.mechanical.hardnessDisplay}</TechValue>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
            <h4 className="mb-2 text-[11px] font-semibold text-ink-muted">
              {t(MATERIALS_COPY.detail.thermal)}
            </h4>
            <dl className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.densityLabel)}</dt>
                <dd className="font-semibold text-ink">
                  <TechValue>{`${grade.thermal.densityGcm3} g/cm³`}</TechValue>
                </dd>
              </div>
              {grade.thermal.thermalConductivityWmK ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.conductivityLabel)}</dt>
                  <dd className="font-medium text-ink">
                    <TechValue>{`${grade.thermal.thermalConductivityWmK} W/(m·K)`}</TechValue>
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-subtle">{t(MATERIALS_COPY.detail.tempRangeLabel)}</dt>
                <dd className="font-semibold text-accent">
                  <TechValue>{`${grade.thermal.minServiceTempC} to ${grade.thermal.maxServiceTempC} °C`}</TechValue>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Chemical Composition */}
        {chemistry.length > 0 ? (
          <section>
            <h4 className="mb-1.5 text-[11px] font-semibold text-ink-muted">
              {t(MATERIALS_COPY.detail.chemistry)}
            </h4>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {chemistry.map((item) => (
                <div
                  key={item.key}
                  className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2 py-1.5"
                >
                  <div className="text-[10px] font-semibold text-accent">
                    <TechValue>{item.label}</TechValue>
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink">
                    <TechValue>{grade.chemistry?.[item.key]}</TechValue>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Notes & Applications */}
        {grade.naceSourService ? (
          <section className="rounded-[var(--radius-control)] metra-border border-status-warn/60 bg-surface-recessed p-2.5">
            <h4 className="text-[11px] font-semibold text-status-warn">
              {renderBidiProse(t(MATERIALS_COPY.detail.naceNotes), isRtl)}
            </h4>
            <p className="mt-1 leading-relaxed text-ink">
              {renderBidiProse(t(grade.naceSourService), isRtl)}
            </p>
          </section>
        ) : null}

        {grade.chemicalSuitability ? (
          <section className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
            <h4 className="text-[11px] font-semibold text-ink-muted">
              {t(MATERIALS_COPY.detail.chemicalNotes)}
            </h4>
            <p className="mt-1 leading-relaxed text-ink">
              {renderBidiProse(t(grade.chemicalSuitability), isRtl)}
            </p>
          </section>
        ) : null}

        <section className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
          <h4 className="text-[11px] font-semibold text-ink-muted">
            {t(MATERIALS_COPY.detail.applications)}
          </h4>
          <p className="mt-1 leading-relaxed text-ink">
            {renderBidiProse(t(grade.applications), isRtl)}
          </p>
        </section>
      </div>
    </AppModal>
  );
}
