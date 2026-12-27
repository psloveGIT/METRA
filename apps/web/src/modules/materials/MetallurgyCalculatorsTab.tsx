import { useI18n } from "@core/i18n/useI18n";
import {
  ReadoutDisplay,
  renderBidiProse,
  renderScientificSymbol,
  StandardBadge,
  SurfaceCard,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import { tryDec } from "@metra/engineering-core";
import {
  CARBON_EQUIVALENT_STANDARD_REF,
  calculateCarbonEquivalent,
  calculatePren,
  type MaterialGrade,
  PREN_STANDARD_REF,
} from "@metra/engineering-core/materials";
import { MATERIALS_CATALOG } from "@metra/standards-data/materials";
import { AlertTriangle } from "lucide-react";
import { useId, useMemo } from "react";
import { MATERIALS_COPY } from "./copy";

export interface PrenFormState {
  readonly gradeId: string;
  readonly cr: string;
  readonly mo: string;
  readonly n: string;
  readonly w: string;
}

export interface CeFormState {
  readonly gradeId: string;
  readonly c: string;
  readonly mn: string;
  readonly si: string;
  readonly cr: string;
  readonly mo: string;
  readonly v: string;
  readonly ni: string;
  readonly cu: string;
  readonly b: string;
}

export const INITIAL_PREN_FORM: PrenFormState = {
  gradeId: "aisi-316l",
  cr: "17.0",
  mo: "2.5",
  n: "0.05",
  w: "0",
};

export const INITIAL_CE_FORM: CeFormState = {
  gradeId: "api-5l-x65",
  c: "0.08",
  mn: "1.45",
  si: "0.25",
  cr: "0.10",
  mo: "0.08",
  v: "0.04",
  ni: "0.15",
  cu: "0.10",
  b: "0.0005",
};

export function buildPrenFormFromGrade(grade: MaterialGrade): PrenFormState | null {
  if (!grade.prenPreset) return null;
  return {
    gradeId: grade.id,
    cr: grade.prenPreset.cr,
    mo: grade.prenPreset.mo,
    n: grade.prenPreset.n,
    w: grade.prenPreset.w ?? "0",
  };
}

export function buildCeFormFromGrade(grade: MaterialGrade): CeFormState | null {
  if (!grade.cePreset) return null;
  return {
    gradeId: grade.id,
    c: grade.cePreset.c,
    mn: grade.cePreset.mn,
    si: grade.cePreset.si ?? "0",
    cr: grade.cePreset.cr ?? "0",
    mo: grade.cePreset.mo ?? "0",
    v: grade.cePreset.v ?? "0",
    ni: grade.cePreset.ni ?? "0",
    cu: grade.cePreset.cu ?? "0",
    b: grade.cePreset.b ?? "0",
  };
}

function isFieldInvalid(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return false;
  const parsed = tryDec(trimmed);
  return !parsed || parsed.isNegative() || parsed.gt(100);
}

export interface MetallurgyCalculatorsTabProps {
  readonly prenForm: PrenFormState;
  readonly onPrenFormChange: (next: PrenFormState) => void;
  readonly ceForm: CeFormState;
  readonly onCeFormChange: (next: CeFormState) => void;
}

export function MetallurgyCalculatorsTab({
  prenForm,
  onPrenFormChange,
  ceForm,
  onCeFormChange,
}: MetallurgyCalculatorsTabProps) {
  const { t, isRtl } = useI18n();
  const prenSelectId = useId();
  const ceSelectId = useId();

  const prenGrades = useMemo(() => MATERIALS_CATALOG.filter((g) => Boolean(g.prenPreset)), []);
  const ceGrades = useMemo(() => MATERIALS_CATALOG.filter((g) => Boolean(g.cePreset)), []);

  // PREN validation (neutral when any required field is empty and no non-empty field is invalid)
  const prenInvalid = useMemo(
    () => ({
      cr: isFieldInvalid(prenForm.cr),
      mo: isFieldInvalid(prenForm.mo),
      n: isFieldInvalid(prenForm.n),
      w: isFieldInvalid(prenForm.w),
    }),
    [prenForm],
  );
  const prenHasFieldError = prenInvalid.cr || prenInvalid.mo || prenInvalid.n || prenInvalid.w;
  const prenHasEmptyRequired =
    prenForm.cr.trim().length === 0 ||
    prenForm.mo.trim().length === 0 ||
    prenForm.n.trim().length === 0;
  const prenResult = useMemo(
    () =>
      prenHasFieldError || prenHasEmptyRequired
        ? null
        : calculatePren({
            cr: prenForm.cr,
            mo: prenForm.mo,
            n: prenForm.n,
            w: prenForm.w,
          }),
    [prenForm, prenHasFieldError, prenHasEmptyRequired],
  );
  const prenHasError = prenHasFieldError || (prenResult !== null && !prenResult.ok);
  const prenIsNeutral = !prenHasError && prenHasEmptyRequired;

  // CE validation (neutral when any required field is empty and no non-empty field is invalid)
  const ceInvalid = useMemo(
    () => ({
      c: isFieldInvalid(ceForm.c),
      mn: isFieldInvalid(ceForm.mn),
      si: isFieldInvalid(ceForm.si),
      cr: isFieldInvalid(ceForm.cr),
      mo: isFieldInvalid(ceForm.mo),
      v: isFieldInvalid(ceForm.v),
      ni: isFieldInvalid(ceForm.ni),
      cu: isFieldInvalid(ceForm.cu),
      b: isFieldInvalid(ceForm.b),
    }),
    [ceForm],
  );
  const ceHasFieldError = Object.values(ceInvalid).some(Boolean);
  const ceHasEmptyRequired = ceForm.c.trim().length === 0 || ceForm.mn.trim().length === 0;
  const ceResult = useMemo(
    () =>
      ceHasFieldError || ceHasEmptyRequired
        ? null
        : calculateCarbonEquivalent({
            c: ceForm.c,
            mn: ceForm.mn,
            si: ceForm.si,
            cr: ceForm.cr,
            mo: ceForm.mo,
            v: ceForm.v,
            ni: ceForm.ni,
            cu: ceForm.cu,
            b: ceForm.b,
          }),
    [ceForm, ceHasFieldError, ceHasEmptyRequired],
  );
  const ceHasError = ceHasFieldError || (ceResult !== null && !ceResult.ok);
  const ceIsNeutral = !ceHasError && ceHasEmptyRequired;

  const prenTone = prenHasError
    ? "limit"
    : prenIsNeutral || !prenResult?.ok
      ? "idle"
      : prenResult.tier === "super-duplex-severe" || prenResult.tier === "duplex-marine"
        ? "nominal"
        : "warning";

  const ceTone = ceHasError
    ? "limit"
    : ceIsNeutral || !ceResult?.ok
      ? "idle"
      : ceResult.outOfEnvelope
        ? "warning"
        : ceResult.weldabilityBand === "excellent" || ceResult.weldabilityBand === "good"
          ? "nominal"
          : ceResult.weldabilityBand === "moderate"
            ? "warning"
            : "limit";

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      {/* PREN Calculator */}
      <SurfaceCard
        code="PREN"
        stackHeader
        title={t(MATERIALS_COPY.calculators.prenTitle)}
        subtitle={t(MATERIALS_COPY.calculators.prenSubtitle)}
        headerAction={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StandardBadge refData={PREN_STANDARD_REF} compact />
            <SaveToProjectButton
              dataTestId="save-calc-pren"
              disabled={!prenResult?.ok}
              buildPayload={() => {
                if (!prenResult?.ok) return null;
                return {
                  moduleId: "materials",
                  toolTitle: { fa: "محاسبه PREN / PREN_W", en: "PREN / PREN_W Pitting Index" },
                  route: "/materials?tab=calculators",
                  standardRefs: [PREN_STANDARD_REF],
                  inputs: [
                    { label: { fa: "Cr", en: "Cr" }, value: prenForm.cr, unit: "%", isCode: true },
                    { label: { fa: "Mo", en: "Mo" }, value: prenForm.mo, unit: "%", isCode: true },
                    { label: { fa: "N", en: "N" }, value: prenForm.n, unit: "%", isCode: true },
                    {
                      label: { fa: "W", en: "W" },
                      value: prenForm.w || "0",
                      unit: "%",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "PREN", en: "PREN" },
                      value: prenResult.prenFormatted,
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "PREN_W", en: "PREN_W" },
                      value: prenResult.prenWFormatted,
                      highlight: prenResult.hasTungsten,
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={prenSelectId} className="text-xs font-medium text-ink-muted">
              {t(MATERIALS_COPY.calculators.loadFromGrade)}
            </label>
            <select
              id={prenSelectId}
              data-testid="pren-grade-select"
              value={prenForm.gradeId}
              onChange={(e) => {
                const match = prenGrades.find((g) => g.id === e.target.value);
                if (!match) return;
                const next = buildPrenFormFromGrade(match);
                if (next) onPrenFormChange(next);
              }}
              className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-3 text-xs text-ink outline-none cursor-pointer"
            >
              {prenGrades.map((g) => (
                <option key={g.id} value={g.id}>
                  {`\u2066${g.code}\u2069 — ${t(g.name)}`}
                </option>
              ))}
              <option value="custom">{t(MATERIALS_COPY.calculators.customGradeOption)}</option>
            </select>
            <p className="text-[11px] leading-relaxed text-ink-subtle">
              {renderBidiProse(t(MATERIALS_COPY.calculators.presetMidpointHint), isRtl)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <UnitInput
              label="Cr (%)"
              value={prenForm.cr}
              onChange={(raw) => onPrenFormChange({ ...prenForm, gradeId: "custom", cr: raw })}
              unit="%"
              inputTestId="pren-cr-input"
              hasError={prenInvalid.cr || Boolean(prenResult && !prenResult.ok)}
            />
            <UnitInput
              label="Mo (%)"
              value={prenForm.mo}
              onChange={(raw) => onPrenFormChange({ ...prenForm, gradeId: "custom", mo: raw })}
              unit="%"
              inputTestId="pren-mo-input"
              hasError={prenInvalid.mo || Boolean(prenResult && !prenResult.ok)}
            />
            <UnitInput
              label="N (%)"
              value={prenForm.n}
              onChange={(raw) => onPrenFormChange({ ...prenForm, gradeId: "custom", n: raw })}
              unit="%"
              inputTestId="pren-n-input"
              hasError={prenInvalid.n || Boolean(prenResult && !prenResult.ok)}
            />
            <UnitInput
              label="W (%)"
              value={prenForm.w}
              onChange={(raw) => onPrenFormChange({ ...prenForm, gradeId: "custom", w: raw })}
              unit="%"
              inputTestId="pren-w-input"
              hasError={prenInvalid.w || Boolean(prenResult && !prenResult.ok)}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div data-testid="pren-readout">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.calculators.prenReadout)}
                value={prenResult?.ok ? prenResult.prenFormatted : "—"}
                status={prenTone}
                size="lg"
              />
            </div>
            <div data-testid="pren-w-readout">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.calculators.prenWReadout)}
                value={prenResult?.ok ? prenResult.prenWFormatted : "—"}
                status={prenResult?.ok && prenResult.hasTungsten ? prenTone : "idle"}
                size="lg"
              />
            </div>
          </div>

          {prenHasError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-recessed px-3 py-2 text-xs leading-relaxed text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(MATERIALS_COPY.calculators.invalidChemistry), isRtl)}</span>
            </div>
          ) : prenResult?.ok ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-xs leading-relaxed text-ink">
              {renderBidiProse(t(MATERIALS_COPY.calculators.prenTiers[prenResult.tier]), isRtl)}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-[11px] text-ink-muted">
            <span>{t(MATERIALS_COPY.calculators.formulaLabel)}</span>
            <bdi
              dir="ltr"
              className="font-mono text-ink overflow-x-auto whitespace-nowrap metra-scrollbar"
            >
              {renderScientificSymbol(
                "PREN = %Cr + 3.3×%Mo + 16×%N  |  PREN_W = %Cr + 3.3×(%Mo + 0.5×%W) + 16×%N",
              )}
            </bdi>
          </div>

          <div className="flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2">
            <span className="text-[11px] font-medium text-ink-muted">
              {t(MATERIALS_COPY.calculators.prenBandsTitle)}
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 text-[11px]">
              {(
                [
                  { key: "basic", range: "< 20", tone: "text-status-warn border-border" },
                  {
                    key: "standard-austenitic",
                    range: "20–32",
                    tone: "text-status-warn border-border",
                  },
                  { key: "duplex-marine", range: "32–40", tone: "text-status-ok border-border" },
                  {
                    key: "super-duplex-severe",
                    range: "≥ 40",
                    tone: "text-status-ok border-accent/60",
                  },
                ] as const
              ).map((band) => {
                const active = prenResult?.ok && prenResult.tier === band.key;
                return (
                  <div
                    key={band.key}
                    className={`metra-border rounded-[var(--radius-control)] px-2 py-1 text-center ${
                      active
                        ? "border-accent bg-accent-soft font-semibold text-accent"
                        : `${band.tone} bg-surface`
                    }`.trim()}
                  >
                    <bdi dir="ltr" className="tabular-nums">
                      {band.range}
                    </bdi>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Carbon Equivalent Calculator */}
      <SurfaceCard
        code="CE / Pcm"
        stackHeader
        title={t(MATERIALS_COPY.calculators.ceTitle)}
        subtitle={t(MATERIALS_COPY.calculators.ceSubtitle)}
        headerAction={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StandardBadge refData={CARBON_EQUIVALENT_STANDARD_REF} compact />
            <SaveToProjectButton
              dataTestId="save-calc-ce"
              disabled={!ceResult?.ok}
              buildPayload={() => {
                if (!ceResult?.ok) return null;
                return {
                  moduleId: "materials",
                  toolTitle: {
                    fa: "کربن معادل CE_IIW و Pcm",
                    en: "Carbon Equivalent (CE_IIW / Pcm)",
                  },
                  route: "/materials?tab=calculators",
                  standardRefs: [CARBON_EQUIVALENT_STANDARD_REF],
                  inputs: [
                    { label: { fa: "C", en: "C" }, value: ceForm.c, unit: "%", isCode: true },
                    { label: { fa: "Mn", en: "Mn" }, value: ceForm.mn, unit: "%", isCode: true },
                    {
                      label: { fa: "Cr", en: "Cr" },
                      value: ceForm.cr || "0",
                      unit: "%",
                      isCode: true,
                    },
                    {
                      label: { fa: "Mo", en: "Mo" },
                      value: ceForm.mo || "0",
                      unit: "%",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "CE_IIW", en: "CE_IIW" },
                      value: ceResult.ceIiwFormatted,
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "Pcm", en: "Pcm" },
                      value: ceResult.pcmFormatted,
                      highlight: ceResult.recommendedFormula === "pcm",
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status: ceTone,
                    label:
                      ceResult.recommendedFormula === "pcm"
                        ? MATERIALS_COPY.calculators.pcmWeldabilityBands[ceResult.weldabilityBand]
                        : MATERIALS_COPY.calculators.weldabilityBands[ceResult.weldabilityBand],
                  },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={ceSelectId} className="text-xs font-medium text-ink-muted">
              {t(MATERIALS_COPY.calculators.loadFromGrade)}
            </label>
            <select
              id={ceSelectId}
              data-testid="ce-grade-select"
              value={ceForm.gradeId}
              onChange={(e) => {
                const match = ceGrades.find((g) => g.id === e.target.value);
                if (!match) return;
                const next = buildCeFormFromGrade(match);
                if (next) onCeFormChange(next);
              }}
              className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-3 text-xs text-ink outline-none cursor-pointer"
            >
              {ceGrades.map((g) => (
                <option key={g.id} value={g.id}>
                  {`\u2066${g.code}\u2069 — ${t(g.name)}`}
                </option>
              ))}
              <option value="custom">{t(MATERIALS_COPY.calculators.customGradeOption)}</option>
            </select>
            <p className="text-[11px] leading-relaxed text-ink-subtle">
              {renderBidiProse(t(MATERIALS_COPY.calculators.presetMidpointHint), isRtl)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <UnitInput
              label="C (%)"
              value={ceForm.c}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", c: raw })}
              unit="%"
              inputTestId="ce-c-input"
              hasError={ceInvalid.c || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Mn (%)"
              value={ceForm.mn}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", mn: raw })}
              unit="%"
              inputTestId="ce-mn-input"
              hasError={ceInvalid.mn || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Si (%)"
              value={ceForm.si}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", si: raw })}
              unit="%"
              inputTestId="ce-si-input"
              hasError={ceInvalid.si || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Cr (%)"
              value={ceForm.cr}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", cr: raw })}
              unit="%"
              inputTestId="ce-cr-input"
              hasError={ceInvalid.cr || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Mo (%)"
              value={ceForm.mo}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", mo: raw })}
              unit="%"
              inputTestId="ce-mo-input"
              hasError={ceInvalid.mo || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="V (%)"
              value={ceForm.v}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", v: raw })}
              unit="%"
              inputTestId="ce-v-input"
              hasError={ceInvalid.v || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Ni (%)"
              value={ceForm.ni}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", ni: raw })}
              unit="%"
              inputTestId="ce-ni-input"
              hasError={ceInvalid.ni || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="Cu (%)"
              value={ceForm.cu}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", cu: raw })}
              unit="%"
              inputTestId="ce-cu-input"
              hasError={ceInvalid.cu || Boolean(ceResult && !ceResult.ok)}
            />
            <UnitInput
              label="B (%)"
              value={ceForm.b}
              onChange={(raw) => onCeFormChange({ ...ceForm, gradeId: "custom", b: raw })}
              unit="%"
              inputTestId="ce-b-input"
              hasError={ceInvalid.b || Boolean(ceResult && !ceResult.ok)}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div data-testid="ce-iiw-readout">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.calculators.ceIiwReadout)}
                value={ceResult?.ok ? ceResult.ceIiwFormatted : "—"}
                status={ceTone}
                size="lg"
              />
            </div>
            <div data-testid="ce-pcm-readout">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.calculators.pcmReadout)}
                value={ceResult?.ok ? ceResult.pcmFormatted : "—"}
                status={ceResult?.ok && ceResult.recommendedFormula === "pcm" ? ceTone : "idle"}
                size="lg"
              />
            </div>
          </div>

          {ceHasError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-recessed px-3 py-2 text-xs leading-relaxed text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(MATERIALS_COPY.calculators.invalidChemistry), isRtl)}</span>
            </div>
          ) : ceResult?.ok ? (
            <div
              className={`flex flex-col gap-1 rounded-[var(--radius-control)] metra-border px-3 py-2 text-xs leading-relaxed ${
                ceResult.outOfEnvelope
                  ? "border-status-warn/70 bg-surface-recessed text-status-warn"
                  : "border-border bg-surface-recessed text-ink"
              }`.trim()}
            >
              {ceResult.outOfEnvelope ? (
                <p>{renderBidiProse(t(MATERIALS_COPY.calculators.outOfEnvelopeAdvisory), isRtl)}</p>
              ) : (
                <>
                  <p>
                    {renderBidiProse(
                      ceResult.recommendedFormula === "pcm"
                        ? t(
                            MATERIALS_COPY.calculators.pcmWeldabilityBands[
                              ceResult.weldabilityBand
                            ],
                          )
                        : t(MATERIALS_COPY.calculators.weldabilityBands[ceResult.weldabilityBand]),
                      isRtl,
                    )}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {renderBidiProse(
                      ceResult.recommendedFormula === "pcm"
                        ? t(MATERIALS_COPY.calculators.recommendedPcm)
                        : t(MATERIALS_COPY.calculators.recommendedCeIiw),
                      isRtl,
                    )}
                  </p>
                </>
              )}
            </div>
          ) : null}

          <div className="flex flex-col gap-1 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-[11px] text-ink-muted">
            <bdi
              dir="ltr"
              className="font-mono text-ink overflow-x-auto whitespace-nowrap metra-scrollbar"
            >
              {renderScientificSymbol("CE_IIW = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15")}
            </bdi>
            <bdi
              dir="ltr"
              className="font-mono text-ink overflow-x-auto whitespace-nowrap metra-scrollbar"
            >
              Pcm = C + Si/30 + (Mn+Cu+Cr)/20 + Ni/60 + Mo/15 + V/10 + 5×B
            </bdi>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
