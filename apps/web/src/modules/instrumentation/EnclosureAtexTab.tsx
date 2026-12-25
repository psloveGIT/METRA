import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import type { AtexProtectionSpec, NemaIpCrossRef } from "@metra/engineering-core/instrumentation";
import {
  parseAtexMarking,
  parseIkCode,
  parseIpCode,
} from "@metra/engineering-core/instrumentation";
import {
  ATEX_REF,
  ENCLOSURE_REF,
  findAtexProtection,
  HAZLOC_REF,
  NEMA_DISCLAIMER,
  VALIDATED_ATEX_CATEGORIES,
  VALIDATED_ATEX_GAS_GROUPS,
  VALIDATED_ATEX_PROTECTIONS,
  VALIDATED_ATEX_TEMP_CLASSES,
  VALIDATED_IK_RATINGS,
  VALIDATED_IP_ADDITIONAL,
  VALIDATED_IP_FIRST,
  VALIDATED_IP_SECOND,
  VALIDATED_IP_SUPPLEMENTARY,
  VALIDATED_NEMA_MATRIX,
} from "@metra/standards-data/instrumentation";
import { useMemo } from "react";
import { INSTRUMENTATION_COPY } from "./copy";

export interface EnclosureFormState {
  readonly ipInput: string;
  readonly ikInput: string;
  readonly atexInput: string;
}

export interface EnclosureAtexTabProps {
  readonly form: EnclosureFormState;
  readonly onChange: (patch: Partial<EnclosureFormState>) => void;
}

type IndexedNema = NemaIpCrossRef & { readonly id: string };
type IndexedProt = AtexProtectionSpec & { readonly id: string };

export function EnclosureAtexTab({ form, onChange }: EnclosureAtexTabProps) {
  const { t, isRtl } = useI18n();
  const copy = INSTRUMENTATION_COPY.enclosure;

  const ipParsed = useMemo(
    () => (form.ipInput.trim() === "" ? null : parseIpCode(form.ipInput)),
    [form.ipInput],
  );
  const ikParsed = useMemo(
    () => (form.ikInput.trim() === "" ? null : parseIkCode(form.ikInput)),
    [form.ikInput],
  );
  const atexParsed = useMemo(
    () => (form.atexInput.trim() === "" ? null : parseAtexMarking(form.atexInput)),
    [form.atexInput],
  );

  const ipSolid = ipParsed
    ? VALIDATED_IP_FIRST.find((d) => d.code === ipParsed.solidDigit)
    : undefined;
  const ipLiquid = ipParsed
    ? VALIDATED_IP_SECOND.find((d) => d.code === ipParsed.liquidDigit)
    : undefined;
  const ipAdd = ipParsed?.additionalLetter
    ? VALIDATED_IP_ADDITIONAL.find((d) => d.code === ipParsed.additionalLetter)
    : undefined;
  const ipSupp = ipParsed?.supplementaryLetter
    ? VALIDATED_IP_SUPPLEMENTARY.find((d) => d.code === ipParsed.supplementaryLetter)
    : undefined;

  const ikSpec = ikParsed ? VALIDATED_IK_RATINGS.find((i) => i.code === ikParsed.code) : undefined;

  const atexCat = atexParsed?.category
    ? VALIDATED_ATEX_CATEGORIES.find(
        (c) => c.atexCategory.toUpperCase() === atexParsed.category?.toUpperCase(),
      )
    : undefined;
  const atexProt = atexParsed?.protection ? findAtexProtection(atexParsed.protection) : undefined;
  const atexGroup = atexParsed?.gasGroup
    ? VALIDATED_ATEX_GAS_GROUPS.find((g) => g.group === atexParsed.gasGroup)
    : undefined;
  const atexTemp = atexParsed?.tempClass
    ? VALIDATED_ATEX_TEMP_CLASSES.find((tc) => tc.tempClass === atexParsed.tempClass)
    : undefined;

  const nemaRows: readonly IndexedNema[] = useMemo(
    () => VALIDATED_NEMA_MATRIX.map((n) => ({ ...n, id: `nema-${n.nemaType}` })),
    [],
  );

  const nemaColumns: readonly EngineeringTableColumn<IndexedNema>[] = useMemo(
    () => [
      {
        id: "type",
        header: "NEMA 250",
        nowrap: true,
        sortValue: (r) => r.nemaType,
        render: (r) => <TechValue className="font-semibold text-accent">{r.nemaType}</TechValue>,
      },
      {
        id: "approxIp",
        header: isRtl ? "معادل تقریبی IP" : "Approx. IP",
        nowrap: true,
        render: (r) => <TechValue>{r.approxIp}</TechValue>,
      },
      {
        id: "env",
        header: isRtl ? "محیط کاری" : "Environment",
        nowrap: true,
        render: (r) => <span>{t(r.environment)}</span>,
      },
      {
        id: "summary",
        header: isRtl ? "شرح حفاظت" : "Protection Summary",
        render: (r) => (
          <span className="text-ink-muted">{renderBidiProse(t(r.protectionSummary), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  const protRows: readonly IndexedProt[] = useMemo(
    () => VALIDATED_ATEX_PROTECTIONS.map((p) => ({ ...p, id: `prot-${p.code}` })),
    [],
  );

  const protColumns: readonly EngineeringTableColumn<IndexedProt>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد حفاظت" : "Code",
        nowrap: true,
        sortValue: (r) => r.code,
        render: (r) => <TechValue className="font-semibold text-accent">{r.code}</TechValue>,
      },
      {
        id: "title",
        header: isRtl ? "عنوان" : "Concept",
        nowrap: true,
        render: (r) => <span>{t(r.title)}</span>,
      },
      {
        id: "standard",
        header: isRtl ? "استاندارد" : "Standard",
        nowrap: true,
        render: (r) => <TechValue>{r.standard}</TechValue>,
      },
      {
        id: "zones",
        header: isRtl ? "مناطق معمول" : "Typical Zones",
        nowrap: true,
        render: (r) => <TechValue>{r.typicalZones}</TechValue>,
      },
      {
        id: "principle",
        header: isRtl ? "اصل عملکرد" : "Protection Principle",
        render: (r) => (
          <span className="text-ink-muted">{renderBidiProse(t(r.principle), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="IP / IK"
        title={t(copy.ipTitle)}
        headerAction={<StandardBadge refData={ENCLOSURE_REF} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <UnitInput
              inputTestId="inst-ip-input"
              label={t(copy.ipInput)}
              value={form.ipInput}
              onChange={(v) => onChange({ ipInput: v })}
              placeholder="IP67"
              inputMode="text"
              error={
                form.ipInput.trim() !== "" && !ipParsed
                  ? isRtl
                    ? "کد IP نامعتبر است (مثال: IP65، IP68، IP69K یا IP2XC)."
                    : "Invalid IP code (e.g. IP65, IP68, IP69K, IP2XC)."
                  : undefined
              }
            />
            {ipParsed ? (
              <div
                data-testid="inst-ip-result"
                className="mt-3 flex flex-col gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <TechValue className="font-bold text-accent">{ipParsed.code}</TechValue>
                  <MicroLedStatus status="nominal" label="IEC 60529" />
                </div>
                <p>
                  <strong className="text-ink">
                    {isRtl ? "رقم اول (اجسام جامد):" : "1st Digit (Solids):"}
                  </strong>{" "}
                  <TechValue>{ipParsed.solidDigit}</TechValue> —{" "}
                  {renderBidiProse(ipSolid ? t(ipSolid.description) : "—", isRtl)}
                </p>
                <p>
                  <strong className="text-ink">
                    {isRtl ? "رقم دوم (آب/مایعات):" : "2nd Digit (Liquids):"}
                  </strong>{" "}
                  <TechValue>{ipParsed.liquidDigit}</TechValue> —{" "}
                  {renderBidiProse(ipLiquid ? t(ipLiquid.description) : "—", isRtl)}
                </p>
                {ipAdd ? (
                  <p>
                    <strong className="text-ink">
                      {isRtl ? "حرف اضافی:" : "Additional Letter:"}
                    </strong>{" "}
                    <TechValue>{ipAdd.code}</TechValue> — {t(ipAdd.description)}
                  </p>
                ) : null}
                {ipSupp ? (
                  <p>
                    <strong className="text-ink">
                      {isRtl ? "حرف تکمیلی:" : "Supplementary Letter:"}
                    </strong>{" "}
                    <TechValue>{ipSupp.code}</TechValue> — {t(ipSupp.description)}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <UnitInput
              inputTestId="inst-ik-input"
              label={t(copy.ikInput)}
              value={form.ikInput}
              onChange={(v) => onChange({ ikInput: v })}
              placeholder="IK08"
              inputMode="text"
              error={
                form.ikInput.trim() !== "" && !ikParsed
                  ? isRtl
                    ? "کد IK باید بین IK00 تا IK10 باشد."
                    : "IK code must be between IK00 and IK10."
                  : undefined
              }
            />
            {ikSpec ? (
              <div
                data-testid="inst-ik-result"
                className="mt-3 flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <TechValue className="font-bold text-accent">{ikSpec.code}</TechValue>
                  <MicroLedStatus status="nominal" label="IEC 62262" />
                </div>
                <p>
                  <strong className="text-ink">{isRtl ? "انرژی ضربه:" : "Impact Energy:"}</strong>{" "}
                  <TechValue>{`${ikSpec.energyJ} J`}</TechValue> ({isRtl ? "جرم:" : "Mass:"}{" "}
                  <TechValue>{`${ikSpec.strikerMassKg} kg`}</TechValue>,{" "}
                  {isRtl ? "ارتفاع:" : "Drop:"} <TechValue>{`${ikSpec.dropHeightMm} mm`}</TechValue>
                  )
                </p>
                <p className="text-ink-muted">{renderBidiProse(t(ikSpec.description), isRtl)}</p>
              </div>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="ATEX"
        title={t(copy.atexTitle)}
        headerAction={<StandardBadge refData={HAZLOC_REF} />}
      >
        <UnitInput
          inputTestId="inst-atex-input"
          label={t(copy.atexInput)}
          value={form.atexInput}
          onChange={(v) => onChange({ atexInput: v })}
          placeholder="II 2G Ex db IIC T4 Gb"
          inputMode="text"
          error={
            form.atexInput.trim() !== "" && !atexParsed
              ? isRtl
                ? "ساختار کد ضدانفجار شناسایی نشد (مثال: II 2G Ex db IIC T4 Gb)."
                : "Could not parse ATEX/IECEx marking (e.g. II 2G Ex db IIC T4 Gb)."
              : undefined
          }
        />

        {atexParsed && atexParsed.warnings.length > 0 ? (
          <div
            data-testid="inst-atex-conflicts"
            role="alert"
            className="mt-3 flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-recessed p-3 text-xs"
          >
            {atexParsed.warnings.map((w) => (
              <MicroLedStatus
                key={w.code}
                status="warning"
                textClassName="font-medium text-ink"
                label={t(w.message)}
              />
            ))}
          </div>
        ) : null}

        {atexParsed ? (
          <div
            data-testid="inst-atex-result"
            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs"
          >
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
              <div className="text-[11px] text-ink-subtle">
                {isRtl ? "دسته‌بندی / ناحیه (Zone)" : "Category / Zone"}
              </div>
              <div className="mt-1 font-semibold text-accent">
                <TechValue>
                  {`${atexParsed.category ?? "—"} ${atexParsed.epl ? `(${atexParsed.epl})` : ""}`}
                </TechValue>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {atexCat ? atexCat.zone : "—"}
              </div>
            </div>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
              <div className="text-[11px] text-ink-subtle">
                {isRtl ? "روش حفاظت" : "Protection Concept"}
              </div>
              <div className="mt-1 font-semibold text-accent">
                <TechValue>{atexParsed.protection ? `Ex ${atexParsed.protection}` : "—"}</TechValue>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {atexProt ? t(atexProt.title) : "—"}
              </div>
            </div>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
              <div className="text-[11px] text-ink-subtle">
                {isRtl ? "گروه گاز / غبار" : "Gas / Dust Group"}
              </div>
              <div className="mt-1 font-semibold text-accent">
                <TechValue>{atexParsed.gasGroup ?? "—"}</TechValue>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {atexGroup ? t(atexGroup.substances) : "—"}
              </div>
            </div>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
              <div className="text-[11px] text-ink-subtle">
                {atexParsed.dustTempC && !atexTemp
                  ? isRtl
                    ? "حداکثر دمای سطح (غبار)"
                    : "Max Surface Temp (Dust)"
                  : isRtl
                    ? "کلاس دمایی"
                    : "Temp Class"}
              </div>
              <div className="mt-1 font-semibold text-accent">
                <TechValue>
                  {atexParsed.dustTempC && atexTemp
                    ? `${atexTemp.tempClass} / ${atexParsed.dustTempC}`
                    : atexParsed.dustTempC
                      ? atexParsed.dustTempC
                      : atexTemp
                        ? `${atexTemp.tempClass} (≤ ${atexTemp.maxSurfaceC} °C)`
                        : (atexParsed.tempClass ?? "—")}
                </TechValue>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {atexTemp
                  ? t(atexTemp.exampleGas)
                  : atexParsed.dustTempC
                    ? isRtl
                      ? "حد دمای سطح تجهیزات غبار گروه III"
                      : "Group III dust surface temp limit"
                    : "—"}
              </div>
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      <SurfaceCard
        code="NEMA"
        title={t(copy.nemaTitle)}
        headerAction={<StandardBadge refData={ENCLOSURE_REF} />}
      >
        <p className="mb-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5 text-[11px] leading-relaxed text-ink-muted">
          {renderBidiProse(t(NEMA_DISCLAIMER), isRtl)}
        </p>
        <EngineeringTable
          rows={nemaRows}
          columns={nemaColumns}
          searchTextForRow={(r) =>
            `${r.nemaType} ${r.approxIp} ${r.environment.en} ${r.protectionSummary.en}`
          }
          standardRef={ENCLOSURE_REF}
        />
      </SurfaceCard>

      <SurfaceCard
        code="IEC 60079"
        title={t(copy.protTitle)}
        headerAction={<StandardBadge refData={ATEX_REF} />}
      >
        <EngineeringTable
          rows={protRows}
          columns={protColumns}
          searchTextForRow={(r) =>
            `${r.code} ${r.title.en} ${r.title.fa} ${r.standard} ${r.typicalZones}`
          }
          standardRef={HAZLOC_REF}
        />
      </SurfaceCard>
    </div>
  );
}
