import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  decodeBearingCode,
  describeBearingSuffix,
  evaluateIso20816Vibration,
  type Iso15BearingSeriesEntry,
  type Iso20816Foundation,
  type Iso20816Group,
} from "@metra/engineering-core/plant-equipment";
import {
  ISO_15_REF,
  ISO_20816_REF,
  VALIDATED_ISO_15_SERIES,
  VALIDATED_ISO_20816_PROFILES,
} from "@metra/standards-data/plant-equipment";
import { useMemo } from "react";
import { BearingSectionSvg } from "./components/BearingSectionSvg";
import { PLANT_COPY } from "./copy";

export interface VibrationFormState {
  velocityRmsMmS: string;
  group: Iso20816Group;
  foundation: Iso20816Foundation;
  bearingCode: string;
}

export interface VibrationBearingsTabProps {
  readonly form: VibrationFormState;
  readonly onChange: (next: VibrationFormState) => void;
}

const FAMILY_LABELS: Readonly<Record<string, { fa: string; en: string }>> = {
  "deep-groove-ball": { fa: "بلبرینگ شیار عمیق", en: "Deep Groove Ball" },
  "angular-contact-ball": { fa: "بلبرینگ تماس زاویه‌ای", en: "Angular Contact Ball" },
  "self-aligning-ball": { fa: "بلبرینگ خودتنظیم", en: "Self-Aligning Ball" },
  "spherical-roller": { fa: "رولبرینگ بشکه‌ای خودتنظیم", en: "Spherical Roller" },
  "cylindrical-roller": { fa: "رولبرینگ استوانه‌ای", en: "Cylindrical Roller" },
  "tapered-roller": { fa: "رولبرینگ مخروطی", en: "Tapered Roller" },
  "thrust-ball": { fa: "بلبرینگ کف‌گرد محوری", en: "Thrust Ball" },
  "needle-roller": { fa: "رولبرینگ سوزنی", en: "Needle Roller" },
  unknown: { fa: "سایر / نامشخص", en: "Other / Unclassified" },
};

export function VibrationBearingsTab({ form, onChange }: VibrationBearingsTabProps) {
  const { t, isRtl } = useI18n();

  const vibRes = useMemo(() => {
    if (!form.velocityRmsMmS.trim()) return null;
    return evaluateIso20816Vibration({
      velocityRmsMmS: form.velocityRmsMmS,
      group: form.group,
      foundation: form.foundation,
    });
  }, [form.velocityRmsMmS, form.group, form.foundation]);

  const bearingRes = useMemo(() => {
    if (!form.bearingCode.trim()) return null;
    return decodeBearingCode(form.bearingCode);
  }, [form.bearingCode]);

  const seriesColumns: readonly EngineeringTableColumn<Iso15BearingSeriesEntry>[] = useMemo(
    () => [
      {
        id: "prefix",
        header: isRtl ? "سری ISO 15" : "ISO 15 Series",
        render: (r) => <TechValue className="font-semibold text-accent">{r.prefix}</TechValue>,
      },
      {
        id: "type",
        header: isRtl ? "نوع بیرینگ" : "Bearing Type",
        render: (r) => renderBidiProse(t(r.bearingType), isRtl),
        widthClass: "min-w-[12rem]",
      },
      {
        id: "radial",
        header: isRtl ? "بار شعاعی" : "Radial",
        render: (r) => <span className="text-xs">{renderBidiProse(t(r.radialLoad), isRtl)}</span>,
      },
      {
        id: "axial",
        header: isRtl ? "بار محوری" : "Axial",
        render: (r) => <span className="text-xs">{renderBidiProse(t(r.axialLoad), isRtl)}</span>,
      },
      {
        id: "use",
        header: isRtl ? "کاربرد" : "Typical Use",
        render: (r) => (
          <span className="text-xs text-ink-muted">{renderBidiProse(t(r.typicalUse), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      {/* ISO 20816-3 Vibration */}
      <SurfaceCard
        code="ISO 20816-3"
        title={t(PLANT_COPY.vibration.vibTitle)}
        subtitle={t(PLANT_COPY.vibration.vibSubtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ISO_20816_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-vibration"
              disabled={!vibRes?.ok}
              buildPayload={() => {
                if (!vibRes?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: "ارزیابی شدت ارتعاش (ISO 20816-3)",
                    en: "Vibration Severity (ISO 20816-3)",
                  },
                  route: `/plant-equipment?tab=vibration&vel=${encodeURIComponent(form.velocityRmsMmS)}`,
                  standardRefs: [ISO_20816_REF],
                  inputs: [
                    {
                      label: { fa: "سرعت RMS", en: "RMS Velocity" },
                      value: vibRes.velocityRmsMmS,
                      unit: "mm/s",
                      isCode: true,
                    },
                    {
                      label: { fa: "گروه / فونداسیون", en: "Group / Support" },
                      value: `${form.group} / ${form.foundation}`,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "زون ارزیابی", en: "Zone" },
                      value: `Zone ${vibRes.zone}`,
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status:
                      vibRes.zone === "A" || vibRes.zone === "B"
                        ? "nominal"
                        : vibRes.zone === "C"
                          ? "warning"
                          : "limit",
                    label: {
                      fa: `زون ${vibRes.zone} (ISO 20816-3)`,
                      en: `Zone ${vibRes.zone} (ISO 20816-3)`,
                    },
                  },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end">
            <UnitInput
              inputTestId="vib-velocity"
              label={isRtl ? "سرعت ارتعاش RMS" : "RMS Velocity"}
              value={form.velocityRmsMmS}
              onChange={(v) => onChange({ ...form, velocityRmsMmS: v })}
              unit="mm/s"
              error={
                vibRes && !vibRes.ok
                  ? t(
                      vibRes.error === "must-be-non-negative"
                        ? PLANT_COPY.common.errorMustBeNonNegative
                        : PLANT_COPY.common.errorInvalidNumber,
                    )
                  : undefined
              }
            />
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {isRtl ? "گروه توان ماشین" : "Machine Power Group"}
              </span>
              <SegmentedControl
                ariaLabel={isRtl ? "گروه توان ماشین" : "Machine Power Group"}
                value={form.group}
                onChange={(v) => onChange({ ...form, group: v as Iso20816Group })}
                options={[
                  { value: "group1", label: isRtl ? "گروه ۱ (> 300 kW)" : "Group 1 (> 300 kW)" },
                  { value: "group2", label: isRtl ? "گروه ۲ (15–300 kW)" : "Group 2 (15–300 kW)" },
                ]}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {isRtl ? "نوع فونداسیون" : "Support Flexibility"}
              </span>
              <SegmentedControl
                ariaLabel={isRtl ? "نوع فونداسیون" : "Support Flexibility"}
                value={form.foundation}
                onChange={(v) => onChange({ ...form, foundation: v as Iso20816Foundation })}
                options={[
                  { value: "rigid", label: isRtl ? "صلب (Rigid)" : "Rigid" },
                  { value: "flexible", label: isRtl ? "انعطاف‌پذیر (Flex)" : "Flexible" },
                ]}
              />
            </div>
          </div>

          <div data-testid="vib-status-bar" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ReadoutDisplay
              label={isRtl ? "زون ارزیابی" : "Evaluation Zone"}
              value={vibRes?.ok ? `Zone ${vibRes.zone}` : "—"}
              status={
                vibRes?.ok
                  ? vibRes.zone === "A" || vibRes.zone === "B"
                    ? "nominal"
                    : vibRes.zone === "C"
                      ? "warning"
                      : "limit"
                  : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "آستانه زون فعال" : "Active Zone Threshold"}
              value={
                vibRes?.ok
                  ? vibRes.zone === "A"
                    ? `≤ ${vibRes.abLimitMmS}`
                    : vibRes.zone === "B"
                      ? `${vibRes.abLimitMmS}–${vibRes.bcLimitMmS}`
                      : vibRes.zone === "C"
                        ? `${vibRes.bcLimitMmS}–${vibRes.cdLimitMmS}`
                        : `> ${vibRes.cdLimitMmS}`
                  : "—"
              }
              unit={vibRes?.ok ? "mm/s" : undefined}
              status={
                vibRes?.ok
                  ? vibRes.zone === "A" || vibRes.zone === "B"
                    ? "nominal"
                    : vibRes.zone === "C"
                      ? "warning"
                      : "limit"
                  : "idle"
              }
              size="sm"
            />
            <div className="metra-readout px-3.5 py-2.5 flex flex-col justify-start gap-1.5">
              <span className="text-[11px] font-medium text-readout-muted">
                {isRtl ? "توصیه بهره‌برداری" : "Operational Guidance"}
              </span>
              {vibRes?.ok ? (
                <MicroLedStatus
                  status={
                    vibRes.zone === "A" || vibRes.zone === "B"
                      ? "nominal"
                      : vibRes.zone === "C"
                        ? "warning"
                        : "limit"
                  }
                  textClassName="text-readout-ink text-xs font-medium"
                  label={
                    vibRes.zone === "A"
                      ? isRtl
                        ? "عالی — ماشین تازه‌راه‌اندازی‌شده"
                        : "Newly commissioned condition"
                      : vibRes.zone === "B"
                        ? isRtl
                          ? "مجاز برای کار دائم نامحدود"
                          : "Acceptable for unrestricted continuous operation"
                        : vibRes.zone === "C"
                          ? isRtl
                            ? "هشدار — نیاز به پایش و برنامه‌ریزی تعمیر"
                            : "Unsatisfactory — alarm / schedule maintenance"
                          : isRtl
                            ? "بحرانی (Trip) — خطر آسیب فوری"
                            : "Danger — damage may occur"
                  }
                />
              ) : (
                <span className="text-sm text-readout-muted">—</span>
              )}
            </div>
          </div>

          {/* 4-row quick reference */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {VALIDATED_ISO_20816_PROFILES.map((prof) => {
              const active = prof.group === form.group && prof.foundation === form.foundation;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() =>
                    onChange({ ...form, group: prof.group, foundation: prof.foundation })
                  }
                  className={`metra-border rounded-lg p-3 text-start transition-colors ${
                    active
                      ? "border-accent bg-surface-elevated"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="text-xs font-semibold text-ink">
                    {renderBidiProse(t(prof.title), isRtl)}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">
                    <TechValue>{`A/B ${prof.abLimitMmS} · B/C ${prof.bcLimitMmS} · C/D ${prof.cdLimitMmS} mm/s`}</TechValue>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {renderBidiProse(t(PLANT_COPY.vibration.iso208162Note), isRtl)}
          </p>
        </div>
      </SurfaceCard>

      {/* ISO 15 Bearing Decoder */}
      <SurfaceCard
        code="ISO 15"
        title={t(PLANT_COPY.vibration.bearingTitle)}
        subtitle={t(PLANT_COPY.vibration.bearingSubtitle)}
        headerAction={<StandardBadge refData={ISO_15_REF} />}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              "6205-2RS",
              "608-2RS",
              "NU 208 ECP",
              "23224 CC/W33",
              "62/28",
              "7308BECBM",
              "6310/25",
            ].map((ex) => {
              const active = form.bearingCode.trim().toUpperCase() === ex.toUpperCase();
              return (
                <button
                  key={ex}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...form, bearingCode: ex })}
                  className={`metra-border rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                    active
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-elevated text-ink hover:border-accent"
                  }`}
                >
                  <TechValue>{ex}</TechValue>
                </button>
              );
            })}
          </div>

          <UnitInput
            inputTestId="bearing-code-input"
            label={isRtl ? "کد کامل بیرینگ (ISO 15)" : "Bearing Designation"}
            value={form.bearingCode}
            onChange={(v) => onChange({ ...form, bearingCode: v })}
            inputMode="text"
            placeholder="6205-2RS"
            error={
              bearingRes && !bearingRes.ok
                ? isRtl
                  ? "کد بیرینگ نامعتبر است (مثال: 6205-2RS، NU205، 608-2RS)."
                  : "Invalid bearing designation (e.g. 6205-2RS, NU205, 608-2RS)."
                : undefined
            }
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ReadoutDisplay
              label={isRtl ? "قطر داخلی شفت (d)" : "Bore Diameter (d)"}
              value={bearingRes?.ok ? bearingRes.boreDiameterMm : "—"}
              unit="mm"
              status={bearingRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "کد سری" : "Series Code"}
              value={bearingRes?.ok ? bearingRes.seriesCode : "—"}
              status={bearingRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "نوع بیرینگ" : "Family"}
              value={
                bearingRes?.ok
                  ? t(
                      FAMILY_LABELS[bearingRes.bearingFamilyKey] ?? {
                        fa: "سایر / نامشخص",
                        en: "Other / Unclassified",
                      },
                    )
                  : "—"
              }
              status={bearingRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "پسوندها" : "Suffix Tokens"}
              value={
                bearingRes?.ok
                  ? bearingRes.suffixTokens.length > 0
                    ? bearingRes.suffixTokens.join(" · ")
                    : "—"
                  : "—"
              }
              status={bearingRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          {bearingRes?.ok && bearingRes.suffixTokens.length > 0 ? (
            <div
              data-testid="bearing-suffix-explanations"
              className="flex flex-wrap gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
            >
              {bearingRes.suffixTokens.map((tok, i) => {
                const meaning = describeBearingSuffix(tok);
                return (
                  <div
                    key={`${tok}-${i === 0 ? "first" : tok}-${bearingRes.rawCode}`}
                    className="rounded bg-surface px-2.5 py-1 metra-border border-border text-[11px]"
                  >
                    <TechValue className="font-semibold text-accent">{tok}</TechValue>
                    <span className="mx-1.5 text-ink-subtle">·</span>
                    <span className="text-ink-muted">
                      {renderBidiProse(
                        meaning
                          ? t(meaning)
                          : isRtl
                            ? "پسوند اختصاصی سازنده (به کاتالوگ سازنده مراجعه شود)"
                            : "Manufacturer-specific suffix (consult OEM catalog)",
                        isRtl,
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}

          <BearingSectionSvg
            code={bearingRes?.ok ? bearingRes.rawCode : form.bearingCode}
            familyKey={bearingRes?.ok ? bearingRes.bearingFamilyKey : "deep-groove-ball"}
            boreMm={bearingRes?.ok ? bearingRes.boreDiameterMm : undefined}
            suffixTokens={bearingRes?.ok ? bearingRes.suffixTokens : []}
          />

          <EngineeringTable
            rows={VALIDATED_ISO_15_SERIES}
            columns={seriesColumns}
            searchTextForRow={(r) =>
              `${r.prefix} ${r.bearingType.en} ${r.bearingType.fa} ${r.typicalUse.fa} ${r.typicalUse.en}`
            }
            searchPlaceholder={isRtl ? "جستجوی سری بیرینگ..." : "Search bearing series..."}
          />
        </div>
      </SurfaceCard>
    </div>
  );
}
