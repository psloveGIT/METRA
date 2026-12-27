import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import { toLatinDigits } from "@metra/engineering-core";
import {
  decodeAwsElectrode,
  ELECTRODE_DECODER_REF,
  type FillerMetalEntry,
} from "@metra/engineering-core/reference-wiki";
import {
  FILLER_METALS_REF,
  VALIDATED_FILLER_METALS,
  VALIDATED_WELD_SYMBOLS,
  WELD_SYMBOLS_AWS_REF,
  WELD_SYMBOLS_ISO_REF,
} from "@metra/standards-data/reference-wiki";
import { useMemo } from "react";
import { WIKI_COPY } from "./copy";
import { WeldSymbolSvg } from "./WeldSymbolSvg";

export interface WeldingTabProps {
  readonly electrodeCode: string;
  readonly onChangeElectrode: (code: string) => void;
}

const PRESETS = ["E6010", "E6013", "E7018-1", "E8018-B2", "E9018-B3", "E9018-B91"] as const;

function buildFillerCompareItem(row: FillerMetalEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "reference-wiki",
    code: row.code,
    title: {
      fa: `فیلر / الکترود ${row.code} (${row.process})`,
      en: `Filler ${row.code} (${row.process})`,
    },
    standardRef: FILLER_METALS_REF,
    properties: [
      { key: "spec", label: { fa: "مشخصات AWS", en: "AWS Spec" }, value: row.spec, isCode: true },
      { key: "process", label: { fa: "فرآیند", en: "Process" }, value: row.process, isCode: true },
      {
        key: "tensile",
        label: { fa: "استحکام کششی (ksi / MPa)", en: "Tensile Strength" },
        value: row.tensileIsTypical
          ? {
              fa: `${row.tensileKsi} ksi (${row.tensileMpa} MPa — نوعی)`,
              en: `${row.tensileKsi} ksi (${row.tensileMpa} MPa — Typical)`,
            }
          : `${row.tensileKsi} ksi (${row.tensileMpa} MPa)`,
        isCode: !row.tensileIsTypical,
      },
      {
        key: "polarity",
        label: { fa: "قطبیت جریان", en: "Polarity" },
        value: row.polarity,
        isCode: true,
      },
      {
        key: "coating",
        label: { fa: "پوشش / گاز", en: "Coating / Shield" },
        value: row.coatingOrShield,
      },
      { key: "base", label: { fa: "فلزات پایه", en: "Base Metals" }, value: row.baseMetals },
    ],
  };
}

export function WeldingTab({ electrodeCode, onChangeElectrode }: WeldingTabProps) {
  const { t, isRtl } = useI18n();

  const decoded = useMemo(() => {
    if (electrodeCode.trim() === "") return { idle: true as const };
    return { idle: false as const, res: decodeAwsElectrode(electrodeCode) };
  }, [electrodeCode]);

  const normalizedInput = toLatinDigits(electrodeCode).trim().toUpperCase().replace(/\s+/g, "");

  const fillerColumns: readonly EngineeringTableColumn<FillerMetalEntry>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد AWS" : "AWS Code",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.code}</TechValue>,
      },
      {
        id: "process",
        header: isRtl ? "فرآیند" : "Process",
        nowrap: true,
        render: (r) => <TechValue>{r.process}</TechValue>,
      },
      {
        id: "tensile",
        header: isRtl ? "کشش (ksi / MPa)" : "Tensile (ksi / MPa)",
        nowrap: true,
        render: (r) => (
          <span className="inline-flex items-baseline gap-1">
            <TechValue>{`${r.tensileKsi} ksi (${r.tensileMpa} MPa)`}</TechValue>
            {r.tensileIsTypical ? (
              <span className="text-[10px] text-ink-subtle">{isRtl ? "(نوعی)" : "(Typ.)"}</span>
            ) : null}
          </span>
        ),
      },
      {
        id: "polarity",
        header: isRtl ? "قطبیت" : "Polarity",
        nowrap: true,
        render: (r) => <TechValue>{r.polarity}</TechValue>,
      },
      {
        id: "base",
        header: isRtl ? "فلزات پایه / کاربرد" : "Base Metals & Notes",
        render: (r) => (
          <div className="min-w-[160px] text-[11px]">
            <div className="font-medium text-ink">{renderBidiProse(t(r.baseMetals), isRtl)}</div>
            <div className="text-ink-muted">{renderBidiProse(t(r.hydrogenNote), isRtl)}</div>
          </div>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="AWS A5.1"
        title={isRtl ? "رمزگشای کد الکترود روکش‌دار (SMAW)" : "AWS SMAW Covered Electrode Decoder"}
        subtitle={
          isRtl
            ? "تحلیل استحکام کششی، وضعیت جوشکاری، نوع پوشش/قطبیت و پسوندهای آلیاژی و هیدروژن"
            : "Decodes tensile strength (ksi/MPa), position, flux/polarity, and alloy/hydrogen suffixes"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ELECTRODE_DECODER_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-welding"
              disabled={decoded.idle || !decoded.res.ok}
              buildPayload={() => {
                if (decoded.idle || !decoded.res.ok) return null;
                return {
                  moduleId: "reference-wiki",
                  toolTitle: {
                    fa: `رمزگشایی الکترود ${decoded.res.normalizedCode}`,
                    en: `AWS Electrode ${decoded.res.normalizedCode}`,
                  },
                  route: `/reference-wiki?tab=welding&electrode=${encodeURIComponent(decoded.res.normalizedCode)}`,
                  standardRefs: [ELECTRODE_DECODER_REF],
                  inputs: [
                    {
                      label: { fa: "کد الکترود", en: "Electrode Code" },
                      value: decoded.res.normalizedCode,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "استحکام کششی", en: "Min Tensile Strength" },
                      value: `${decoded.res.tensileKsi} ksi / ${decoded.res.tensileMpaFormatted} MPa`,
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "قطبیت جریان", en: "Current / Polarity" },
                      value: decoded.res.currentPolarity,
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:w-64">
            <UnitInput
              inputTestId="weld-electrode-input"
              label={isRtl ? "کد الکترود AWS" : "AWS Electrode Code"}
              value={electrodeCode}
              onChange={onChangeElectrode}
              inputMode="text"
              placeholder="E7018-1"
              error={
                !decoded.idle && !decoded.res.ok ? t(WIKI_COPY.errors.invalidElectrode) : undefined
              }
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active = normalizedInput === p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeElectrode(p)}
                  className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                    active
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-recessed hover:border-accent text-ink-muted hover:text-accent"
                  }`.trim()}
                >
                  <TechValue>{p}</TechValue>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadoutDisplay
            label={isRtl ? "حداقل استحکام کششی" : "Min Tensile Strength"}
            value={
              !decoded.idle && decoded.res.ok
                ? `${decoded.res.tensileKsi} ksi / ${decoded.res.tensileMpaFormatted} MPa`
                : "—"
            }
            status={!decoded.idle && decoded.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="weld-readout-tensile"
          />
          <ReadoutDisplay
            label={isRtl ? "قطبیت جریان مجاز" : "Current / Polarity"}
            value={!decoded.idle && decoded.res.ok ? decoded.res.currentPolarity : "—"}
            status={!decoded.idle && decoded.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="weld-readout-polarity"
          />
          <ReadoutDisplay
            label={isRtl ? "کد استانداردشده" : "Normalized Code"}
            value={!decoded.idle && decoded.res.ok ? decoded.res.normalizedCode : "—"}
            status={!decoded.idle && decoded.res.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>

        {!decoded.idle && decoded.res.ok ? (
          <div className="mt-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <span className="font-semibold text-ink-subtle">
                  {isRtl
                    ? `رقم وضعیت (${decoded.res.positionDigit}): `
                    : `Position (${decoded.res.positionDigit}): `}
                </span>
                <span className="text-ink">{renderBidiProse(t(decoded.res.position), isRtl)}</span>
              </div>
              <div>
                <span className="font-semibold text-ink-subtle">
                  {isRtl
                    ? `رقم پوشش (${decoded.res.coatingDigit}): `
                    : `Coating (${decoded.res.coatingDigit}): `}
                </span>
                <span className="text-ink">{renderBidiProse(t(decoded.res.coating), isRtl)}</span>
              </div>
            </div>
            {decoded.res.suffixes.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2 metra-border-t border-border pt-2">
                {decoded.res.suffixes.map((s) => (
                  <div
                    key={s.token}
                    className="rounded bg-surface px-2 py-1 metra-border border-border text-[11px]"
                  >
                    <TechValue className="font-semibold text-accent">{`-${s.token}`}</TechValue>
                    <span className="mx-1 text-ink-subtle">·</span>
                    <span className="text-ink-muted">{renderBidiProse(t(s.meaning), isRtl)}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </SurfaceCard>

      <SurfaceCard
        code="AWS/ISO"
        title={
          isRtl
            ? "مرجع تصویری علائم جوشکاری (AWS A2.4 در برابر ISO 2553)"
            : "Weld Symbols Reference (AWS A2.4 vs ISO 2553)"
        }
        subtitle={
          isRtl
            ? "تفاوت کلیدی: در AWS سمت پیکان زیر خط مرجع است؛ در ISO 2553 سیستم A از خط‌چین برای سمت مقابل استفاده می‌کند."
            : "Key difference: AWS places arrow-side below the solid line; ISO 2553 System A adds a dashed identification line for the other side."
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={WELD_SYMBOLS_AWS_REF} />
            <StandardBadge refData={WELD_SYMBOLS_ISO_REF} />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {VALIDATED_WELD_SYMBOLS.map((sym) => (
            <div
              key={sym.id}
              className="flex items-start gap-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3"
            >
              <WeldSymbolSvg symbolKey={sym.symbolKey} label={sym.name.en} />
              <div className="min-w-0 text-xs">
                <div className="font-semibold text-ink">{renderBidiProse(t(sym.name), isRtl)}</div>
                <div className="mt-1 text-[11px] text-ink-muted">
                  {renderBidiProse(t(sym.awsNote), isRtl)}
                </div>
                <div className="mt-0.5 text-[10px] text-ink-subtle">
                  {renderBidiProse(t(sym.typicalUse), isRtl)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="FILLERS"
        title={isRtl ? "کاتالوگ فیلر و الکترودهای صنعتی" : "Industrial Filler & Electrode Catalog"}
        headerAction={<StandardBadge refData={FILLER_METALS_REF} />}
      >
        <EngineeringTable
          rows={VALIDATED_FILLER_METALS}
          columns={fillerColumns}
          enableCompare
          getCompareItem={buildFillerCompareItem}
          searchTextForRow={(r) =>
            `${r.code} ${r.spec} ${r.process} ${r.baseMetals.en} ${r.baseMetals.fa}`
          }
        />
      </SurfaceCard>
    </div>
  );
}
